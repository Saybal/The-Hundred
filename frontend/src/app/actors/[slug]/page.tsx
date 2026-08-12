"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, Star, TriangleAlert } from "lucide-react";
import Header from "@/components/Header";
import { actorsApi, type ApiActor, type ApiMovie } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

interface ActorWithFilmography extends ApiActor {
  filmography?: ApiMovie[];
}

export default function ActorProfilePage() {
  const params = useParams<{ slug: string }>();
  const [actor, setActor] = useState<ActorWithFilmography | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!params?.slug) return;
    actorsApi
      .get(params.slug)
      .then((res) => setActor(res.data as ActorWithFilmography))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError(err instanceof ApiError ? err.message : "Failed to load this profile.");
      });
  }, [params?.slug]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header showSearchIcon />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-2xl font-bold">Profile not found</p>
          <Link href="/" className="text-primary hover:underline">Back to home</Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header showSearchIcon />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <TriangleAlert className="w-8 h-8 text-destructive" />
          <p className="font-bold">Couldn&apos;t load this profile</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!actor) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header showSearchIcon />
        <div className="flex-1 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col relative font-sans text-foreground">
      <Header showSearchIcon />

      <main className="flex-1">
        <section className="px-6 md:px-12 py-16 bg-gradient-to-b from-primary/5 to-transparent">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center md:items-start gap-12">
            <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-card shadow-2xl relative bg-muted shrink-0">
              {actor.image && <Image src={actor.image} alt={actor.name} fill sizes="256px" className="object-cover" />}
            </div>

            <div className="flex-1 text-center md:text-left space-y-6">
              <div>
                <h1 className="text-4xl md:text-6xl font-heading font-black mb-2 tracking-tight">{actor.name.toUpperCase()}</h1>
                <p className="text-primary font-bold tracking-widest uppercase text-sm">Actor</p>
              </div>
              {actor.bio && <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">{actor.bio}</p>}
            </div>
          </div>
        </section>

        <section className="px-6 md:px-12 py-16 bg-muted/20">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-heading font-bold mb-12">Filmography</h2>

            {(!actor.filmography || actor.filmography.length === 0) && (
              <p className="text-muted-foreground text-sm">No movies linked yet.</p>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
              {actor.filmography?.map((movie) => (
                <Link key={movie.id} href={`/movies/${movie.slug}`} className="group cursor-pointer">
                  <div className="relative aspect-2/3 rounded-2xl overflow-hidden mb-4 shadow-xl border border-border bg-muted">
                    {movie.poster_url && (
                      <Image src={movie.poster_url} alt={movie.title} fill sizes="(min-width: 1024px) 20vw, 25vw" className="object-cover group-hover:scale-110 transition-transform duration-500" />
                    )}
                    {movie.imdb_rating && (
                      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" fill="currentColor" />
                        {Number(movie.imdb_rating).toFixed(1)}
                      </div>
                    )}
                  </div>
                  <h4 className="font-bold text-sm mb-1 group-hover:text-primary transition-colors">{movie.title}</h4>
                  <p className="text-xs text-muted-foreground">{movie.release_year ?? ""}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-card border-t border-border px-6 md:px-12 py-8 text-center">
        <p className="text-xs text-muted-foreground">© 2024 THE HUNDRED. Actor Database.</p>
      </footer>
    </div>
  );
}
