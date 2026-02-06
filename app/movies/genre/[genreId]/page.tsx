import Image from "next/image";
import Link from "next/link";
import {
  discoverMovies,
  fetchMovieGenres,
  fetchPopularMovies,
  type TMDBMovie,
  type TMDBGenre,
} from "@/lib/tmdb";

type PageProps = {
  params: Promise<{ genreId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const p = await params;

  try {
    const genresData = await fetchMovieGenres();
    const genre = genresData.genres.find(
      (g: TMDBGenre) => String(g.id) === p.genreId
    );

    return {
      title: genre ? `${genre.name} Movies | CineHub` : "Genre Movies | CineHub",
      description: genre
        ? `Popular ${genre.name} movies from TMDB`
        : "Popular movies by genre from TMDB",
    };
  } catch {
    return {
      title: "Genre Movies | CineHub",
      description: "Popular movies by genre from TMDB",
    };
  }
}

export default async function GenrePage({ params }: PageProps) {
  const p = await params;
  const genreId = Number(p.genreId);

  let genreName = "Genre";
  let movies: TMDBMovie[] = [];
  let usedFallback = false;

  // 1) Get genre name
  try {
    const genresData = await fetchMovieGenres();
    const genre = genresData.genres.find((g: TMDBGenre) => g.id === genreId);
    if (genre?.name) genreName = genre.name;
  } catch {
    // ignore
  }

  // 2) Try discover by genre
  try {
    const data = await discoverMovies({
      with_genres: genreId,
      sort_by: "popularity.desc",
      page: 1,
    });
    movies = data.results ?? [];
  } catch {
    // 3) Fallback to popular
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">🎬 {genreName} Movies</h1>
          <p className="text-gray-400 mt-1">
            {usedFallback
              ? "TMDB discover failed (showing popular movies instead)"
              : "Popular movies in this genre"}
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
            If this keeps happening, restart the dev server and re-try.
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
                <div className="h-[300px] bg-zinc-800 flex items-center justify-center text-gray-500">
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
