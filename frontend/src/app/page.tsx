"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Loader2, TriangleAlert } from "lucide-react";
import Header, { defaultNav } from "@/components/Header";
import Footer from "@/components/Footer";
import MovieCard from "@/components/MovieCard";
import HeroSlider from "@/components/HeroSlider";
import { moviesApi, categoriesApi, type ApiMovie, type ApiCategory } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

const tileTints = [
  "from-red-600/60 to-red-900/60",
  "from-purple-600/60 to-purple-900/60",
  "from-blue-600/60 to-blue-900/60",
  "from-yellow-600/60 to-yellow-900/60",
  "from-pink-600/60 to-pink-900/60",
  "from-emerald-600/60 to-emerald-900/60",
];

export default function HomePage() {
  const [trending, setTrending] = useState<ApiMovie[] | null>(null);
  const [trendingError, setTrendingError] = useState<string | null>(null);
  const [categories, setCategories] = useState<ApiCategory[] | null>(null);

  useEffect(() => {
    moviesApi
      .list({ sort: "newest", limit: 5 })
      .then((res) => setTrending(res.data))
      .catch((err) => setTrendingError(err instanceof ApiError ? err.message : "Failed to load movies."));

    categoriesApi.list().then((res) => setCategories(res.data)).catch(() => setCategories([]));
  }, []);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col relative font-sans text-foreground">
      <Header nav={defaultNav} showSearchBar showBell />

      <main className="flex-1 overflow-x-hidden">
        <HeroSlider />

        {/* Trending Section — real data from the backend */}
        <section className="px-6 md:px-12 py-8 bg-muted/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              Latest Movies
            </h3>
            <Link href="#" className="text-primary text-sm font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {trending === null && !trendingError && (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading…
            </div>
          )}
          {trendingError && (
            <div className="flex items-center gap-2 text-destructive py-12 justify-center text-sm">
              <TriangleAlert className="w-4 h-4" /> {trendingError}
            </div>
          )}
          {trending && trending.length === 0 && (
            <p className="text-center text-muted-foreground py-12 text-sm">
              No movies in the database yet — add one from the Admin Dashboard.
            </p>
          )}
          {trending && trending.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {trending.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* Categories Grid — real categories from the backend */}
        <section className="px-6 md:px-12 py-16">
          <h3 className="text-2xl font-heading font-bold mb-8">Browse by Category</h3>
          {categories === null && (
            <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading…
            </div>
          )}
          {categories && categories.length === 0 && (
            <p className="text-center text-muted-foreground py-8 text-sm">No categories yet.</p>
          )}
          {categories && categories.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((category, i) => (
                <Link
                  key={category.id}
                  href={`/?category=${encodeURIComponent(category.name)}`}
                  className={`relative h-24 rounded-xl overflow-hidden group cursor-pointer bg-gradient-to-br ${tileTints[i % tileTints.length]} flex items-center justify-center hover:scale-[1.02] transition-transform`}
                >
                  <span className="font-bold text-lg">{category.name}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
