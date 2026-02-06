import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchMovieCredits,
  fetchMovieDetails,
  type TMDBCredits,
  type TMDBMovieDetails,
} from "@/lib/tmdb";

type Params = { id: string };

// Works whether params is an object OR a Promise (safe across Next versions)
type PageProps = {
  params: Params | Promise<Params>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await Promise.resolve(params);

  try {
    const movie: TMDBMovieDetails = await fetchMovieDetails(id);

    return {
      title: `${movie.title} | CineHub`,
      description:
        movie.overview?.slice(0, 160) ||
        `Details, cast, and information about ${movie.title}`,
    };
  } catch {
    return {
      title: "Movie | CineHub",
      description: "Movie details page",
    };
  }
}

export default async function MovieDetailPage({ params }: PageProps) {
  const { id } = await Promise.resolve(params);

  let movie: TMDBMovieDetails | null = null;
  let credits: TMDBCredits | null = null;

  // ✅ try/catch only around fetching (no JSX inside)
  try {
    const res = await Promise.all([fetchMovieDetails(id), fetchMovieCredits(id)]);
    movie = res[0];
    credits = res[1];
  } catch {
    notFound();
  }

  if (!movie || !credits) notFound();

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

  const year = movie.release_date?.slice(0, 4) ?? "—";
  const rating =
    typeof movie.vote_average === "number" ? movie.vote_average.toFixed(1) : "—";
  const runtime =
    typeof movie.runtime === "number" && movie.runtime > 0
      ? `${movie.runtime} min`
      : "—";

  const genres =
    movie.genres && movie.genres.length
      ? movie.genres.map((g) => g.name).join(", ")
      : "—";

  const language =
    movie.original_language ? movie.original_language.toUpperCase() : "—";

  const topCast =
    credits.cast && credits.cast.length
      ? credits.cast.slice(0, 10).map((c) => c.name).join(", ")
      : "—";

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <Link
        href="/movies"
        className="inline-block mb-6 text-sm text-gray-400 hover:text-white"
      >
        ← Back to Movies
      </Link>

      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <div className="bg-zinc-900 rounded-xl overflow-hidden border border-white/10">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={movie.title}
              width={640}
              height={960}
              className="w-full h-auto"
              priority
            />
          ) : (
            <div className="h-[420px] flex items-center justify-center text-gray-500">
              No Poster
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold">{movie.title}</h1>

          <p className="text-gray-400 mt-2">
            ⭐ {rating} • {year} • {runtime}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-sm">
              Genres: {genres}
            </span>
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-sm">
              Language: {language}
            </span>
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-sm">
              Release: {movie.release_date || "—"}
            </span>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Overview</h2>
            <p className="text-gray-300 mt-2 leading-relaxed">
              {movie.overview || "No overview available."}
            </p>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Top Cast</h2>
            <p className="text-gray-300 mt-2">{topCast}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
