import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchTVDetails,
  fetchTVCredits,
  type TMDBTVDetails,
  type TMDBCredits,
  type TMDBGenre,
} from "@/lib/tmdb";

type Params = { id: string };

// ✅ Works whether params is an object OR a Promise (Next versions differ)
type PageProps = {
  params: Params | Promise<Params>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await Promise.resolve(params);

  try {
    const show: TMDBTVDetails = await fetchTVDetails(id);
    return {
      title: `${show.name} | CineHub`,
      description:
        show.overview?.slice(0, 160) ||
        `Details, cast, and information about ${show.name}`,
    };
  } catch {
    return {
      title: "TV Show | CineHub",
      description: "TV show details page",
    };
  }
}

export default async function TVDetailPage({ params }: PageProps) {
  const { id } = await Promise.resolve(params);

  let show: TMDBTVDetails;
  let credits: TMDBCredits;

  try {
    [show, credits] = await Promise.all([fetchTVDetails(id), fetchTVCredits(id)]);
  } catch {
    notFound();
  }

  const posterUrl = show.poster_path
    ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
    : null;

  const rating =
    typeof show.vote_average === "number" ? show.vote_average.toFixed(1) : "—";

  const year = show.first_air_date?.slice(0, 4) ?? "—";

  const genres =
    show.genres && show.genres.length
      ? show.genres.map((g: TMDBGenre) => g.name).join(", ")
      : "—";

  const topCast =
    credits.cast?.slice(0, 10).map((c) => c.name).join(", ") || "—";

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <Link
        href="/tv"
        className="inline-block mb-6 text-sm text-gray-400 hover:text-white"
      >
        ← Back to TV Shows
      </Link>

      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <div className="bg-zinc-900 rounded-xl overflow-hidden border border-white/10">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={show.name}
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
          <h1 className="text-3xl font-bold">{show.name}</h1>

          <p className="text-gray-400 mt-2">
            ⭐ {rating} • {year} • Seasons: {show.number_of_seasons ?? "—"}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-sm">
              Genres: {genres}
            </span>
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-sm">
              Language: {show.original_language?.toUpperCase() || "—"}
            </span>
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-sm">
              First Air: {show.first_air_date || "—"}
            </span>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Overview</h2>
            <p className="text-gray-300 mt-2 leading-relaxed">
              {show.overview || "No overview available."}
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
