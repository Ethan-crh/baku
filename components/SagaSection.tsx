"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import PosterCard from "@/components/PosterCard";
import Rail from "@/components/Rail";
import StatusMenu from "@/components/StatusMenu";
import { useToast } from "@/components/Toast";
import { STATUS_LABELS, type Saga, type Status } from "@/lib/types";

const MOVIE_LABELS: Record<Status, string> = { ...STATUS_LABELS, termine: "Vu" };
const MOVIE_STATUSES: Status[] = ["a_voir", "termine", "abandonne"];

/**
 * Les autres films de la saga, chacun avec son propre statut modifiable sur
 * place. Le film de la page est signalé mais se règle dans l'en-tête, pour ne
 * pas avoir deux réglages du même film sur la même page.
 */
export default function SagaSection({
  saga,
  currentId,
}: {
  saga: Saga;
  currentId: number;
}) {
  const { supabase, user } = useAuth();
  const toast = useToast();
  const [statuses, setStatuses] = useState<Map<number, Status>>(new Map());
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    supabase
      .from("user_shows")
      .select("tmdb_id, status")
      .eq("user_id", user.id)
      .eq("media_type", "movie")
      .in(
        "tmdb_id",
        saga.parts.map((p) => p.id),
      )
      .then(({ data }) => {
        if (!active || !data) return;
        setStatuses(new Map(data.map((row) => [row.tmdb_id, row.status as Status])));
      });

    return () => {
      active = false;
    };
  }, [user, supabase, saga]);

  async function change(movieId: number, next: Status | null) {
    if (!user || saving !== null) return;

    const previous = statuses.get(movieId) ?? null;
    if (previous === next) return;

    const update = (status: Status | null) =>
      setStatuses((map) => {
        const copy = new Map(map);
        if (status) copy.set(movieId, status);
        else copy.delete(movieId);
        return copy;
      });

    update(next);
    setSaving(movieId);

    const { error } = next
      ? await supabase.from("user_shows").upsert(
          { user_id: user.id, tmdb_id: movieId, media_type: "movie", status: next },
          { onConflict: "user_id,tmdb_id,media_type" },
        )
      : await supabase
          .from("user_shows")
          .delete()
          .eq("user_id", user.id)
          .eq("tmdb_id", movieId)
          .eq("media_type", "movie");

    setSaving(null);

    if (error) {
      update(previous);
      toast.error("Impossible d'enregistrer. Réessaie.");
    } else {
      toast.success(next ? `Ajouté à « ${MOVIE_LABELS[next]} »` : "Retiré de tes listes");
    }
  }

  return (
    <Rail eyebrow="Saga" title={saga.name}>
      {saga.parts.map((part) => {
        const current = part.id === currentId;
        const status = statuses.get(part.id) ?? null;
        // « En cours » n'est proposé que s'il est déjà enregistré.
        const choices =
          status === "en_cours" ? (["a_voir", "en_cours", "termine", "abandonne"] as Status[]) : MOVIE_STATUSES;

        return (
          // Colonne étirée à la hauteur de la plus haute carte : le bouton,
          // poussé en bas, reste au même niveau quelle que soit la longueur
          // du titre (une ou deux lignes).
          <div key={part.id} className="flex w-[132px] shrink-0 snap-start flex-col sm:w-[160px]">
            <div className="mb-2">
              <PosterCard item={part} sizes="160px" subtitle={part.year ?? "Prochainement"} />
            </div>
            {current ? (
              <p className="mt-auto flex w-full items-center justify-center rounded-full border border-line py-[5px] text-[12px] font-medium text-muted">
                Ce film
              </p>
            ) : (
              user && (
                <div className="mt-auto">
                  <StatusMenu
                    label={part.title}
                    value={status}
                    choices={choices}
                    labels={MOVIE_LABELS}
                    disabled={saving === part.id}
                    onChange={(next) => change(part.id, next)}
                  />
                </div>
              )
            )}
          </div>
        );
      })}
    </Rail>
  );
}
