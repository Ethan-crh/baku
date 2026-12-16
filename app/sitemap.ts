import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getTopItems, type TopCategory } from "@/lib/tmdb";

const PUBLIC_PAGES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/recherche", priority: 0.8 },
  { path: "/calendrier", priority: 0.6 },
  { path: "/signup", priority: 0.4 },
  { path: "/login", priority: 0.3 },
  { path: "/conditions", priority: 0.1 },
  { path: "/confidentialite", priority: 0.1 },
  { path: "/mentions-legales", priority: 0.1 },
];

const TOP_CATEGORIES: TopCategory[] = ["films", "series", "animes"];
const TITLES_PER_CATEGORY = 100;

/**
 * Pages publiques, plus les fiches des titres les plus populaires : ce sont
 * celles que l'on cherche le plus sur un moteur de recherche. Si TMDB ne
 * répond pas, le plan du site garde au moins les pages publiques.
 * Régénéré au rythme du cache TMDB (une heure).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = PUBLIC_PAGES.map(({ path, priority }) => ({
    url: SITE_URL + path,
    priority,
  }));

  const settled = await Promise.allSettled(
    TOP_CATEGORIES.map((category) => getTopItems(category, TITLES_PER_CATEGORY)),
  );

  const seen = new Set<string>();
  const titles: MetadataRoute.Sitemap = [];
  for (const result of settled) {
    if (result.status !== "fulfilled") continue;
    for (const item of result.value) {
      const path = item.media_type === "tv" ? `/serie/${item.id}` : `/film/${item.id}`;
      if (seen.has(path)) continue;
      seen.add(path);
      titles.push({ url: SITE_URL + path, changeFrequency: "weekly", priority: 0.5 });
    }
  }

  return [...pages, ...titles];
}
