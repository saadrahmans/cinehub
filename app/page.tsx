import Link from "next/link";
import HomeCarousel from "@/components/HomeCarousel";
import {
  fetchTrendingMovies,
  fetchPopularMovies,
  type TMDBMovie,
} from "@/lib/tmdb";

export default async function HomePage() {
  const [trendingData, popularData] = await Promise.all([
    fetchTrendingMovies(),
    fetchPopularMovies(1),
  ]);

  const trending: TMDBMovie[] = trendingData.results?.slice(0, 10) ?? [];
  const popular: TMDBMovie[] = popularData.results?.slice(0, 10) ?? [];

  return (
    <main>
      {/* HERO */}
      <HomeCarousel />

      {/* TRENDING */}
      <section className="max-w-6xl mx-auto px-6 mt-12">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-xl font-semibold">Trending Now</h2>
          <Link href="/movies" className="text-sm text-purple-400 hover:underline">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {trending.map((movie) => (
            <Link
              key={movie.id}
              href={`/movies/${movie.id}`}
              className="cine-card"
            >
              {movie.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={movie.title}
                  className="cine-poster"
                />
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  No Poster
                </div>
              )}

              <div className="p-3">
                <p className="font-medium line-clamp-1">{movie.title}</p>
                <p className="text-xs text-gray-400 mt-1">
                  ⭐ {movie.vote_average?.toFixed(1) ?? "N/A"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* POPULAR */}
      <section className="max-w-6xl mx-auto px-6 mt-14 mb-16">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-xl font-semibold">Popular Movies</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {popular.map((movie) => (
            <Link
              key={movie.id}
              href={`/movies/${movie.id}`}
              className="cine-card"
            >
              {movie.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={movie.title}
                  className="cine-poster"
                />
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  No Poster
                </div>
              )}

              <div className="p-3">
                <p className="font-medium line-clamp-1">{movie.title}</p>
                <p className="text-xs text-gray-400 mt-1">
                  ⭐ {movie.vote_average?.toFixed(1) ?? "N/A"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
