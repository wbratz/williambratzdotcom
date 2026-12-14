import type { APIRoute } from "astro";
import { getPosts, toDateString } from "../lib/posts";

const SITE_URL = "https://www.williambratz.com";
const staticPages = [
  "",
  "/ask",
  "/production-agents",
  "/about",
  "/ai-engineering",
  "/blog",
  "/projects",
  "/projects/vault",
  "/resume",
];
// Update these when static page copy changes so the search crawler revisits it.
const staticPageUpdates: Record<string, string> = {
  "": "2026-12-13T09:40:00Z",
  "/about": "2026-12-13T13:30:00Z",
  "/ask": "2026-12-13T13:30:00Z",
  "/ai-engineering": "2026-12-13T13:30:00Z",
  "/projects": "2026-12-13T09:40:00Z",
  "/projects/vault": "2026-12-14T16:35:00Z",
  "/resume": "2026-12-13T17:35:00Z",
};

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const newestDate = toDateString(posts[0].data.date);
  const pages = [
    ...staticPages.map((url) => ({
      url,
      date: staticPageUpdates[url] ?? newestDate,
    })),
    ...posts.map((post) => ({
      url: `/blog/${post.data.slug}`,
      date: toDateString(post.data.updated ?? post.data.date),
    })),
  ];

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    ({ url, date }) => `  <url>
    <loc>${SITE_URL}${url}</loc>
    <lastmod>${date}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
