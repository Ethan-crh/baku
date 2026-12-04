"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { StarIcon } from "@/components/Icons";
import { useToast } from "@/components/Toast";
import { fetchMyRating, saveRating } from "@/lib/social";
import type { MediaType } from "@/lib/types";

const LABELS = ["", "Pas aimé", "Bof", "Pas mal", "Très bien", "Coup de cœur"];

/** Ta note de 1 à 5 étoiles. Retoucher l'étoile choisie retire la note. */
export default function StarRating({
  tmdbId,
  mediaType,
}: {
  tmdbId: number;
  mediaType: MediaType;
}) {
  const { supabase, user } = useAuth();
  const toast = useToast();
  const [rating, setRating] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchMyRating(supabase, user.id, tmdbId, mediaType)
      .then((value) => {
        if (!active) return;
        setRating(value);
        setReady(true);
      })
      // Tables « amis et notes » pas encore créées : on n'affiche rien.
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [supabase, user, tmdbId, mediaType]);

  if (!user || !ready) return null;

  async function choose(value: number) {
    if (!user || saving) return;
    const previous = rating;
    const next = previous === value ? null : value;
    setRating(next);
    setSaving(true);
    try {
      await saveRating(supabase, user.id, tmdbId, mediaType, next);
      toast.success(next ? `Noté ${next}/5 · ${LABELS[next]}` : "Note retirée");
    } catch {
      setRating(previous);
      toast.error("Impossible d'enregistrer ta note. Réessaie.");
    } finally {
      setSaving(false);
    }
  }

  const shown = hover ?? rating ?? 0;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-medium text-white/60">
        {rating ? "Ta note · touche à nouveau pour retirer" : "Ta note"}
      </p>
      <div className="flex items-center gap-3">
        <div
          role="radiogroup"
          aria-label="Ta note"
          className="flex"
          onPointerLeave={() => setHover(null)}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} étoile${value > 1 ? "s" : ""} · ${LABELS[value]}`}
              disabled={saving}
              onClick={() => choose(value)}
              // Survol à la souris seulement : sur écran tactile, il
              // resterait « collé » après le toucher.
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(value)}
              className="p-1 transition-transform duration-150 active:scale-90 disabled:cursor-wait"
            >
              <StarIcon
                size={26}
                className={`transition-colors duration-150 ${
                  value <= shown ? "text-star" : "text-white/25"
                }`}
              />
            </button>
          ))}
        </div>
        {shown > 0 && (
          <span className="text-[14px] font-medium text-white/80">{LABELS[shown]}</span>
        )}
      </div>
    </div>
  );
}
