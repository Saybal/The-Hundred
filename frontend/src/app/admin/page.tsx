"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, Film, Loader2, Play, TriangleAlert } from "lucide-react";
import { adminApi, type AdminStats } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .stats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load stats."));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-bold text-2xl">Dashboard</h3>
        <Link href="/admin/movies/new" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
          <Play className="w-4 h-4" /> Add New Movie
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm p-4 border border-destructive/30 bg-destructive/10 rounded-xl mb-8">
          <TriangleAlert className="w-4 h-4" /> {error}
        </div>
      )}

      {!stats && !error && (
        <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading stats…
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <StatCard label="Total Movies" value={stats.totalMovies} />
          <StatCard label="Total Users" value={stats.totalUsers} />
          <StatCard label="Total Reviews" value={stats.totalReviews} />
          <StatCard label="Avg. User Rating" value={stats.avgRating ?? "—"} />
          <StatCard label="Watch Later Saves" value={stats.totalWatchLater} />
          <StatCard label="Favorites" value={stats.totalFavorites} />
          <StatCard label="Download Files" value={stats.totalDownloadFiles} />
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl p-6 flex items-center gap-4">
        <Film className="w-8 h-8 text-primary shrink-0" />
        <div>
          <p className="font-bold">Manage your catalog</p>
          <p className="text-sm text-muted-foreground">
            Head to <Link href="/admin/movies" className="text-primary hover:underline">Movies</Link> to edit or remove existing titles,
            or <Link href="/admin/cast" className="text-primary hover:underline">Cast &amp; Crew</Link> to add actors/directors/producers first.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-card border border-border p-6 rounded-2xl">
      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
      <h4 className="text-3xl font-black flex items-center gap-1">
        {value}
        {label === "Total Movies" && <ArrowUp className="w-4 h-4 text-green-500" />}
      </h4>
    </div>
  );
}
