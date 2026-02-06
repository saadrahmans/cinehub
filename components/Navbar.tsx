"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const nav = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/tv", label: "TV Shows" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    router.push(`/movies?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-semibold tracking-wide">
            <span className="text-purple-400">Cine</span>
            <span className="text-white">Hub</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`px-3 py-2 rounded-full text-sm border transition ${
                isActive(n.href)
                  ? "bg-white text-black border-white"
                  : "bg-white/0 border-white/10 hover:border-white/25 hover:bg-white/5 text-gray-200"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={onSubmit} className="w-full max-w-sm hidden md:block">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search titles..."
            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm
            placeholder:text-gray-500
            focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/40"
          />
        </form>
      </div>
    </header>
  );
}
