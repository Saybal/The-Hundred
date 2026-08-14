"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight,
  Download,
  Bookmark,
  Info,
  Layers,
  Loader2,
  Play,
  Share2,
  TriangleAlert,
} from "lucide-react";
import Header from "@/components/Header";
import { useAuth } from "@/context/AuthContext";
import {
  moviesApi,
  reviewsApi,
  watchLaterApi,
  type ApiMovie,
  type ApiReview,
} from "@/lib/endpoints";
import { ApiError, API_BASE_URL } from "@/lib/api";

export default function MovieDetailsPage() {
  const params = useParams<{ slug: string }>();
  const { user } = useAuth();

  const [movie, setMovie] = useState<ApiMovie | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [savedToWatchLater, setSavedToWatchLater] = useState(false);

  useEffect(() => {
    if (!params?.slug) return;
    moviesApi
      .get(params.slug)
      .then((res) => setMovie(res.data))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load this movie.",
          );
      });
  }, [params?.slug]);

  useEffect(() => {
    if (!movie) return;
    reviewsApi
      .listForMovie(movie.id)
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]));
  }, [movie]);

  const handleAddToWatchLater = async () => {
    if (!movie || !user) return;
    try {
      await watchLaterApi.add(movie.id);
      setSavedToWatchLater(true);
    } catch {
      // Non-fatal — the button just won't flip to "saved".
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movie || !comment.trim()) return;
    setSubmittingReview(true);
    try {
      await reviewsApi.upsert(movie.id, comment.trim());
      setComment("");
      const res = await reviewsApi.listForMovie(movie.id);
      setReviews(res.data);
    } catch {
      // Keep the typed comment so the user doesn't lose their text.
    } finally {
      setSubmittingReview(false);
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header showSearchBar showBell />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-2xl font-bold">Movie not found</p>
          <Link href="/" className="text-primary hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header showSearchBar showBell />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <TriangleAlert className="w-8 h-8 text-destructive" />
          <p className="font-bold">Couldn&apos;t load this movie</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header showSearchBar showBell />
        <div className="flex-1 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading…
        </div>
      </div>
    );
  }

  const genre = movie.categories?.[0]?.name;

  return (
    <div className="min-h-screen w-full bg-background flex flex-col relative font-sans text-foreground">
      <Header showSearchBar showBell />

      <main className="flex-1">
        <section className="relative w-full overflow-hidden pt-12 pb-16 px-6 md:px-12">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/10 blur-[120px] rounded-full -z-10" />

          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[300px_1fr] gap-12">
            <div className="relative group">
              <div className="relative w-full aspect-2/3 rounded-2xl overflow-hidden shadow-2xl border border-border bg-muted">
                {movie.poster_url && (
                  <Image
                    src={movie.poster_url}
                    alt={movie.title}
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <nav className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">
                <Link href="/" className="hover:text-primary transition-colors">
                  Movies
                </Link>
                {genre && (
                  <>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-foreground">{genre}</span>
                  </>
                )}
              </nav>

              <h1 className="text-4xl md:text-6xl font-heading font-black mb-4 tracking-tight">
                {movie.title.toUpperCase()}
              </h1>

              <div className="flex flex-wrap items-center gap-6 mb-8">
                {movie.imdb_rating && (
                  <div className="flex items-center gap-2">
                    <div className="bg-yellow-500 text-black px-2 py-0.5 rounded font-bold text-sm">
                      IMDb
                    </div>
                    <span className="font-bold">
                      {Number(movie.imdb_rating).toFixed(1)}
                    </span>
                  </div>
                )}
                {movie.avgRating && (
                  <div className="flex items-center gap-2">
                    <div className="bg-primary text-white px-2 py-0.5 rounded font-bold text-sm">
                      Users
                    </div>
                    <span className="font-bold">
                      {movie.avgRating} ({movie.ratingCount})
                    </span>
                  </div>
                )}
                <div className="text-muted-foreground text-sm flex items-center gap-2">
                  {movie.release_year && <span>{movie.release_year}</span>}
                  {movie.duration_minutes && (
                    <>
                      <span>•</span>
                      <span>{movie.duration_minutes} min</span>
                    </>
                  )}
                  {movie.Industry?.name && (
                    <>
                      <span>•</span>
                      <span>{movie.Industry.name}</span>
                    </>
                  )}
                </div>
                {movie.Region?.name && (
                  <div className="bg-muted px-3 py-1 rounded-full text-xs font-medium border border-border">
                    {movie.Region.name}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 mb-10">
                <button
                  type="button"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all hover:scale-[1.02] shadow-lg shadow-primary/20"
                >
                  <Play className="w-5 h-5" fill="currentColor" />
                  Watch Now
                </button>
                {movie.downloads && movie.downloads.length > 0 && (
                  <a
                    href={`${API_BASE_URL}/downloads/${movie.downloads[0].id}/file`}
                    className="bg-secondary hover:bg-muted text-foreground border border-border px-6 py-4 rounded-xl font-bold flex items-center gap-3 transition-all"
                  >
                    <Download className="w-5 h-5" />
                    Download
                  </a>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleAddToWatchLater}
                    title={user ? "Add to Watch Later" : "Log in to save"}
                    className="w-14 h-14 rounded-xl border border-border bg-secondary flex items-center justify-center hover:bg-muted transition-all group"
                  >
                    <Bookmark
                      className={`w-5 h-5 transition-colors ${savedToWatchLater ? "text-primary" : "group-hover:text-primary"}`}
                      fill={savedToWatchLater ? "currentColor" : "none"}
                    />
                  </button>
                  <button
                    type="button"
                    title="Share"
                    className="w-14 h-14 rounded-xl border border-border bg-secondary flex items-center justify-center hover:bg-muted transition-all group"
                  >
                    <Share2 className="w-5 h-5 group-hover:text-primary transition-colors" />
                  </button>
                </div>
              </div>

              {movie.subtitles && movie.subtitles.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-muted/50 border border-border w-fit">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Subtitles:
                  </span>
                  {movie.subtitles.map((s) => (
                    <a
                      key={s.id}
                      href={`${API_BASE_URL}/subtitles/${s.id}/file`}
                      className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
                    >
                      <Download className="w-4 h-4 text-primary" />
                      {s.language}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="px-6 md:px-12 py-16 bg-muted/20">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-16">
            <div className="space-y-12">
              {movie.synopsis && (
                <div>
                  <h3 className="text-2xl font-heading font-bold mb-6">
                    Overview
                  </h3>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {movie.synopsis}
                  </p>
                </div>
              )}

              {movie.cast && movie.cast.length > 0 && (
                <div>
                  <h3 className="text-2xl font-heading font-bold mb-8">
                    Top Cast
                  </h3>
                  <div className="flex gap-8 overflow-x-auto pb-6 scrollbar-hide">
                    {movie.cast.map((actor) => (
                      <Link
                        key={actor.id}
                        href={`/actors/${actor.slug ?? actor.id}`}
                        className="flex-shrink-0 flex flex-col items-center gap-4 group w-24"
                      >
                        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-transparent group-hover:border-primary transition-all shadow-lg relative bg-muted">
                          {actor.image && (
                            <Image
                              src={actor.image}
                              alt={actor.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold truncate w-full">
                            {actor.name}
                          </p>
                          {actor.MovieCast?.character_name && (
                            <p className="text-[10px] text-muted-foreground uppercase tracking-tight">
                              {actor.MovieCast.character_name}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {movie.trailers && movie.trailers.length > 0 && (
                <div>
                  <h3 className="text-2xl font-heading font-bold mb-8">
                    Official Trailer
                  </h3>
                  <div className="relative aspect-video rounded-3xl overflow-hidden border border-border shadow-2xl bg-black">
                    <iframe
                      src={movie.trailers[0].youtube_url.replace(
                        "watch?v=",
                        "embed/",
                      )}
                      title={movie.trailers[0].title ?? "Trailer"}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Reviews */}
              <div>
                <h3 className="text-2xl font-heading font-bold mb-6 flex items-center gap-2">
                  <Info className="w-5 h-5 text-primary" />
                  Reviews ({reviews.length})
                </h3>

                {user ? (
                  <form
                    onSubmit={handleSubmitReview}
                    className="flex flex-col gap-3 mb-8"
                  >
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your thoughts on this movie..."
                      rows={3}
                      className="w-full bg-secondary border border-border rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview || !comment.trim()}
                      className="self-end bg-primary text-primary-foreground px-6 py-2 rounded-full font-bold text-sm disabled:opacity-50"
                    >
                      {submittingReview ? "Posting…" : "Post Review"}
                    </button>
                  </form>
                ) : (
                  <p className="text-sm text-muted-foreground mb-8">
                    <Link href="/auth" className="text-primary hover:underline">
                      Log in
                    </Link>{" "}
                    to write a review.
                  </p>
                )}

                <div className="space-y-6">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-border pb-6">
                      <p className="font-bold text-sm mb-1">
                        {r.User?.name ?? "Anonymous"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {r.comment}
                      </p>
                    </div>
                  ))}
                  {reviews.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No reviews yet — be the first!
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              {movie.directors?.length || movie.producers?.length ? (
                <div className="p-6 rounded-2xl bg-card border border-border">
                  <h4 className="font-bold mb-6 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-primary" />
                    Production Details
                  </h4>
                  <div className="space-y-6">
                    {movie.directors && movie.directors.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                          Director
                        </p>
                        {movie.directors.map((d) => (
                          <p key={d.id} className="font-bold">
                            {d.name}
                          </p>
                        ))}
                      </div>
                    )}
                    {movie.producers && movie.producers.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                          Producers
                        </p>
                        {movie.producers.map((p) => (
                          <p key={p.id} className="font-bold">
                            {p.name}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-card border-t border-border px-6 md:px-12 py-8 text-center">
        <p className="text-xs text-muted-foreground">
          © 2024 THE HUNDRED. Built for movie lovers.
        </p>
      </footer>
    </div>
  );
}
