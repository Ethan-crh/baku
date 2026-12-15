import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Le projet Supabase est le seul serveur externe que le navigateur appelle
// (connexion et données). Sans la variable, on autorise tous les projets.
const supabaseOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
  } catch {
    return "https://*.supabase.co";
  }
})();

/**
 * Politique de sécurité du contenu. Pas de nonce : il imposerait un rendu
 * dynamique de chaque page et supprimerait le cache d'une heure des fiches.
 * 'unsafe-inline' reste donc nécessaire pour les scripts et styles intégrés
 * par Next et Motion ; tout le reste est limité aux seules origines utilisées.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Affiches (CDN TMDB) et logo TMDB du pied de page.
  "img-src 'self' data: blob: https://image.tmdb.org https://www.themoviedb.org",
  "font-src 'self'",
  `connect-src 'self' ${supabaseOrigin}`,
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Empêche d'afficher le site dans un cadre (vieux navigateurs).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  images: {
    // Les images viennent directement du CDN de TMDB, à la bonne taille :
    // l'optimiseur intégré de Next (/_next/image) n'est pas utilisé.
    loader: "custom",
    loaderFile: "./lib/tmdb-image-loader.ts",
  },
  allowedDevOrigins: ["192.168.0.53"],
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
