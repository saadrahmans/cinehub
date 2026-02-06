import Image from "next/image";
import Link from "next/link";
import { discoverMovies, fetchPopularMovies, type TMDBMovie } from "@/lib/tmdb";

export const metadata = {
  title: "Movies After 2020 | CineHub",
  description: "Popular movies released from 2020 onwards (TMDB Discover)",
};

export default async function After2020Page() {
  let movies: TMDBMovie[] = [];
  let usedFallback = false;

  // Try Discover first
  try {
    const data = await discoverMovies({
      page: 1,
      primary_release_date_gte: "2020-01-01",
      sort_by: "popularity.desc",
    });
    movies = data.results ?? [];
  } catch {
    // Fallback to Popular if Discover fails
    usedFallback = true;
    try {
      const fallback = await fetchPopularMovies(1);
      movies = fallback.results ?? [];
    } catch {
      movies = [];
    }
  }

  return (
    <section className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">📅 Movies After 2020</h1>
          <p className="text-gray-400 mt-1">
            {usedFallback
              ? "TMDB discover failed (showing popular movies instead)"
              : "Popular movies released from 2020 onwards"}
          </p>
        </div>

        <Link href="/movies" className="text-sm text-gray-300 hover:text-white">
          ← Back to Movies
        </Link>
      </div>

      {movies.length === 0 ? (
        <div className="bg-zinc-900 border border-white/10 rounded-xl p-6 text-gray-300">
          <p className="font-semibold mb-2">No movies to show</p>
          <p className="text-sm text-gray-400">
            This can happen due to VPN/firewall/network issues blocking TMDB.
            Restart the dev server and try again.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {movies.map((movie) => (
            <Link
              key={movie.id}
              href={`/movies/${movie.id}`}
              className="bg-zinc-900 rounded-lg overflow-hidden hover:scale-105 transition block"
            >
              {movie.poster_path ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={movie.title}
                  width={300}
                  height={450}
                  className="w-full h-auto"
                />
              ) : (
                <div className="w-full h-[300px] bg-zinc-800 flex items-center justify-center text-gray-500">
                  No Poster
                </div>
              )}

              <div className="p-3">
                <h2 className="text-sm font-semibold truncate">{movie.title}</h2>
                <p className="text-xs text-gray-400 mt-1">
                  ⭐ {movie.vote_average.toFixed(1)} •{" "}
                  {movie.release_date?.slice(0, 4) ?? "—"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
