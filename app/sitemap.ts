import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "http://localhost:3000"; // ✅ change to your Vercel URL after deploy

  return [
    { url: `${baseUrl}/`, lastModified: new Date() },
    { url: `${baseUrl}/movies`, lastModified: new Date() },
    { url: `${baseUrl}/movies/top-rated`, lastModified: new Date() },
    { url: `${baseUrl}/movies/after-2020`, lastModified: new Date() },
    { url: `${baseUrl}/movies/highest-rated`, lastModified: new Date() },
    { url: `${baseUrl}/tv`, lastModified: new Date() },
    { url: `${baseUrl}/tv/top-rated`, lastModified: new Date() },
  ];
}
