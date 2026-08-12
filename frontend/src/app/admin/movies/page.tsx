"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Pencil, Play, Search, Star, Trash2, TriangleAlert } from "lucide-react";
import { moviesApi, type ApiMovie } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<ApiMovie[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = () => {
    moviesApi
      .list({ search: search || undefined, limit: 50 })
      .then((res) => setMovies(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load movies."));
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleDelete = async (movie: ApiMovie) => {
    if (!confirm(`Delete "${movie.title}"? This can't be undone.`)) return;
    setDeletingId(movie.id);
    try {
      await moviesApi.remove(movie.id);
      setMovies((prev) => (prev ? prev.filter((m) => m.id !== movie.id) : prev));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to delete movie.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-bold text-2xl">Movies</h3>
        <Link href="/admin/movies/new" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
          <Play className="w-4 h-4" /> Add New Movie
        </Link>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h4 className="font-bold">All Listings</h4>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter movies..."
              className="bg-secondary border border-border rounded-lg py-1.5 pl-9 pr-4 text-xs focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-destructive text-sm p-6">
            <TriangleAlert className="w-4 h-4" /> {error}
          </div>
        )}

        {!movies && !error && (
          <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading…
          </div>
        )}

        {movies && movies.length === 0 && (
          <p className="text-center text-muted-foreground py-16 text-sm">No movies found.</p>
        )}

        {movies && movies.length > 0 && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Movie Title</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Release</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Rating</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {movies.map((movie) => (
                <tr key={movie.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-12 shrink-0 bg-muted rounded overflow-hidden">
                        {movie.poster_url && <Image src={movie.poster_url} alt={movie.title} fill sizes="32px" className="object-cover" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{movie.title}</p>
                        <p className="text-[10px] text-muted-foreground">ID: #{movie.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-primary/10 text-primary">
                      {movie.categories?.[0]?.name?.toUpperCase() ?? "—"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">{movie.release_year ?? "—"}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm font-bold">
                      {movie.imdb_rating ? (
                        <>
                          <Star className="w-3.5 h-3.5 text-yellow-500" fill="currentColor" />
                          {Number(movie.imdb_rating).toFixed(1)}
                        </>
                      ) : "—"}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/movies/${movie.id}/edit`} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-all" aria-label={`Edit ${movie.title}`}>
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(movie)}
                        disabled={deletingId === movie.id}
                        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all disabled:opacity-50"
                        aria-label={`Delete ${movie.title}`}
                      >
                        {deletingId === movie.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
