"use client";

import { useEffect, useState } from "react";
import { forgetYouTubeConsent, youtubeConsentDate } from "@/lib/youtube-consent";

/**
 * Dans la politique de confidentialité : montre si l'accord YouTube est
 * retenu dans ce navigateur et permet de le retirer.
 */
export default function YouTubeConsentReset() {
  // undefined tant que le navigateur n'a pas été lu (rendu serveur identique).
  const [consent, setConsent] = useState<Date | null | undefined>(undefined);

  useEffect(() => {
    // Lecture du stockage local, possible seulement dans le navigateur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(youtubeConsentDate());
  }, []);

  if (consent === undefined) return null;

  if (!consent) {
    return (
      <p className="text-[14px] text-muted">
        Aucun accord n&apos;est retenu dans ce navigateur : l&apos;avertissement
        s&apos;affichera avant chaque bande-annonce.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
      <p className="text-[14px] text-muted">
        Accord retenu dans ce navigateur depuis le{" "}
        {consent.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.
      </p>
      <button
        type="button"
        onClick={() => {
          forgetYouTubeConsent();
          setConsent(null);
        }}
        className="btn btn-sm"
      >
        Retirer mon accord
      </button>
    </div>
  );
}
