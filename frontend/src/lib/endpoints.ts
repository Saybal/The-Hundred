import api from "@/lib/api";

/* ------------------------------- Shared types ----------------------------- */

export interface ApiCategory { id: number; name: string }
export interface ApiMood { id: number; name: string; icon: string | null }
export interface ApiIndustry { id: number; name: string }
export interface ApiRegion { id: number; name: string }
export interface ApiActor { id: number; name: string; slug?: string; image: string | null; bio?: string | null }
export interface ApiDirector { id: number; name: string; slug?: string; bio?: string | null }
export interface ApiProducer { id: number; name: string; slug?: string; bio?: string | null }

export interface ApiMovie {
  id: number;
  title: string;
  slug: string;
  synopsis: string | null;
  release_year: number | null;
  duration_minutes: number | null;
  imdb_rating: string | null;
  tmdb_rating: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  industry_id: number | null;
  region_id: number | null;
  Industry?: ApiIndustry | null;
  Region?: ApiRegion | null;
  categories?: ApiCategory[];
  moods?: ApiMood[];
  cast?: (ApiActor & { MovieCast?: { character_name: string | null } })[];
  directors?: ApiDirector[];
  producers?: ApiProducer[];
  subtitles?: { id: number; language: string; file_url: string }[];
  trailers?: { id: number; youtube_url: string; title: string | null }[];
  downloads?: { id: number; file_url: string; quality: string | null }[];
  avgRating?: string | null;
  ratingCount?: number;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; totalItems: number; totalPages: number };
}

/* -------------------------------- Movies ---------------------------------- */

export const moviesApi = {
  list: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]
    ).toString();
    return api.get<Paginated<ApiMovie>>(`/movies${query ? `?${query}` : ""}`);
  },
  topRated: (limit = 5) =>
    api.get<{ data: ApiMovie[] }>(`/movies/top-rated?limit=${limit}`),
  get: (idOrSlug: string | number) => api.get<{ data: ApiMovie }>(`/movies/${idOrSlug}`),
  byMood: (mood: string) => api.get<Paginated<ApiMovie>>(`/movies/mood/${encodeURIComponent(mood)}`),
  create: (payload: Record<string, unknown>) =>
    api.post<{ data: ApiMovie }>("/movies", payload, { auth: true }),
  update: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: ApiMovie }>(`/movies/${id}`, payload, { auth: true }),
  remove: (id: number) => api.del(`/movies/${id}`, { auth: true }),
};

/* ---------------------------- Watch Later / Favorites --------------------- */

export interface WatchLaterEntry {
  id: number; movie_id: number; user_id: number; created_at: string; Movie: ApiMovie;
}

export const watchLaterApi = {
  list: () => api.get<{ data: WatchLaterEntry[] }>("/watch-later", { auth: true }),
  add: (movieId: number) => api.post<{ data: WatchLaterEntry }>("/watch-later", { movieId }, { auth: true }),
  remove: (movieId: number) => api.del(`/watch-later/${movieId}`, { auth: true }),
  clear: () => api.del("/watch-later", { auth: true }),
};

export const favoritesApi = {
  list: () => api.get<{ data: WatchLaterEntry[] }>("/favorites", { auth: true }),
  add: (movieId: number) => api.post<{ data: WatchLaterEntry }>("/favorites", { movieId }, { auth: true }),
  remove: (movieId: number) => api.del(`/favorites/${movieId}`, { auth: true }),
  clear: () => api.del("/favorites", { auth: true }),
};

/* -------------------------------- Reviews ---------------------------------- */

export interface ApiReview {
  id: number; comment: string; user_id: number; movie_id: number; created_at: string;
  User?: { id: number; name: string | null; photo_url: string | null; email?: string };
  Movie?: { id: number; title: string; slug: string };
}

export const reviewsApi = {
  listForMovie: (movieId: number) => api.get<Paginated<ApiReview>>(`/movies/${movieId}/reviews`),
  upsert: (movieId: number, comment: string) =>
    api.post<{ data: ApiReview }>("/reviews", { movieId, comment }, { auth: true }),
  remove: (reviewId: number) => api.del(`/reviews/${reviewId}`, { auth: true }),
};

/* -------------------------------- Ratings ----------------------------------- */

export const ratingsApi = {
  summaryForMovie: (movieId: number) =>
    api.get<{ data: { avgRating: string | null; ratingCount: number } }>(`/movies/${movieId}/ratings/summary`),
  myRatingForMovie: (movieId: number) =>
    api.get<{ data: { rating: number } | null }>(`/movies/${movieId}/ratings/me`, { auth: true }),
  rate: (movieId: number, rating: number) => api.post("/ratings", { movieId, rating }, { auth: true }),
};

