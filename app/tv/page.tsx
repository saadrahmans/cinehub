import Link from "next/link";
import {
  fetchPopularTV,
  fetchTrendingTV,
  searchTV,
  fetchTVGenres,
  fetchTopRatedTV,
  type TMDBTVShow,
  type TMDBGenre,
} from "@/lib/tmdb";

type SearchParams = {
  q?: string;
  sort?: string;
  genre?: string;
  mode?: string; // "top" optional
};

function sortShows(shows: TMDBTVShow[], sort: string) {
  const copy = [...shows];

  switch (sort) {
    case "rating_desc":
      return copy.sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0));
    case "rating_asc":
      return copy.sort((a, b) => (a.vote_average ?? 0) - (b.vote_average ?? 0));
    case "date_desc":
      return copy.sort(
        (a, b) =>
          new Date(b.first_air_date ?? "1900-01-01").getTime() -
          new Date(a.first_air_date ?? "1900-01-01").getTime()
      );
    case "date_asc":
      return copy.sort(
        (a, b) =>
          new Date(a.first_air_date ?? "1900-01-01").getTime() -
          new Date(b.first_air_date ?? "1900-01-01").getTime()
      );
    default:
      return shows;
  }
}

function buildTVHref(params: {
  genre?: string;
  mode?: string;
  sort?: string;
  q?: string;
}) {
  const qs = new URLSearchParams();
  if (params.genre) qs.set("genre", params.genre);
  if (params.mode) qs.set("mode", params.mode);
  if (params.sort && params.sort !== "default") qs.set("sort", params.sort);
  if (params.q) qs.set("q", params.q);
  const s = qs.toString();
  return s ? `/tv?${s}` : "/tv";
}

