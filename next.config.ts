import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Seules origines externes contactées par le navigateur : Supabase (comptes
// et base), TMDB (CDN des affiches, logo du pied de page) et le lecteur
// YouTube des bandes-annonces.
const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
  : "";

// 'unsafe-inline' : Next injecte des scripts en ligne pour l'hydratation, et
// motion anime via des styles en ligne. 'unsafe-eval' : mode dev uniquement.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://image.tmdb.org https://www.themoviedb.org",
  "font-src 'self'",
  `connect-src 'self' ${supabaseOrigin}`.trim(),
  "frame-src https://www.youtube-nocookie.com",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Empêche d'afficher le site dans une iframe (clickjacking), pour les
  // navigateurs qui ignorent frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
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
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
