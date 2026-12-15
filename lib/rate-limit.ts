/**
 * Limite d'appels des routes /api, par visiteur (adresse IP) ou par compte.
 *
 * Le compteur vit en mémoire : chaque instance du serveur (chaque fonction
 * Netlify « chaude ») tient le sien. Ce n'est donc pas un plafond exact, mais
 * un garde-fou qui coupe court aux rafales d'un même client, qui frappent en
 * général la même instance. Pour un plafond global, il faudrait un stockage
 * partagé (Redis, Netlify Blobs…).
 */
import { NextResponse, type NextRequest } from "next/server";

type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();
const MAX_KEYS = 10_000;

function sweep(now: number) {
  for (const [key, w] of windows) {
    if (w.resetAt <= now) windows.delete(key);
  }
  // Encore trop de clés (attaque avec beaucoup d'adresses) : on repart de zéro
  // plutôt que de laisser la mémoire grossir.
  if (windows.size >= MAX_KEYS) windows.clear();
}

/** Adresse du client. Netlify fournit la vraie adresse dans un en-tête dédié. */
export function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-nf-client-connection-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Compte un appel pour `key`. Renvoie une réponse 429 si la limite est
 * dépassée, ou null si l'appel peut passer.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs = 60_000,
): NextResponse | null {
  const now = Date.now();
  if (windows.size >= MAX_KEYS) sweep(now);

  let w = windows.get(key);
  if (!w || w.resetAt <= now) {
    w = { count: 0, resetAt: now + windowMs };
    windows.set(key, w);
  }
  w.count++;

  if (w.count <= limit) return null;

  const retryAfter = Math.max(1, Math.ceil((w.resetAt - now) / 1000));
  return NextResponse.json(
    { error: "Trop de requêtes. Réessaie dans un instant." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
