import Link from "next/link";
import { fetchTopRatedTV, type TMDBTVShow } from "@/lib/tmdb";

export const metadata = {
  title: "Top Rated TV Shows | CineHub",
  description: "Browse top rated TV shows from TMDB on CineHub.",
};

export default async function TopRatedTVPage() {
  const data = await fetchTopRatedTV(1);
  const shows: TMDBTVShow[] = data.results ?? [];

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Top Rated TV Shows</h1>
          <p className="text-sm text-gray-400 mt-1">
            Highest rated TV shows from TMDB.
          </p>
        </div>

        <Link
          href="/tv"
          className="px-3 py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition text-sm"
        >
          ← Back to TV
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {shows.map((show) => (
          <Link
            key={show.id}
            href={`/tv/${show.id}`}
            className="rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-zinc-600 transition"
          >
            {show.poster_path ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://image.tmdb.org/t/p/w500${show.poster_path}`}
                alt={show.name}
                className="w-full h-64 object-cover"
              />
            ) : (
              <div className="w-full h-64 flex items-center justify-center text-sm text-gray-500">
                No Poster
              </div>
            )}

            <div className="p-3">
              <p className="font-medium line-clamp-1">{show.name}</p>
              <p className="text-xs text-gray-400">
                ⭐ {show.vote_average?.toFixed(1)} •{" "}
                {show.first_air_date || "N/A"}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {!shows.length ? (
        <p className="text-gray-400 mt-8">No shows found.</p>
      ) : null}
    </main>
  );
}
