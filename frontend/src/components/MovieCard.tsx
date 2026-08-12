import Image from "next/image";
import Link from "next/link";
import { Heart, Play, Plus, Star } from "lucide-react";
import type { ApiMovie } from "@/lib/endpoints";

interface MovieCardProps {
  movie: ApiMovie;
  metaOverride?: string;
  showHoverActions?: boolean;
  roundedClass?: string;
}

export default function MovieCard({
  movie,
  metaOverride,
  showHoverActions = true,
  roundedClass = "rounded-xl",
}: MovieCardProps) {
  const genre = movie.categories?.[0]?.name;
  const meta =
    metaOverride ??
    [genre, movie.release_year].filter(Boolean).join(" • ") ??
    undefined;

  return (
    <Link href={`/movies/${movie.slug}`} className="group relative flex flex-col gap-3">
      <div className={`relative aspect-2/3 ${roundedClass} overflow-hidden shadow-xl bg-muted`}>
        {movie.poster_url ? (
          <Image
            src={movie.poster_url}
            alt={movie.title}
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
            className="object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            No poster
          </div>
        )}
        {showHoverActions && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
            <button
              type="button"
              className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform"
              aria-label={`Play ${movie.title}`}
            >
              <Play className="w-5 h-5" fill="currentColor" />
            </button>
            <div className="flex gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform delay-75">
              <button type="button" className="p-2 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30" aria-label="Add to favorites">
                <Heart className="w-4 h-4" />
              </button>
              <button type="button" className="p-2 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30" aria-label="Add to watch later">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {movie.imdb_rating && (
          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1">
            <Star className="w-3 h-3 text-yellow-500" fill="currentColor" />
            {Number(movie.imdb_rating).toFixed(1)}
          </div>
        )}
      </div>
      <div>
        <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">{movie.title}</h4>
        {meta && <p className="text-xs text-muted-foreground">{meta}</p>}
      </div>
    </Link>
  );
}
