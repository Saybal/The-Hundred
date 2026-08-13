const { Op, fn, col } = require("sequelize");
const {
  Movie,
  Category,
  Mood,
  Actor,
  Director,
  Producer,
  Industry,
  Region,
  Subtitle,
  Trailer,
  MovieDownload,
  Rating,
  MovieCast,
} = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const slugify = require("../utils/slugify");
const { getPagination, buildPageMeta } = require("../utils/pagination");
const { validateMoviePayload } = require("../utils/validate");

const fullIncludes = [
  { model: Category, as: "categories", through: { attributes: [] } },
  { model: Mood, as: "moods", through: { attributes: [] } },
  { model: Actor, as: "cast", through: { attributes: ["character_name"] } },
  { model: Director, as: "directors", through: { attributes: [] } },
  { model: Producer, as: "producers", through: { attributes: [] } },
  { model: Industry },
  { model: Region },
  { model: Subtitle, as: "subtitles" },
  { model: Trailer, as: "trailers" },
  { model: MovieDownload, as: "downloads" },
];

async function withAverageRating(movie) {
  const plain = movie.toJSON();
  const stats = await Rating.findOne({
    where: { movie_id: movie.id },
    attributes: [
      [fn("AVG", col("rating")), "avgRating"],
      [fn("COUNT", col("id")), "ratingCount"],
    ],
    raw: true,
  });
  plain.avgRating = stats?.avgRating ? Number(stats.avgRating).toFixed(1) : null;
  plain.ratingCount = Number(stats?.ratingCount || 0);
  return plain;
}

async function resolveNameToId(Model, name) {
  const trimmed = (name ?? "").toString().trim();
  if (!trimmed) return null;
  const [row] = await Model.findOrCreate({ where: { name: trimmed } });
  return row.id;
}

/**
 * Links a movie to categories/moods/directors/producers (plain many-to-many)
 * and cast (many-to-many with the character_name attribute), all in one
 * place so create and update share identical behavior.
 */
// async function syncRelations(movie, body) {
//   const { categoryIds, moodIds, directorIds, producerIds, cast } = body;

//   if (categoryIds) await movie.setCategories(categoryIds);
//   if (moodIds) await movie.setMoods(moodIds);
//   if (directorIds) await movie.setDirectors(directorIds);
//   if (producerIds) await movie.setProducers(producerIds);

//   if (cast) {
//     await MovieCast.destroy({ where: { movie_id: movie.id } });
//     if (cast.length) {
//       await MovieCast.bulkCreate(
//         cast
//           .filter((c) => c.actorId)
//           .map((c) => ({
//             movie_id: movie.id,
//             actor_id: c.actorId,
//             character_name: c.characterName || null,
//           }))
//       );
//     }
//   }
// }

// GET /api/movies
// ?search=&category=&mood=&industry=&region=&year=&sort=rating|newest&page=&limit=

async function syncRelations(movie, body) {
  const { categoryIds, moodIds, directorIds, producerIds, cast, subtitles, downloads } = body;

  if (categoryIds) await movie.setCategories(categoryIds);
  if (moodIds) await movie.setMoods(moodIds);
  if (directorIds) await movie.setDirectors(directorIds);
  if (producerIds) await movie.setProducers(producerIds);

  if (cast) {
    await MovieCast.destroy({ where: { movie_id: movie.id } });
    if (cast.length) {
      await MovieCast.bulkCreate(
        cast
          .filter((c) => c.actorId)
          .map((c) => ({
            movie_id: movie.id,
            actor_id: c.actorId,
            character_name: c.characterName || null,
          }))
      );
    }
  }

  if (subtitles) {
    await Subtitle.destroy({ where: { movie_id: movie.id } });
    if (subtitles.length) {
      await Subtitle.bulkCreate(
        subtitles
          .filter((s) => s.language && s.file_url)
          .map((s) => ({
            movie_id: movie.id,
            language: s.language,
            file_url: s.file_url,
          }))
      );
    }
  }

  if (downloads) {
    await MovieDownload.destroy({ where: { movie_id: movie.id } });
    if (downloads.length) {
      await MovieDownload.bulkCreate(
        downloads
          .filter((d) => d.file_url)
          .map((d) => ({
            movie_id: movie.id,
            file_url: d.file_url,
            quality: d.quality || null,
            file_size_mb: d.file_size_mb || null,
          }))
      );
    }
  }
}
const listMovies = asyncHandler(async (req, res) => {
  const { search, category, mood, industry, region, year, sort } = req.query;
  const { page, limit, offset } = getPagination(req.query);

  const where = {};
  if (search) where.title = { [Op.like]: `%${search}%` };
  if (year) where.release_year = year;
  if (industry) where.industry_id = industry;
  if (region) where.region_id = region;

  const include = [
    {
      model: Category,
      as: "categories",
      through: { attributes: [] },
      ...(category ? { where: { name: category }, required: true } : {}),
    },
    {
      model: Mood,
      as: "moods",
      through: { attributes: [] },
      ...(mood ? { where: { name: mood }, required: true } : {}),
    },
  ];

  const order =
    sort === "rating"
      ? [["imdb_rating", "DESC"]]
      : sort === "newest"
        ? [["release_year", "DESC"]]
        : [["created_at", "DESC"]];

  const { rows, count } = await Movie.findAndCountAll({
    where,
    include,
    order,
    limit,
    offset,
    distinct: true,
  });

  res.json({ data: rows, meta: buildPageMeta({ page, limit, count }) });
});

