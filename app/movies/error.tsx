"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function MoviesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Movies route error:", error);
  }, [error]);

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="text-gray-400 mt-2">
        We couldn’t load the Movies page right now.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={() => reset()}
          className="px-4 py-2 rounded-md bg-white text-black font-medium hover:opacity-90"
        >
          Try again
        </button>

        <Link
          href="/"
          className="px-4 py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition"
        >
          Go Home
        </Link>

        <Link
          href="/movies"
          className="px-4 py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition"
        >
          Reload Movies
        </Link>
      </div>

      <div className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <p className="text-sm text-gray-400">
          If this keeps happening, check your TMDB API key in{" "}
          <code className="text-gray-200">.env.local</code> and restart the dev
          server.
        </p>
      </div>
    </main>
  );
}