export default async function TVPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, sort = "default", genre, mode } = await searchParams;

  // Genres for chips + card mapping
  const genresData = await fetchTVGenres();
  const genres: TMDBGenre[] = genresData.genres ?? [];

  const genreMap = new Map<number, string>(genres.map((g) => [g.id, g.name]));
  const activeGenreId = genre ? Number(genre) : null;

  let trending: TMDBTVShow[] = [];
  let popular: TMDBTVShow[] = [];
  let shows: TMDBTVShow[] = [];
  let pageTitle = "Browse trending and popular TV shows from TMDB.";
  let errorMsg: string | null = null;

  try {
    if (q && q.trim().length > 0) {
      pageTitle = `Search results for: "${q.trim()}"`;
      const data = await searchTV(q.trim(), 1);
      shows = data.results ?? [];
    } else if (mode === "top") {
      pageTitle = "Top Rated TV Shows";
      const data = await fetchTopRatedTV(1);
      shows = data.results ?? [];
    } else {
      const [trendingData, popularData] = await Promise.all([
        fetchTrendingTV(),
        fetchPopularTV(1),
      ]);

      trending = (trendingData.results ?? []).slice(0, 10);
      popular = popularData.results ?? [];
    }
  } catch {
    errorMsg = "Failed to load TV shows. Please try again.";
  }

  const applyFilterAndSort = (list: TMDBTVShow[]) => {
    let out = list;

    if (genre) {
      const g = Number(genre);
      if (!Number.isNaN(g)) {
        out = out.filter((s) => (s.genre_ids ?? []).includes(g));
      }
    }

    return sortShows(out, sort);
  };

  if (shows.length) shows = applyFilterAndSort(shows);
  if (popular.length) popular = applyFilterAndSort(popular);
  if (trending.length) trending = applyFilterAndSort(trending);

  const modeLabel =
    q && q.trim()
      ? "Search"
      : mode === "top"
      ? "Top Rated"
      : "Trending & Popular";

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* HERO */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-purple-600/20 via-pink-500/10 to-indigo-600/20 p-6 md:p-8">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              TV Shows
            </h1>
            <p className="text-sm md:text-base text-gray-300 mt-2">
              {pageTitle}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Mode: <span className="text-gray-200">{modeLabel}</span>
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Link
              href={buildTVHref({ mode: undefined, genre, sort, q })}
              className={`px-3 py-2 rounded-md text-sm border transition ${
                mode !== "top" && !(q && q.trim())
                  ? "bg-white text-black border-white"
                  : "bg-zinc-950/60 border-white/10 hover:border-white/20 hover:bg-zinc-950/80"
              }`}
            >
              Trending/Popular
            </Link>

            <Link
              href={buildTVHref({ mode: "top", genre, sort, q })}
              className={`px-3 py-2 rounded-md text-sm border transition ${
                mode === "top"
                  ? "bg-white text-black border-white"
                  : "bg-zinc-950/60 border-white/10 hover:border-white/20 hover:bg-zinc-950/80"
              }`}
            >
              Top Rated
            </Link>
          </div>
        </div>
      </div>

      {/* SEARCH + SORT */}
      <div className="mt-8 flex gap-3 flex-wrap items-center">
        <form action="/tv" className="flex gap-2 flex-1 min-w-[260px]">
          <input
            name="q"
            placeholder="Search TV shows..."
            defaultValue={q || ""}
            className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-2
            text-sm placeholder:text-gray-500
            focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/40"
          />
          {genre ? <input type="hidden" name="genre" value={genre} /> : null}
          {mode ? <input type="hidden" name="mode" value={mode} /> : null}
          {sort && sort !== "default" ? (
            <input type="hidden" name="sort" value={sort} />
          ) : null}

          <button
            className="bg-white text-black px-4 py-2 rounded-md text-sm font-medium
            hover:bg-gray-200 active:scale-[0.98] transition"
          >
            Search
          </button>
        </form>

        <form action="/tv" className="flex items-center gap-2">
          {q ? <input type="hidden" name="q" value={q} /> : null}
          {genre ? <input type="hidden" name="genre" value={genre} /> : null}
          {mode ? <input type="hidden" name="mode" value={mode} /> : null}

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

      {/* GENRE CHIPS */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href={buildTVHref({ mode, sort, q })}
          className={`px-3 py-1 rounded-full text-xs border transition ${
            activeGenreId === null
              ? "bg-white text-black border-white"
              : "bg-zinc-900 border-zinc-800 hover:border-zinc-600 text-gray-200"
          }`}
        >
          All
        </Link>

        {genres.map((g) => (
          <Link
            key={g.id}
            href={buildTVHref({
              genre: String(g.id),
              mode,
              sort,
              q,
            })}
            className={`px-3 py-1 rounded-full text-xs border transition ${
              activeGenreId === g.id
                ? "bg-white text-black border-white"
                : "bg-zinc-900 border-zinc-800 hover:border-zinc-600 text-gray-200"
            }`}
          >
            {g.name}
          </Link>
        ))}
      </div>

      {errorMsg ? <p className="text-red-400 mt-6">{errorMsg}</p> : null}

      {/* RESULTS (Search / Top) */}
      {!errorMsg && (q || mode === "top") ? (
        <section className="mt-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {shows.map((show) => {
              const showGenres =
                show.genre_ids
                  ?.map((id) => genreMap.get(id))
                  .filter(Boolean)
                  .slice(0, 2) ?? [];

              return (
                <Link key={show.id} href={`/tv/${show.id}`} className="cine-card">
                  {show.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${show.poster_path}`}
                      alt={show.name}
                      className="cine-poster"
                    />
                  ) : (
                    <div className="h-64 flex items-center justify-center text-gray-500">
                      No Poster
                    </div>
                  )}

                  <div className="p-3">
                    <p className="font-medium line-clamp-1">{show.name}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {showGenres.join(" • ") || "—"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      ⭐ {show.vote_average?.toFixed(1) ?? "N/A"} •{" "}
                      {show.first_air_date || "N/A"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {!shows.length ? (
            <p className="text-gray-400 mt-8">No shows found.</p>
          ) : null}
        </section>
      ) : !errorMsg ? (
        <>
          {/* TRENDING */}
          <section className="mt-8 mb-10">
            <div className="flex items-end justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-semibold">Trending This Week</h2>
                <p className="text-sm text-gray-400 mt-1">
                  Fresh picks people are watching right now.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {trending.map((show) => {
                const showGenres =
                  show.genre_ids
                    ?.map((id) => genreMap.get(id))
                    .filter(Boolean)
                    .slice(0, 2) ?? [];

                return (
                  <Link
                    key={show.id}
                    href={`/tv/${show.id}`}
                    className="cine-card"
                  >
                    {show.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${show.poster_path}`}
                        alt={show.name}
                        className="cine-poster"
                      />
                    ) : (
                      <div className="h-64 flex items-center justify-center text-gray-500">
                        No Poster
                      </div>
                    )}

                    <div className="p-3">
                      <p className="font-medium line-clamp-1">{show.name}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {showGenres.join(" • ") || "—"}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        ⭐ {show.vote_average?.toFixed(1) ?? "N/A"} •{" "}
                        {show.first_air_date || "N/A"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* POPULAR */}
          <section>
            <div className="flex items-end justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-semibold">Popular</h2>
                <p className="text-sm text-gray-400 mt-1">
                  All-time crowd favorites and mainstream picks.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {popular.map((show) => {
                const showGenres =
                  show.genre_ids
                    ?.map((id) => genreMap.get(id))
                    .filter(Boolean)
                    .slice(0, 2) ?? [];

                return (
                  <Link
                    key={show.id}
                    href={`/tv/${show.id}`}
                    className="cine-card"
                  >
                    {show.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${show.poster_path}`}
                        alt={show.name}
                        className="cine-poster"
                      />
                    ) : (
                      <div className="h-64 flex items-center justify-center text-gray-500">
                        No Poster
                      </div>
                    )}

                    <div className="p-3">
                      <p className="font-medium line-clamp-1">{show.name}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {showGenres.join(" • ") || "—"}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        ⭐ {show.vote_average?.toFixed(1) ?? "N/A"} •{" "}
                        {show.first_air_date || "N/A"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </main>
  );
}
