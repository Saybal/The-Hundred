/**
 * Minimal server-side validation helper. Returns an array of
 * { field, message } errors (empty if valid). Deliberately dependency-free
 * beyond what's already installed, keeping the admin movie-create/update
 * validation explicit and easy to audit.
 */
function validateMoviePayload(body, { partial = false } = {}) {
  const errors = [];
  const req = (field) => !partial || body[field] !== undefined;

  if (req("title") && (!body.title || !body.title.toString().trim())) {
    errors.push({ field: "title", message: "Title is required." });
  }
  if (body.release_year !== undefined && body.release_year !== null && body.release_year !== "") {
    const year = Number(body.release_year);
    if (!Number.isInteger(year) || year < 1888 || year > 2100) {
      errors.push({ field: "release_year", message: "Release year must be a valid year." });
    }
  }
  if (body.duration_minutes !== undefined && body.duration_minutes !== null && body.duration_minutes !== "") {
    const d = Number(body.duration_minutes);
    if (!Number.isFinite(d) || d <= 0 || d > 1200) {
      errors.push({ field: "duration_minutes", message: "Duration must be a positive number of minutes." });
    }
  }
  if (body.imdb_rating !== undefined && body.imdb_rating !== null && body.imdb_rating !== "") {
    const r = Number(body.imdb_rating);
    if (!Number.isFinite(r) || r < 0 || r > 10) {
      errors.push({ field: "imdb_rating", message: "IMDb rating must be between 0 and 10." });
    }
  }
  if (body.tmdb_rating !== undefined && body.tmdb_rating !== null && body.tmdb_rating !== "") {
    const r = Number(body.tmdb_rating);
    if (!Number.isFinite(r) || r < 0 || r > 100) {
      errors.push({ field: "tmdb_rating", message: "TMDB rating must be between 0 and 100." });
    }
  }
  for (const urlField of ["poster_url", "backdrop_url"]) {
    if (body[urlField]) {
      try {
        new URL(body[urlField]);
      } catch {
        errors.push({ field: urlField, message: `${urlField} must be a valid URL.` });
      }
    }
  }
  for (const idListField of ["categoryIds", "moodIds", "directorIds", "producerIds"]) {
    if (body[idListField] !== undefined && !Array.isArray(body[idListField])) {
      errors.push({ field: idListField, message: `${idListField} must be an array of ids.` });
    }
  }
  if (body.cast !== undefined) {
    if (!Array.isArray(body.cast)) {
      errors.push({ field: "cast", message: "cast must be an array of { actorId, characterName }." });
    } else {
      body.cast.forEach((c, i) => {
        if (!c.actorId) errors.push({ field: `cast[${i}].actorId`, message: "Each cast row needs an actor." });
      });
    }
  }

  if (body.subtitles !== undefined) {
  if (!Array.isArray(body.subtitles)) {
    errors.push({ field: "subtitles", message: "subtitles must be an array of { language, file_url }." });
  } else {
    body.subtitles.forEach((s, i) => {
      if (!s.language || !s.language.toString().trim()) {
        errors.push({ field: `subtitles[${i}].language`, message: "Each subtitle needs a language." });
      }
      if (!s.file_url) {
        errors.push({ field: `subtitles[${i}].file_url`, message: "Each subtitle needs a file URL." });
      } else {
        try {
          new URL(s.file_url);
        } catch {
          errors.push({ field: `subtitles[${i}].file_url`, message: "Subtitle file URL must be a valid URL." });
        }
      }
    });
  }
}
if (body.downloads !== undefined) {
  if (!Array.isArray(body.downloads)) {
    errors.push({ field: "downloads", message: "downloads must be an array of { file_url, quality? }." });
  } else {
    body.downloads.forEach((d, i) => {
      if (!d.file_url) {
        errors.push({ field: `downloads[${i}].file_url`, message: "Each download needs a file URL." });
      } else {
        try {
          new URL(d.file_url);
        } catch {
          errors.push({ field: `downloads[${i}].file_url`, message: "Download file URL must be a valid URL." });
        }
      }
    });
  }
}

  return errors;
}

module.exports = { validateMoviePayload };
