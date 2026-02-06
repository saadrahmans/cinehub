export default function TVLoading() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="h-8 w-36 bg-zinc-800 rounded animate-pulse" />
          <div className="h-4 w-96 bg-zinc-800 rounded mt-3 animate-pulse" />
        </div>

        <div className="flex gap-2 flex-wrap">
          <div className="h-10 w-36 bg-zinc-800 rounded-md animate-pulse" />
          <div className="h-10 w-32 bg-zinc-800 rounded-md animate-pulse" />
        </div>
      </div>

      <div className="mt-6 flex gap-3 flex-wrap items-center">
        <div className="h-10 flex-1 min-w-[260px] bg-zinc-800 rounded-md animate-pulse" />
        <div className="h-10 w-56 bg-zinc-800 rounded-md animate-pulse" />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="h-7 w-20 bg-zinc-800 rounded-full animate-pulse"
          />
        ))}
      </div>

      <div className="mt-8">
        <div className="h-6 w-48 bg-zinc-800 rounded animate-pulse mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden"
            >
              <div className="w-full h-64 bg-zinc-800 animate-pulse" />
              <div className="p-3">
                <div className="h-4 w-3/4 bg-zinc-800 rounded animate-pulse" />
                <div className="h-3 w-2/3 bg-zinc-800 rounded mt-2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        <div className="h-6 w-28 bg-zinc-800 rounded animate-pulse mt-10 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden"
            >
              <div className="w-full h-64 bg-zinc-800 animate-pulse" />
              <div className="p-3">
                <div className="h-4 w-3/4 bg-zinc-800 rounded animate-pulse" />
                <div className="h-3 w-2/3 bg-zinc-800 rounded mt-2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
