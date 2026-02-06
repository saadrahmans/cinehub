import "./globals.css";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "CineHub",
  description: "Discover top-rated movies and trending TV shows",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-black text-white font-sans">
        {/* ✅ Active Link Navbar */}
        <Navbar />

        <main>{children}</main>

        <footer className="border-t border-white/10 mt-20">
          <div className="max-w-6xl mx-auto px-6 py-6 text-sm text-gray-400">
            © {new Date().getFullYear()} CineHub. Built with Next.js & Tailwind.
          </div>
        </footer>
      </body>
    </html>
  );
}
