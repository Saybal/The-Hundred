"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Loader2 } from "lucide-react";
import { searchApi, type ApiActor, type ApiMovie } from "@/lib/endpoints";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState<ApiMovie[]>([]);
  const [actors, setActors] = useState<ApiActor[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      debounceRef.current = setTimeout(() => {
        setMovies([]);
        setActors([]);
      }, 0);
      return () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
      };
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchApi.query(query.trim());
        setMovies(res.data.movies);
        setActors(res.data.actors);
      } catch {
        setMovies([]);
        setActors([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const hasResults = movies.length > 0 || actors.length > 0;

  return (
    <div className="relative max-w-md w-full mx-4">
      <div className="relative">
        {loading ? (
          <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" />
        ) : (
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search movies, actors, genres..."
          className="w-full bg-secondary border border-border rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
      </div>

      {open && query.trim() && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-2xl overflow-hidden">
          {!hasResults && !loading && (
            <p className="p-4 text-sm text-muted-foreground">No results for &quot;{query}&quot;</p>
          )}
          {hasResults && (
            <div className="flex flex-col max-h-80 overflow-y-auto">
              {movies.map((m) => (
                <Link
                  key={`movie-${m.id}`}
                  href={`/movies/${m.slug}`}
                  className="flex items-center gap-3 p-3 hover:bg-muted transition-colors text-left"
                >
                  {m.poster_url ? (
                    <Image src={m.poster_url} alt={m.title} width={40} height={40} className="w-10 h-10 object-cover rounded" />
                  ) : (
                    <div className="w-10 h-10 rounded bg-muted" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.release_year ?? "Movie"}</p>
                  </div>
                </Link>
              ))}
              {actors.map((a) => (
                <Link
                  key={`actor-${a.id}`}
                  href={`/actors/${a.slug}`}
                  className="flex items-center gap-3 p-3 hover:bg-muted transition-colors text-left"
                >
                  {a.image ? (
                    <Image src={a.image} alt={a.name} width={40} height={40} className="w-10 h-10 object-cover rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-muted" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{a.name}</p>
                    <p className="text-xs text-muted-foreground">Actor</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
