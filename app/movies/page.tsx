import Link from "next/link";
import {
  fetchPopularMovies,
  fetchMovieGenres,
  searchMovies,
  type TMDBMovie,
  type TMDBGenre,
} from "@/lib/tmdb";

type SearchParams = {
  q?: string;
  sort?: string;
  genre?: string;
};

function sortMovies(movies: TMDBMovie[], sort: string) {
  const copy = [...movies];

  switch (sort) {
    case "rating_desc":
      return copy.sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0));
    case "rating_asc":
      return copy.sort((a, b) => (a.vote_average ?? 0) - (b.vote_average ?? 0));
    case "date_desc":
      return copy.sort(
        (a, b) =>
          new Date(b.release_date ?? "1900-01-01").getTime() -
          new Date(a.release_date ?? "1900-01-01").getTime()
      );
    case "date_asc":
      return copy.sort(
        (a, b) =>
          new Date(a.release_date ?? "1900-01-01").getTime() -
          new Date(b.release_date ?? "1900-01-01").getTime()
      );
    default:
      return movies;
  }
}

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, sort = "default", genre } = await searchParams;

  const genresData = await fetchMovieGenres();
  const genres: TMDBGenre[] = genresData.genres ?? [];

  const genreMap = new Map<number, string>(genres.map((g) => [g.id, g.name]));

  const data =
    q && q.trim()
      ? await searchMovies(q.trim(), 1)
      : await fetchPopularMovies(1);

  let movies: TMDBMovie[] = data.results ?? [];

  if (genre) {
    const g = Number(genre);
    if (!Number.isNaN(g)) {
      movies = movies.filter((m) => (m.genre_ids ?? []).includes(g));
    }
  }

  movies = sortMovies(movies, sort);

  const activeGenreId = genre ? Number(genre) : null;

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* HERO */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-purple-600/20 via-pink-500/10 to-indigo-600/20 p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Movies
            </h1>
            <p className="text-sm md:text-base text-gray-300 mt-2">
              Popular movies from TMDB — search, sort, and filter by genre.
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Link
              href="/movies/top-rated"
              className="px-3 py-2 rounded-md bg-zinc-950/60 border border-white/10 text-sm
              hover:border-white/20 hover:bg-zinc-950/80 transition"
            >
              Top Rated
            </Link>
            <Link
              href="/movies/after-2020"
              className="px-3 py-2 rounded-md bg-zinc-950/60 border border-white/10 text-sm
              hover:border-white/20 hover:bg-zinc-950/80 transition"
            >
              After 2020
            </Link>
            <Link
              href="/movies/highest-rated"
              className="px-3 py-2 rounded-md bg-zinc-950/60 border border-white/10 text-sm
              hover:border-white/20 hover:bg-zinc-950/80 transition"
            >
              8+ Rated
            </Link>
          </div>
        </div>
      </div>

      {/* SEARCH + SORT */}
      <div className="mt-8 flex gap-3 flex-wrap">
        <form action="/movies" className="flex gap-2 flex-1">
          <input
            name="q"
            placeholder="Search movies..."
            defaultValue={q || ""}
            className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-2
            text-sm placeholder:text-gray-500
            focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/40"
          />
          {genre && <input type="hidden" name="genre" value={genre} />}
          <button
            className="bg-white text-black px-4 py-2 rounded-md text-sm font-medium
            hover:bg-gray-200 active:scale-[0.98] transition"
          >
            Search
          </button>
        </form>

        <form action="/movies" className="flex gap-2 items-center">
          {q && <input type="hidden" name="q" value={q} />}
          {genre && <input type="hidden" name="genre" value={genre} />}

          <select
            name="sort"
            defaultValue={sort}
            className="rounded-md bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm
            focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/40"
          >
            <option value="default">Default</option>
            <option value="rating_desc">Rating ↓</option>
            <option value="rating_asc">Rating ↑</option>
            <option value="date_desc">Newest</option>
            <option value="date_asc">Oldest</option>
          </select>

          <button
            className="px-4 py-2 rounded-md border border-zinc-800 text-sm
            hover:border-zinc-600 active:scale-[0.98] transition"
          >
            Apply
          </button>
        </form>
      </div>

      {/* GENRES */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/movies"
          className={`px-3 py-1 rounded-full text-xs border transition ${
            activeGenreId === null
              ? "bg-white text-black border-white"
              : "bg-zinc-900 border-zinc-800 hover:border-zinc-600"
          }`}
        >
          All
        </Link>

        {genres.map((g) => (
          <Link
            key={g.id}
            href={`/movies?genre=${g.id}`}
            className={`px-3 py-1 rounded-full text-xs border transition ${
              activeGenreId === g.id
                ? "bg-white text-black border-white"
                : "bg-zinc-900 border-zinc-800 hover:border-zinc-600"
            }`}
          >
            {g.name}
          </Link>
        ))}
      </div>

      {/* MOVIE GRID */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {movies.map((movie) => {
          const movieGenres =
            movie.genre_ids
              ?.map((id) => genreMap.get(id))
              .filter(Boolean)
              .slice(0, 2) ?? [];

          return (
            <Link key={movie.id} href={`/movies/${movie.id}`} className="cine-card">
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
                  {movieGenres.join(" • ") || "—"}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  ⭐ {movie.vote_average?.toFixed(1) ?? "N/A"} •{" "}
                  {movie.release_date || "N/A"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {!movies.length && <p className="text-gray-400 mt-8">No movies found.</p>}
    </main>
  );
}
