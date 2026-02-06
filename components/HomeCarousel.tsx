import Link from "next/link";
import { fetchTrendingMovies, type TMDBMovie } from "@/lib/tmdb";

export default async function HomeCarousel() {
  const data = await fetchTrendingMovies();
  const movie: TMDBMovie | undefined = data.results?.[0];

  if (!movie) return null;

  return (
    <section className="relative h-[70vh] w-full overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-110"
        style={{
          backgroundImage: `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`,
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 h-full flex items-center">
        <div className="max-w-xl">
          <span className="inline-block mb-3 px-3 py-1 rounded-full text-xs bg-purple-600/80 text-white">
            Featured Today
          </span>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            {movie.title}
          </h1>

          <p className="text-gray-300 mt-4 line-clamp-3">
            {movie.overview}
          </p>

          <div className="flex gap-3 mt-6">
            <Link
              href={`/movies/${movie.id}`}
              className="px-5 py-3 rounded-md bg-purple-600 hover:bg-purple-700 transition font-medium"
            >
              ▶ Play Now
            </Link>

            <Link
              href="/movies"
              className="px-5 py-3 rounded-md bg-white/10 hover:bg-white/20 transition"
            >
              Browse Movies
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