/* ------------------------------- Lookups (public reads) -------------------- */

export const categoriesApi = {
  list: () => api.get<{ data: ApiCategory[] }>("/categories"),
  create: (name: string) => api.post<{ data: ApiCategory }>("/categories", { name }, { auth: true }),
  remove: (id: number) => api.del(`/categories/${id}`, { auth: true }),
};

export const moodsApi = {
  list: () => api.get<{ data: ApiMood[] }>("/moods"),
  create: (name: string, icon?: string) => api.post<{ data: ApiMood }>("/moods", { name, icon }, { auth: true }),
  remove: (id: number) => api.del(`/moods/${id}`, { auth: true }),
};

export const industriesApi = {
  list: () => api.get<{ data: ApiIndustry[] }>("/industries"),
  create: (name: string) => api.post<{ data: ApiIndustry }>("/industries", { name }, { auth: true }),
  remove: (id: number) => api.del(`/industries/${id}`, { auth: true }),
};

export const regionsApi = {
  list: () => api.get<{ data: ApiRegion[] }>("/regions"),
  create: (name: string) => api.post<{ data: ApiRegion }>("/regions", { name }, { auth: true }),
  remove: (id: number) => api.del(`/regions/${id}`, { auth: true }),
};

export const actorsApi = {
  list: (search?: string) => api.get<Paginated<ApiActor>>(`/actors${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  get: (idOrSlug: string | number) => api.get<{ data: ApiActor }>(`/actors/${idOrSlug}`),
  create: (payload: Record<string, unknown>) => api.post<{ data: ApiActor }>("/actors", payload, { auth: true }),
  update: (id: number, payload: Record<string, unknown>) => api.put<{ data: ApiActor }>(`/actors/${id}`, payload, { auth: true }),
  remove: (id: number) => api.del(`/actors/${id}`, { auth: true }),
};

export const directorsApi = {
  list: (search?: string) => api.get<Paginated<ApiDirector>>(`/directors${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  create: (payload: Record<string, unknown>) => api.post<{ data: ApiDirector }>("/directors", payload, { auth: true }),
  remove: (id: number) => api.del(`/directors/${id}`, { auth: true }),
};

export const producersApi = {
  list: (search?: string) => api.get<Paginated<ApiProducer>>(`/producers${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  create: (payload: Record<string, unknown>) => api.post<{ data: ApiProducer }>("/producers", payload, { auth: true }),
  remove: (id: number) => api.del(`/producers/${id}`, { auth: true }),
};

/* -------------------------------- Search ------------------------------------ */

export const searchApi = {
  query: (q: string) =>
    api.get<{ data: { movies: ApiMovie[]; actors: ApiActor[]; directors: ApiDirector[] } }>(
      `/search?q=${encodeURIComponent(q)}`
    ),
};

/* --------------------------------- Admin ------------------------------------- */

export interface AdminStats {
  totalMovies: number; totalUsers: number; totalReviews: number;
  totalDownloadFiles: number; totalWatchLater: number; totalFavorites: number;
  avgRating: string | null;
}

export interface AdminUser {
  id: number; name: string | null; email: string; role: "user" | "admin";
  photo_url: string | null; created_at: string;
}

export interface MovieFormOptions {
  categories: ApiCategory[]; moods: ApiMood[]; industries: ApiIndustry[]; regions: ApiRegion[];
  actors: ApiActor[]; directors: ApiDirector[]; producers: ApiProducer[];
}

export const adminApi = {
  stats: () => api.get<{ data: AdminStats }>("/admin/stats", { auth: true }),
  movieFormOptions: () => api.get<{ data: MovieFormOptions }>("/admin/movie-form-options", { auth: true }),
  listUsers: (page = 1) => api.get<Paginated<AdminUser>>(`/admin/users?page=${page}`, { auth: true }),
  updateUserRole: (id: number, role: "user" | "admin") =>
    api.patch<{ data: AdminUser }>(`/admin/users/${id}/role`, { role }, { auth: true }),
  deleteUser: (id: number) => api.del(`/admin/users/${id}`, { auth: true }),
  listReviews: (page = 1) => api.get<Paginated<ApiReview>>(`/admin/reviews?page=${page}`, { auth: true }),
  deleteReview: (id: number) => api.del(`/admin/reviews/${id}`, { auth: true }),
  listMovies: (params: Record<string, string | number | undefined> = {}) => moviesApi.list(params),
};
