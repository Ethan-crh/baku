"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import PosterCard from "@/components/PosterCard";
import Rail from "@/components/Rail";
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
          status === "en_cours" ? [...MOVIE_STATUSES, "en_cours" as const] : MOVIE_STATUSES;

        return (
          <div key={part.id} className="w-[132px] shrink-0 snap-start sm:w-[160px]">
            <PosterCard item={part} sizes="160px" subtitle={part.year ?? "Prochainement"} />
            {current ? (
              <p className="mt-2 inline-flex rounded-full bg-ink px-2.5 py-1 text-[12px] font-medium text-white">
                Ce film
              </p>
            ) : (
              user && (
                <label className="mt-2 block">
                  <span className="sr-only">Statut de {part.title}</span>
                  <select
                    value={status ?? ""}
                    disabled={saving === part.id}
                    onChange={(e) => change(part.id, (e.target.value || null) as Status | null)}
                    className={`w-full cursor-pointer appearance-none rounded-full px-3 py-1.5 text-center text-[12px] font-medium transition-colors disabled:opacity-50 ${
                      status
                        ? "bg-ink text-white"
                        : "bg-fill text-ink hover:bg-fill-strong"
                    }`}
                  >
                    <option value="">{status ? "Retirer de ma liste" : "+ Ajouter"}</option>
                    {choices.map((s) => (
                      <option key={s} value={s}>
                        {MOVIE_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </label>
              )
            )}
          </div>
        );
      })}
    </Rail>
  );
}
