require("dotenv").config();
const sequelize = require("../config/db");
const slugify = require("../utils/slugify");
const {
  Industry, Region, Category, Mood, Actor, Director, Producer, Movie, Subtitle, Trailer,
} = require("../models");

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });

  const [hollywood] = await Industry.findOrCreate({ where: { name: "Hollywood" } });
  const [unitedStates] = await Region.findOrCreate({ where: { name: "United States" } });

  const categoryNames = ["Sci-Fi", "Thriller", "Drama", "Action", "Adventure", "Comedy", "Romance", "Horror", "K-Drama"];
  const categories = {};
  for (const name of categoryNames) {
    const [row] = await Category.findOrCreate({ where: { name } });
    categories[name] = row;
  }

  const moodSeed = [
    { name: "Chilling", icon: "zap" },
    { name: "Romantic", icon: "heart" },
    { name: "Feel Good", icon: "sun" },
    { name: "Dark", icon: "moon" },
    { name: "Action", icon: "activity" },
    { name: "Tragedy", icon: "info" },
  ];
  const moods = {};
  for (const m of moodSeed) {
    const [row] = await Mood.findOrCreate({ where: { name: m.name }, defaults: m });
    moods[m.name] = row;
  }

  const [director] = await Director.findOrCreate({
    where: { slug: slugify("Marcus Thorne") },
    defaults: { name: "Marcus Thorne", slug: slugify("Marcus Thorne"), bio: "Visionary director known for grounded sci-fi." },
  });
  const [producer1] = await Producer.findOrCreate({
    where: { slug: slugify("Christopher Nolan") },
    defaults: { name: "Christopher Nolan", slug: slugify("Christopher Nolan") },
  });

  const actorSeed = [
    { name: "Ethan Vance", image: "https://uxmagic.blob.core.windows.net/public/agent-images/actor-headshot-1782459458715-kob19h59tso.png" },
    { name: "Sarah Chen", image: "https://randomuser.me/api/portraits/women/44.jpg" },
    { name: "Marcus Reed", image: "https://randomuser.me/api/portraits/men/86.jpg" },
  ];
  const actors = {};
  for (const a of actorSeed) {
    const [row] = await Actor.findOrCreate({ where: { slug: slugify(a.name) }, defaults: { name: a.name, slug: slugify(a.name), image: a.image } });
    actors[a.name] = row;
  }

  const demoMovies = [
    {
      title: "Neon Horizon", release_year: 2024, duration_minutes: 169, imdb_rating: 8.9, tmdb_rating: 92,
      poster_url: "https://uxmagic.blob.core.windows.net/public/agent-images/featured-card-1782459450585-kt3gxra8da9.png",
      synopsis: "In a sprawling metropolis where memories are the most valuable currency, a jaded memory detective is hired to investigate a series of \"wipes\" — people losing their entire pasts.",
      categories: ["Sci-Fi"], moods: ["Dark", "Chilling"],
    },
    {
      title: "The Silent Witness", release_year: 2024, duration_minutes: 135, imdb_rating: 8.4, tmdb_rating: 85,
      poster_url: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=400",
      synopsis: "A forensic linguist uncovers a conspiracy hidden in plain sight — inside the testimony of a man who cannot speak.",
      categories: ["Thriller"], moods: ["Dark"],
    },
    {
      title: "The Final Stand", release_year: 2023, duration_minutes: 150, imdb_rating: 9.1, tmdb_rating: 90,
      poster_url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=400",
      synopsis: "A last, desperate defense against overwhelming odds, told in real time.",
      categories: ["Action"], moods: ["Action"],
    },
  ];

  for (const m of demoMovies) {
    const slug = slugify(m.title);
    const [movie, created] = await Movie.findOrCreate({
      where: { slug },
      defaults: {
        title: m.title, slug, synopsis: m.synopsis, release_year: m.release_year,
        duration_minutes: m.duration_minutes, imdb_rating: m.imdb_rating, tmdb_rating: m.tmdb_rating,
        poster_url: m.poster_url, industry_id: hollywood.id, region_id: unitedStates.id,
      },
    });

    if (created) {
      await movie.setCategories(m.categories.map((c) => categories[c].id));
      await movie.setMoods(m.moods.map((mo) => moods[mo].id));
      await movie.setDirectors([director.id]);
      await movie.setProducers([producer1.id]);

      if (m.title === "Neon Horizon") {
        await movie.addCast(actors["Ethan Vance"], { through: { character_name: "Detective Jax" } });
        await movie.addCast(actors["Sarah Chen"], { through: { character_name: "Dr. Elara" } });
        await movie.addCast(actors["Marcus Reed"], { through: { character_name: "The Handler" } });

        await Subtitle.bulkCreate([
          { movie_id: movie.id, language: "English", file_url: "https://example.com/subs/neon-horizon-en.srt" },
          { movie_id: movie.id, language: "Bangla", file_url: "https://example.com/subs/neon-horizon-bn.srt" },
        ]);
        await Trailer.create({ movie_id: movie.id, title: "Official Trailer", youtube_url: "https://www.youtube.com/watch?v=example" });
      }
    }
  }

  console.log("Seed complete. 3 demo movies ready (try GET /api/movies/top-rated).");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
