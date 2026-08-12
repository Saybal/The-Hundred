"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, TriangleAlert } from "lucide-react";
import MovieForm from "@/components/admin/MovieForm";
import { moviesApi, type ApiMovie } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

export default function EditMoviePage() {
  const params = useParams<{ id: string }>();
  const [movie, setMovie] = useState<ApiMovie | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    moviesApi
      .get(params.id)
      .then((res) => setMovie(res.data))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load movie."));
  }, [params?.id]);

  return (
    <div>
      <h3 className="font-bold text-2xl mb-8">Edit Movie</h3>

      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm p-4 border border-destructive/30 bg-destructive/10 rounded-xl">
          <TriangleAlert className="w-4 h-4" /> {error}
        </div>
      )}

      {!movie && !error && (
        <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading…
        </div>
      )}

      {movie && <MovieForm mode="edit" movie={movie} />}
    </div>
  );
}
