"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Star, Trash2, TriangleAlert } from "lucide-react";
import { adminApi, type ApiReview, type AdminStats } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

export default function AdminRatingsPage() {
  const [reviews, setReviews] = useState<ApiReview[] | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = () => {
    adminApi.listReviews().then((r) => setReviews(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load reviews."));
    adminApi.stats().then((r) => setStats(r.data)).catch(() => {});
  };

  useEffect(load, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this review?")) return;
    setDeletingId(id);
    try {
      await adminApi.deleteReview(id);
      setReviews((prev) => (prev ? prev.filter((r) => r.id !== id) : prev));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <h3 className="font-bold text-2xl mb-8">Ratings &amp; Reviews</h3>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border border-border p-6 rounded-2xl">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Average User Rating</p>
            <h4 className="text-3xl font-black flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-500" fill="currentColor" />
              {stats.avgRating ?? "—"}
            </h4>
          </div>
          <div className="bg-card border border-border p-6 rounded-2xl">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Total Reviews</p>
            <h4 className="text-3xl font-black">{stats.totalReviews}</h4>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm p-4 border border-destructive/30 bg-destructive/10 rounded-xl mb-6">
          <TriangleAlert className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border">
          <h4 className="font-bold">Moderation Queue — latest reviews</h4>
        </div>

        {!reviews && !error && (
          <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading…
          </div>
        )}
        {reviews && reviews.length === 0 && <p className="text-center text-muted-foreground py-16 text-sm">No reviews yet.</p>}

        {reviews && reviews.length > 0 && (
          <ul className="divide-y divide-border">
            {reviews.map((r) => (
              <li key={r.id} className="px-6 py-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">
                    {r.User?.name ?? r.User?.email ?? "Anonymous"}{" "}
                    <span className="text-muted-foreground font-normal">
                      on{" "}
                      {r.Movie ? (
                        <Link href={`/movies/${r.Movie.slug}`} className="text-primary hover:underline">{r.Movie.title}</Link>
                      ) : "a movie"}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  disabled={deletingId === r.id}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all shrink-0 disabled:opacity-50"
                  aria-label="Delete review"
                >
                  {deletingId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
