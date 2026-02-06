import Image from "next/image";
import Link from "next/link";
import { fetchTopRatedMovies, type TMDBMovie } from "@/lib/tmdb";

export const metadata = {
  title: "Top Rated Movies | CineHub",
  description: "Top rated movies from TMDB",
};

export default async function TopRatedPage() {
  const data = await fetchTopRatedMovies(1);
  const movies: TMDBMovie[] = data.results ?? [];

  return (
    <section className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">🏆 Top Rated Movies</h1>
          <p className="text-gray-400 mt-1">Top rated list from TMDB</p>
        </div>

        <Link
          href="/movies"
          className="text-sm text-gray-300 hover:text-white"
        >
          ← Back to Movies
        </Link>
      </div>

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
    </section>
  );
}
