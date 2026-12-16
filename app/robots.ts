import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Les moteurs de recherche peuvent parcourir les pages publiques (accueil,
 * exploration, fiches, pages légales). Les pages d'un compte n'affichent rien
 * sans connexion et les routes /api ne servent que l'interface.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/mes-listes",
        "/statistiques",
        "/amis",
        "/mot-de-passe-oublie",
        "/nouveau-mot-de-passe",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
