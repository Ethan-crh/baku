"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Avatar } from "@/components/FriendsView";
import { StarIcon } from "@/components/Icons";
import { fetchFriendsActivity, type FriendActivity } from "@/lib/social";
import { STATUS_LABELS, type MediaType, type Status } from "@/lib/types";

const MOVIE_LABELS: Record<Status, string> = { ...STATUS_LABELS, termine: "Vu" };

/**
 * « Chez tes amis » : ce que chaque ami pense du titre (statut et note).
 * N'apparaît que si au moins un ami l'a dans ses listes ou l'a noté.
 */
export default function FriendsActivity({
  tmdbId,
  mediaType,
}: {
  tmdbId: number;
  mediaType: MediaType;
}) {
  const { supabase, user } = useAuth();
  const [activity, setActivity] = useState<FriendActivity[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchFriendsActivity(supabase, user.id, tmdbId, mediaType)
      .then((list) => active && setActivity(list))
      // Tables « amis et notes » pas encore créées : on n'affiche rien.
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [supabase, user, tmdbId, mediaType]);

  if (!user || activity.length === 0) return null;

  const labels = mediaType === "movie" ? MOVIE_LABELS : STATUS_LABELS;
  const rated = activity.filter((a) => a.rating !== null);
  const average =
    rated.length > 0 ? rated.reduce((sum, a) => sum + a.rating!, 0) / rated.length : null;

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Entre amis</p>
          <h2 className="section-title text-[22px] sm:text-[28px]">Chez tes amis</h2>
        </div>
        <Link href="/amis" className="link text-[14px]">
          Gérer mes amis
        </Link>
      </div>

      {average !== null && (
        <p className="mb-3 flex items-center gap-1.5 text-[14px] text-muted">
          <StarIcon size={14} className="text-star" />
          <span>
            <span className="font-semibold text-ink">
              {average.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}/5
            </span>{" "}
            en moyenne · {rated.length} note{rated.length > 1 ? "s" : ""}
          </span>
        </p>
      )}

      <ul className="card overflow-hidden">
        {activity.map(({ friend, status, rating }) => (
          <li
            key={friend.id}
            className="flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0"
          >
            <Avatar name={friend.username} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{friend.username}</p>
              {status && <p className="text-[13px] text-muted">{labels[status]}</p>}
            </div>
            {rating !== null && (
              <span
                className="flex shrink-0 items-center gap-0.5"
                aria-label={`${rating} étoile${rating > 1 ? "s" : ""} sur 5`}
              >
                {[1, 2, 3, 4, 5].map((v) => (
                  <StarIcon
                    key={v}
                    size={15}
                    className={v <= rating ? "text-star" : "text-fill-strong"}
                  />
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