// GET /api/movies/top-rated?limit=5
// Powers the homepage hero slider — highest IMDb rating first.
const topRated = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 20);

  const movies = await Movie.findAll({
    where: { imdb_rating: { [Op.ne]: null } },
    include: [
      { model: Category, as: "categories", through: { attributes: [] } },
    ],
    order: [["imdb_rating", "DESC"]],
    limit,
  });

  res.json({ data: movies });
});

// GET /api/movies/:id  (id can be numeric id or slug)
const getMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const where = /^\d+$/.test(id) ? { id } : { slug: id };

  const movie = await Movie.findOne({ where, include: fullIncludes });
  if (!movie) return res.status(404).json({ message: "Movie not found." });

  const enriched = await withAverageRating(movie);
  res.json({ data: enriched });
});

// GET /api/movies/mood/:mood
const getMoviesByMood = asyncHandler(async (req, res) => {
  const { mood } = req.params;
  const { page, limit, offset } = getPagination(req.query);

  const moodRow = await Mood.findOne({ where: { name: mood } });
  if (!moodRow) return res.status(404).json({ message: "Mood not found." });

  const { rows, count } = await Movie.findAndCountAll({
    include: [
      { model: Mood, as: "moods", where: { id: moodRow.id }, through: { attributes: [] }, attributes: [] },
      { model: Category, as: "categories", through: { attributes: [] } },
    ],
    limit,
    offset,
    distinct: true,
  });

  res.json({ data: rows, meta: buildPageMeta({ page, limit, count }) });
});

// POST /api/movies  (admin)
const createMovie = asyncHandler(async (req, res) => {
  const errors = validateMoviePayload(req.body);
  if (errors.length) return res.status(400).json({ message: "Validation failed.", errors });

  // const {
  //   title, synopsis, release_year, duration_minutes, imdb_rating, tmdb_rating,
  //   poster_url, backdrop_url, industry_id, region_id,
  // } = req.body;

  // const slug = slugify(title);
  // const existingSlug = await Movie.findOne({ where: { slug } });
  // if (existingSlug) {
  //   return res.status(409).json({ message: "A movie with this title already exists." });
  // }

  // const movie = await Movie.create({
  //   title, slug, synopsis,
  //   release_year: release_year || null,
  //   duration_minutes: duration_minutes || null,
  //   imdb_rating: imdb_rating || null,
  //   tmdb_rating: tmdb_rating || null,
  //   poster_url: poster_url || null,
  //   backdrop_url: backdrop_url || null,
  //   industry_id: industry_id || null,
  //   region_id: region_id || null,
  // });

  const {
    title, synopsis, release_year, duration_minutes, imdb_rating, tmdb_rating,
    poster_url, backdrop_url, industry, region,
  } = req.body;

  const slug = slugify(title);
  const existingSlug = await Movie.findOne({ where: { slug } });
  if (existingSlug) {
    return res.status(409).json({ message: "A movie with this title already exists." });
  }

  const industry_id = await resolveNameToId(Industry, industry);
  const region_id = await resolveNameToId(Region, region);

  const movie = await Movie.create({
    title, slug, synopsis,
    release_year: release_year || null,
    duration_minutes: duration_minutes || null,
    imdb_rating: imdb_rating || null,
    tmdb_rating: tmdb_rating || null,
    poster_url: poster_url || null,
    backdrop_url: backdrop_url || null,
    industry_id,
    region_id,
  });

  await syncRelations(movie, req.body);

  const created = await Movie.findByPk(movie.id, { include: fullIncludes });
  res.status(201).json({ data: created });
});

// PUT /api/movies/:id  (admin)
const updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByPk(req.params.id);
  if (!movie) return res.status(404).json({ message: "Movie not found." });

  const errors = validateMoviePayload(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ message: "Validation failed.", errors });

//   const {
//   categoryIds, moodIds, directorIds, producerIds, cast, subtitles, downloads,
//   title, ...rest
// } = req.body;

//   const updates = { ...rest };
//   if (title) {
//     updates.title = title;
//     updates.slug = slugify(title);
//   }
//   // Normalize empty strings to null for numeric/optional fields.
//   ["release_year", "duration_minutes", "imdb_rating", "tmdb_rating", "industry_id", "region_id", "poster_url", "backdrop_url", "synopsis"].forEach((f) => {
//     if (updates[f] === "") updates[f] = null;
//   });

  //   await movie.update(updates);
  const {
    categoryIds, moodIds, directorIds, producerIds, cast, subtitles, downloads,
    industry, region, title, ...rest
  } = req.body;

  const updates = { ...rest };
  if (title) {
    updates.title = title;
    updates.slug = slugify(title);
  }
  if (industry !== undefined) updates.industry_id = await resolveNameToId(Industry, industry);
  if (region !== undefined) updates.region_id = await resolveNameToId(Region, region);
  // Normalize empty strings to null for optional fields.
  ["release_year", "duration_minutes", "imdb_rating", "tmdb_rating", "poster_url", "backdrop_url", "synopsis"].forEach((f) => {
    if (updates[f] === "") updates[f] = null;
  });

  await movie.update(updates);
  await syncRelations(movie, req.body);

  const updated = await Movie.findByPk(movie.id, { include: fullIncludes });
  res.json({ data: updated });
});

// DELETE /api/movies/:id  (admin)
const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByPk(req.params.id);
  if (!movie) return res.status(404).json({ message: "Movie not found." });
  await movie.destroy();
  res.status(204).send();
});

module.exports = {
  listMovies, topRated, getMovie, getMoviesByMood, createMovie, updateMovie, deleteMovie,
};
