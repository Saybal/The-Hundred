"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Loader2, Play, Plus, Star, TriangleAlert } from "lucide-react";
import { moviesApi, type ApiMovie } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

const AUTO_ROTATE_MS = 7000;

export default function HeroSlider() {
  const [movies, setMovies] = useState<ApiMovie[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;
    moviesApi
      .topRated(5)
      .then((res) => {
        if (!cancelled) setMovies(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load featured movies.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const advance = useCallback(
    (dir: 1 | -1) => {
      if (!movies || movies.length === 0) return;
      setIndex((i) => (i + dir + movies.length) % movies.length);
    },
    [movies]
  );

  useEffect(() => {
    if (!movies || movies.length <= 1) return;
    timerRef.current = setInterval(() => advance(1), AUTO_ROTATE_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [movies, advance]);

  /* ------------------------------- Loading -------------------------------- */
  if (movies === null && !error) {
    return (
      <section className="relative w-full h-[70vh] min-h-[500px] flex items-center justify-center bg-muted/20">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
          Loading featured movies…
        </div>
      </section>
    );
  }

  /* -------------------------------- Error ---------------------------------- */
  if (error) {
    return (
      <section className="relative w-full h-[50vh] min-h-[320px] flex items-center justify-center bg-muted/20 px-6">
        <div className="flex flex-col items-center gap-3 text-center max-w-md">
          <TriangleAlert className="w-8 h-8 text-destructive" />
          <p className="font-bold">Couldn&apos;t load featured movies</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <p className="text-xs text-muted-foreground">
            Make sure the backend API is running and reachable at the configured
            <code className="mx-1 px-1 py-0.5 bg-muted rounded">NEXT_PUBLIC_API_URL</code>.
          </p>
        </div>
      </section>
    );
  }

  /* -------------------------------- Empty ----------------------------------- */
  if (movies && movies.length === 0) {
    return (
      <section className="relative w-full h-[40vh] min-h-[260px] flex items-center justify-center bg-muted/20 px-6">
        <div className="text-center">
          <p className="font-bold mb-1">No movies yet</p>
          <p className="text-sm text-muted-foreground">
            Add movies from the Admin Dashboard to feature them here.
          </p>
        </div>
      </section>
    );
  }

  const movie = movies![index];
  const genre = movie.categories?.[0]?.name;

  return (
    <section className="relative w-full h-[70vh] min-h-[500px] overflow-hidden group/hero">
      {movies!.map((m, i) => (
        <div
          key={m.id}
          className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100 z-10" : "opacity-0 z-0"}`}
        >
          {m.backdrop_url ? (
            <Image src={m.backdrop_url} alt={m.title} fill priority={i === 0} sizes="100vw" className="object-cover" />
          ) : (
            <div className="w-full h-full bg-muted" />
          )}
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-20" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent z-20" />

      <div className="relative z-30 h-full flex flex-col justify-end px-6 md:px-12 pb-16 max-w-4xl">
        <div className="flex items-center gap-2 mb-4">
          <span className="bg-primary px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase">
            Top Rated
          </span>
          {movie.imdb_rating && (
            <div className="flex items-center gap-1 text-yellow-500">
              <Star className="w-4 h-4" fill="currentColor" />
              <span className="text-sm font-bold text-foreground">{Number(movie.imdb_rating).toFixed(1)}</span>
            </div>
          )}
          <span className="text-muted-foreground text-sm">
            {[movie.duration_minutes ? `${movie.duration_minutes} min` : null, genre].filter(Boolean).join(" • ")}
          </span>
        </div>
        <h2 className="text-5xl md:text-7xl font-heading font-black mb-4 leading-none tracking-tight">
          {movie.title.toUpperCase()}
        </h2>
        {movie.synopsis && (
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl line-clamp-3">{movie.synopsis}</p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={`/movies/${movie.slug}`}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-transform hover:scale-105"
          >
            <Play className="w-5 h-5" fill="currentColor" />
            Watch Now
          </Link>
          <button type="button" className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all">
            <Download className="w-5 h-5" />
            Download
          </button>
          <button
            type="button"
            className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-all"
            aria-label="Add to watch later"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {movies!.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => advance(-1)}
            className="absolute z-30 left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center opacity-0 group-hover/hero:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => advance(1)}
            className="absolute z-30 right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center opacity-0 group-hover/hero:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute z-30 bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {movies!.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-primary" : "w-1.5 bg-white/40"}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
