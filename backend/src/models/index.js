const sequelize = require("../config/db");

const User = require("./User");
const Admin = require("./Admin");
const Industry = require("./Industry");
const Region = require("./Region");
const Movie = require("./Movie");
const Category = require("./Category");
const MovieCategory = require("./MovieCategory");
const Mood = require("./Mood");
const MovieMood = require("./MovieMood");
const Actor = require("./Actor");
const MovieCast = require("./MovieCast");
const Director = require("./Director");
const MovieDirector = require("./MovieDirector");
const Producer = require("./Producer");
const MovieProducer = require("./MovieProducer");
const Subtitle = require("./Subtitle");
const Trailer = require("./Trailer");
const MovieDownload = require("./MovieDownload");
const Review = require("./Review");
const Rating = require("./Rating");
const WatchLater = require("./WatchLater");
const Favorite = require("./Favorite");

Industry.hasMany(Movie, { foreignKey: "industry_id" });
Movie.belongsTo(Industry, { foreignKey: "industry_id" });

Region.hasMany(Movie, { foreignKey: "region_id" });
Movie.belongsTo(Region, { foreignKey: "region_id" });

Movie.belongsToMany(Category, { through: MovieCategory, foreignKey: "movie_id", otherKey: "category_id", as: "categories" });
Category.belongsToMany(Movie, { through: MovieCategory, foreignKey: "category_id", otherKey: "movie_id", as: "movies" });

Movie.belongsToMany(Mood, { through: MovieMood, foreignKey: "movie_id", otherKey: "mood_id", as: "moods" });
Mood.belongsToMany(Movie, { through: MovieMood, foreignKey: "mood_id", otherKey: "movie_id", as: "movies" });

Movie.belongsToMany(Actor, { through: MovieCast, foreignKey: "movie_id", otherKey: "actor_id", as: "cast" });
Actor.belongsToMany(Movie, { through: MovieCast, foreignKey: "actor_id", otherKey: "movie_id", as: "filmography" });

Movie.belongsToMany(Director, { through: MovieDirector, foreignKey: "movie_id", otherKey: "director_id", as: "directors" });
Director.belongsToMany(Movie, { through: MovieDirector, foreignKey: "director_id", otherKey: "movie_id", as: "movies" });

Movie.belongsToMany(Producer, { through: MovieProducer, foreignKey: "movie_id", otherKey: "producer_id", as: "producers" });
Producer.belongsToMany(Movie, { through: MovieProducer, foreignKey: "producer_id", otherKey: "movie_id", as: "movies" });

Movie.hasMany(Subtitle, { foreignKey: "movie_id", as: "subtitles" });
Subtitle.belongsTo(Movie, { foreignKey: "movie_id" });

Movie.hasMany(Trailer, { foreignKey: "movie_id", as: "trailers" });
Trailer.belongsTo(Movie, { foreignKey: "movie_id" });

Movie.hasMany(MovieDownload, { foreignKey: "movie_id", as: "downloads" });
MovieDownload.belongsTo(Movie, { foreignKey: "movie_id" });

User.hasMany(Review, { foreignKey: "user_id", as: "reviews" });
Movie.hasMany(Review, { foreignKey: "movie_id", as: "reviews" });
Review.belongsTo(User, { foreignKey: "user_id" });
Review.belongsTo(Movie, { foreignKey: "movie_id" });

User.hasMany(Rating, { foreignKey: "user_id", as: "ratings" });
Movie.hasMany(Rating, { foreignKey: "movie_id", as: "ratings" });
Rating.belongsTo(User, { foreignKey: "user_id" });
Rating.belongsTo(Movie, { foreignKey: "movie_id" });

User.belongsToMany(Movie, { through: WatchLater, foreignKey: "user_id", otherKey: "movie_id", as: "watchLaterMovies" });
Movie.belongsToMany(User, { through: WatchLater, foreignKey: "movie_id", otherKey: "user_id", as: "watchLaterUsers" });
WatchLater.belongsTo(Movie, { foreignKey: "movie_id" });
WatchLater.belongsTo(User, { foreignKey: "user_id" });

User.belongsToMany(Movie, { through: Favorite, foreignKey: "user_id", otherKey: "movie_id", as: "favoriteMovies" });
Movie.belongsToMany(User, { through: Favorite, foreignKey: "movie_id", otherKey: "user_id", as: "favoritedByUsers" });
Favorite.belongsTo(Movie, { foreignKey: "movie_id" });
Favorite.belongsTo(User, { foreignKey: "user_id" });

module.exports = {
  sequelize, User, Admin, Industry, Region, Movie, Category, MovieCategory,
  Mood, MovieMood, Actor, MovieCast, Director, MovieDirector, Producer,
  MovieProducer, Subtitle, Trailer, MovieDownload, Review, Rating,
  WatchLater, Favorite,
};
