/**
 * Accord du visiteur pour charger le lecteur YouTube des bandes-annonces.
 *
 * Le lecteur peut déposer des traceurs de Google : il n'est donc chargé
 * qu'après un avertissement (components/TrailerModal.tsx). Si le visiteur
 * coche « Ne plus me demander », son accord est retenu dans ce navigateur
 * (localStorage, rien n'est envoyé au serveur) pendant 6 mois, la durée
 * recommandée par la CNIL. Il peut le retirer depuis la politique de
 * confidentialité (components/YouTubeConsentReset.tsx).
 */

const STORAGE_KEY = "baku:youtube-consent";
const VALIDITY_MS = 182 * 24 * 60 * 60 * 1000;

/** Date de l'accord encore valable, ou null. */
export function youtubeConsentDate(): Date | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = Number(window.localStorage.getItem(STORAGE_KEY));
    if (!saved || Date.now() - saved > VALIDITY_MS) return null;
    return new Date(saved);
  } catch {
    // Stockage indisponible (navigation privée stricte) : on redemande.
    return null;
  }
}

export function rememberYouTubeConsent() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Sans stockage, l'avertissement s'affichera simplement à chaque fois.
  }
}

export function forgetYouTubeConsent() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Rien à effacer.
  }
}
