import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getContentEntryPath } from "../lib/content-routes";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL("https://hey-yx.com")).toString().replace(/\/$/, "");
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const staticPaths = [
    `${base}/`,
    `${base}/articles/`,
    `${base}/projects/`,
    `${base}/contact/`,
    `${base}/new-tab`,
  ];

  const articles = (await getCollection("articles")).filter((article) => !article.data.draft);
  const projects = (await getCollection("projects")).filter((project) => project.data.detailPage);

  const urls = [
    ...staticPaths.map((path) => ({ loc: `${origin}${path}`, lastmod: undefined as string | undefined })),
    ...articles.map((article) => ({
      loc: `${origin}${getContentEntryPath("articles", article)}`,
      lastmod: article.data.publishedDate.toISOString().slice(0, 10),
    })),
    ...projects.map((project) => ({
      loc: `${origin}${getContentEntryPath("projects", project)}`,
      lastmod: undefined as string | undefined,
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, lastmod }) =>
      `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n  </url>`
  )
  .join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
