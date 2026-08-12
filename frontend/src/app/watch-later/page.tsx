"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Loader2, Play, Plus, Trash2, X } from "lucide-react";
import Header, { watchLaterNav } from "@/components/Header";
import { useAuth } from "@/context/AuthContext";
import { watchLaterApi, type WatchLaterEntry } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

function timeAgo(dateString: string) {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Added today";
  if (days === 1) return "Added yesterday";
  if (days < 7) return `Added ${days} days ago`;
  if (days < 30) return `Added ${Math.floor(days / 7)} week(s) ago`;
  return `Added ${Math.floor(days / 30)} month(s) ago`;
}

export default function WatchLaterPage() {
  const { user, loading: authLoading } = useAuth();
  const [entries, setEntries] = useState<WatchLaterEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    watchLaterApi
      .list()
      .then((res) => setEntries(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load your list."))
      .finally(() => setLoading(false));
  }, [authLoading, user]);

  const removeMovie = async (movieId: number) => {
    const prev = entries;
    setEntries((cur) => cur.filter((e) => e.movie_id !== movieId));
    try {
      await watchLaterApi.remove(movieId);
    } catch {
      setEntries(prev);
    }
  };

  const clearAll = async () => {
    const prev = entries;
    setEntries([]);
    try {
      await watchLaterApi.clear();
    } catch {
      setEntries(prev);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col relative font-sans text-foreground">
      <Header nav={watchLaterNav} />

      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl font-heading font-black tracking-tight mb-2">WATCH LATER</h1>
              <p className="text-muted-foreground">
                {authLoading || loading
                  ? "Loading your list…"
                  : !user
                    ? "Log in to save movies for later."
                    : `You have ${entries.length} movie${entries.length === 1 ? "" : "s"} saved for later.`}
              </p>
            </div>
            {entries.length > 0 && (
              <button type="button" onClick={clearAll} className="flex items-center gap-2 text-sm font-bold text-destructive hover:opacity-80 transition-opacity">
                <Trash2 className="w-4 h-4" /> Clear All
              </button>
            )}
          </div>

          {!authLoading && !user && (
            <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-border rounded-2xl">
              <Bookmark className="w-10 h-10 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-6">You need to be logged in to view your Watch Later list.</p>
              <Link href="/auth" className="bg-primary text-primary-foreground px-6 py-2 rounded-full font-bold">Log In</Link>
            </div>
          )}

          {(authLoading || loading) && user && (
            <div className="flex items-center justify-center py-24 text-muted-foreground gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading…
            </div>
          )}

          {error && <div className="text-center py-8 text-destructive text-sm">{error}</div>}

          {!authLoading && !loading && user && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
              {entries.map((entry) => {
                const movie = entry.Movie;
                return (
                  <div key={entry.id} className="group relative flex flex-col gap-3">
                    <div className="relative aspect-2/3 rounded-2xl overflow-hidden shadow-xl border border-border bg-muted">
                      <Link href={`/movies/${movie.slug}`}>
                        {movie.poster_url && (
                          <Image src={movie.poster_url} alt={movie.title} fill sizes="(min-width: 1024px) 16vw, 25vw" className="object-cover group-hover:scale-110 transition-transform duration-500" />
                        )}
                      </Link>
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                        <button type="button" className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg hover:scale-110 transition-transform" aria-label={`Play ${movie.title}`}>
                          <Play className="w-4 h-4" fill="currentColor" />
                        </button>
                        <button type="button" onClick={() => removeMovie(movie.id)} title="Remove from list" className="w-10 h-10 rounded-full bg-destructive flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute top-3 right-3 bg-primary text-white p-1.5 rounded-lg shadow-lg">
                        <Bookmark className="w-3.5 h-3.5" fill="currentColor" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm truncate">{movie.title}</h4>
                      <p className="text-xs text-muted-foreground">{timeAgo(entry.created_at)}</p>
                    </div>
                  </div>
                );
              })}
              <Link href="/" className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl aspect-2/3 group hover:border-primary/50 cursor-pointer transition-colors">
                <Plus className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors mb-4" />
                <span className="text-xs font-bold text-muted-foreground group-hover:text-foreground">Add More</span>
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-card border-t border-border px-6 md:px-12 py-8 text-center">
        <p className="text-xs text-muted-foreground">© 2024 THE HUNDRED. Your personal collection.</p>
      </footer>
    </div>
  );
}
