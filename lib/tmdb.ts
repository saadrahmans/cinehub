/* ----------------------------- TYPES ----------------------------- */

export type TMDBGenre = {
  id: number;
  name: string;
};

export type TMDBGenresResponse = {
  genres: TMDBGenre[];
};

export type TMDBResponse<T> = {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
};

/** Movie objects returned in lists (popular, trending, search, discover) */
export type TMDBMovie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average: number;
  genre_ids?: number[];
  original_language?: string;
};

/** Movie details object returned by /movie/{id} */
export type TMDBMovieDetails = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  runtime?: number | null;
  vote_average: number;
  genres?: TMDBGenre[];
  original_language?: string;
  tagline?: string;
  status?: string;
  homepage?: string;
};

/** TV objects returned in lists (popular, trending, search) */
export type TMDBTVShow = {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  vote_average: number;
  genre_ids?: number[];
  original_language?: string;
};

/** TV details object returned by /tv/{id} */
export type TMDBTVDetails = {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  vote_average: number;
  genres?: TMDBGenre[];
  original_language?: string;
  tagline?: string;
  status?: string;
  homepage?: string;
};

/** Credits */
export type TMDBCastMember = {
  id: number;
  name: string;
  character: string;
  cast_id?: number;
  profile_path?: string | null;
};

export type TMDBCredits = {
  cast: TMDBCastMember[];
};

/* ----------------------------- CORE ----------------------------- */

const API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

if (!API_KEY) {
  throw new Error("TMDB API key is missing");
}

type TMDBParams = Record<string, string | number | boolean | undefined | null>;

const isDev = process.env.NODE_ENV === "development";

async function tmdbFetch(path: string, params: TMDBParams = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("api_key", API_KEY!);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  // ✅ Timeout (10 seconds)
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  // ✅ Retry (for flaky ECONNRESET / fetch failed)
  const maxAttempts = 3;
  let lastErr: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url.toString(), {
        // ✅ Dev: avoid caching issues, Prod: ISR works
        cache: isDev ? "no-store" : undefined,
        next: isDev ? undefined : { revalidate: 3600 },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`TMDB request failed (${res.status}) for ${path}`);
      }

      return res.json();
    } catch (err) {
      lastErr = err;

      // backoff retry
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
        continue;
      }
    }
  }

  clearTimeout(timeout);
  throw lastErr instanceof Error ? lastErr : new Error("TMDB fetch failed");
}

/* ----------------------------- MOVIES ----------------------------- */

export async function fetchTrendingMovies(): Promise<TMDBResponse<TMDBMovie>> {
  return tmdbFetch("/trending/movie/week");
}

export async function fetchPopularMovies(
  page: number = 1
): Promise<TMDBResponse<TMDBMovie>> {
  return tmdbFetch("/movie/popular", { page });
}

export async function fetchTopRatedMovies(
  page: number = 1
): Promise<TMDBResponse<TMDBMovie>> {
  return tmdbFetch("/movie/top_rated", { page });
}

export async function fetchMovieDetails(id: string): Promise<TMDBMovieDetails> {
  return tmdbFetch(`/movie/${id}`);
}

export async function fetchMovieCredits(id: string): Promise<TMDBCredits> {
  return tmdbFetch(`/movie/${id}/credits`);
}

export async function searchMovies(
  query: string,
  page: number = 1
): Promise<TMDBResponse<TMDBMovie>> {
  return tmdbFetch("/search/movie", {
    query,
    page,
    include_adult: false,
  });
}

export async function fetchMovieGenres(): Promise<TMDBGenresResponse> {
  return tmdbFetch("/genre/movie/list");
}

export async function discoverMovies(params: {
  page?: number;
  with_genres?: number | string;
  primary_release_date_gte?: string;
  vote_average_gte?: number;
  sort_by?: string;
}): Promise<TMDBResponse<TMDBMovie>> {
  const { page = 1, ...rest } = params;

  return tmdbFetch("/discover/movie", {
    page,
    ...rest,
  });
}

/* ----------------------------- TV SHOWS ----------------------------- */

export async function fetchTrendingTV(): Promise<TMDBResponse<TMDBTVShow>> {
  return tmdbFetch("/trending/tv/week");
}

export async function fetchPopularTV(
  page: number = 1
): Promise<TMDBResponse<TMDBTVShow>> {
  return tmdbFetch("/tv/popular", { page });
}

export async function fetchTopRatedTV(
  page: number = 1
): Promise<TMDBResponse<TMDBTVShow>> {
  return tmdbFetch("/tv/top_rated", { page });
}

export async function searchTV(
  query: string,
  page: number = 1
): Promise<TMDBResponse<TMDBTVShow>> {
  return tmdbFetch("/search/tv", {
    query,
    page,
    include_adult: false,
  });
}

export async function fetchTVDetails(id: string): Promise<TMDBTVDetails> {
  return tmdbFetch(`/tv/${id}`);
}

export async function fetchTVCredits(id: string): Promise<TMDBCredits> {
  return tmdbFetch(`/tv/${id}/credits`);
}

export async function fetchTVGenres(): Promise<TMDBGenresResponse> {
  return tmdbFetch("/genre/tv/list");
}
