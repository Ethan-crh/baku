"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import EmptyState, { SignInPrompt } from "@/components/EmptyState";
import { AlertIcon, CheckIcon, ListIcon, StarIcon } from "@/components/Icons";
import { Poster, mediaHref } from "@/components/PosterCard";
import ProgressBar from "@/components/ProgressBar";
import SegmentedControl from "@/components/SegmentedControl";
import Skeleton from "@/components/Skeleton";
import SortMenu from "@/components/SortMenu";
import {
  KIND_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
  type MediaKind,
  type Status,
} from "@/lib/types";
import { useLibrary, type LibraryEntry } from "@/lib/useLibrary";

const GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3";
const EASE = [0.16, 1, 0.3, 1] as const;

const KIND_FILTERS: { value: MediaKind; label: string; none: string }[] = [
  { value: "movie", label: "Films", none: "Aucun film" },
  { value: "tv", label: "Séries", none: "Aucune série" },
  { value: "anime", label: "Animes", none: "Aucun anime" },
];

type SortKey = "title" | "added" | "mine" | "tmdb" | "year";

const SORT_STORAGE = "library-sort";
const SORT_LABELS: Record<SortKey, string> = {
  title: "Titre (A → Z)",
  added: "Derniers ajoutés",
  mine: "Ma note",
  tmdb: "Note TMDB",
  year: "Année de sortie",
};

function byTitle(a: LibraryEntry, b: LibraryEntry) {
  return (a.summary?.title || "").localeCompare(b.summary?.title || "", "fr");
}

/**
 * Tri décroissant sur une valeur (la plus grande d'abord) ; les titres sans
 * valeur passent à la fin, et l'ordre alphabétique départage les égalités.
 */
function descending(value: (entry: LibraryEntry) => number | string | null | undefined) {
  return (a: LibraryEntry, b: LibraryEntry) => {
    const va = value(a) || null;
    const vb = value(b) || null;
    if (va === vb) return byTitle(a, b);
    if (va === null) return 1;
    if (vb === null) return -1;
    return va > vb ? -1 : 1;
  };
}

const COMPARE: Record<SortKey, (a: LibraryEntry, b: LibraryEntry) => number> = {
  title: byTitle,
  added: descending((e) => e.created_at),
  mine: descending((e) => e.rating),
  tmdb: descending((e) => e.summary?.vote_average),
  year: descending((e) => e.summary?.release_date),
};

function storedSort(): SortKey {
  if (typeof window === "undefined") return "title";
  const saved = window.localStorage.getItem(SORT_STORAGE);
  return saved && saved in SORT_LABELS ? (saved as SortKey) : "title";
}

/** Type d'un titre, même si son résumé TMDB n'a pas pu être chargé. */
function kindOf(entry: LibraryEntry): MediaKind {
  return entry.summary?.kind ?? (entry.media_type === "movie" ? "movie" : "tv");
}

export default function LibraryView() {
  const library = useLibrary();
  const [picked, setPicked] = useState<Status | null>(null);
  const [kind, setKind] = useState<MediaKind | null>(null);
  // Le tri choisi est retenu d'une visite à l'autre.
  const [sortKey, setSortKey] = useState<SortKey>(storedSort);

  function changeSort(next: SortKey) {
    setSortKey(next);
    window.localStorage.setItem(SORT_STORAGE, next);
  }

  if (library.phase === "loading") {
    return (
      <>
        <Skeleton className="mb-8 h-10 w-full max-w-[460px] !rounded-full" />
        <div className={GRID}>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[140px] w-full !rounded-[18px]" />
          ))}
        </div>
      </>
    );
  }

  if (library.phase === "signed-out") {
    return <SignInPrompt>Tes listes t&apos;attendent juste derrière.</SignInPrompt>;
  }

  if (library.phase === "error") {
    return (
      <EmptyState icon={<AlertIcon size={26} />} title="Chargement impossible">
        Tes listes n&apos;ont pas pu être chargées. Recharge la page dans un
        instant.
      </EmptyState>
    );
  }

  const { entries } = library;

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<ListIcon size={26} />}
        title="Ta liste est vide"
        action={{ href: "/recherche", label: "Explorer les titres" }}
      >
        Ajoute ton premier film, ta première série ou ton premier anime pour
        commencer ton suivi.
      </EmptyState>
    );
  }

  const kindCounts = new Map<MediaKind, number>();
  for (const entry of entries) {
    const k = kindOf(entry);
    kindCounts.set(k, (kindCounts.get(k) || 0) + 1);
  }
  // Le filtre n'a d'intérêt que si la liste mélange plusieurs types.
  const kindFilters = KIND_FILTERS.filter((f) => kindCounts.has(f.value));
  const filtered = kind ? entries.filter((entry) => kindOf(entry) === kind) : entries;

  const byStatus = new Map<Status, LibraryEntry[]>();
  for (const status of STATUS_ORDER) byStatus.set(status, []);
  for (const entry of filtered) byStatus.get(entry.status)?.push(entry);

  // Onglet par défaut : le premier statut non vide.
  const active =
    picked ?? STATUS_ORDER.find((s) => byStatus.get(s)!.length > 0) ?? "en_cours";
  // « Derniers ajoutés » et « Ma note » n'apparaissent que si l'info existe.
  const sortKeys = (Object.keys(SORT_LABELS) as SortKey[]).filter(
    (key) =>
      (key !== "added" || entries.some((e) => e.created_at)) &&
      (key !== "mine" || entries.some((e) => e.rating)),
  );
  const sort = sortKeys.includes(sortKey) ? sortKey : "title";
  const visible = [...byStatus.get(active)!].sort(COMPARE[sort]);

  return (
    <>
      <div className="mb-8">
        <SegmentedControl
          label="Statut"
          semantics="tab"
          fill
          value={active}
          onChange={setPicked}
          options={STATUS_ORDER.map((status) => ({
            value: status,
            // Sur mobile, le nombre passe sous le libellé pour que les
            // quatre statuts tiennent dans la largeur de l'écran.
            label: (
              <span className="flex flex-col items-center leading-tight sm:flex-row sm:gap-1.5">
                {STATUS_LABELS[status]}
                <span className="text-[12px] tabular-nums opacity-50 sm:text-[13px]">
                  {byStatus.get(status)!.length}
                </span>
              </span>
            ),
          }))}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {kindFilters.length > 1 ? (
            <div role="group" aria-label="Type" className="flex flex-wrap gap-2">
              {[{ value: null, label: "Tout" }, ...kindFilters].map((filter) => {
                const count = filter.value ? kindCounts.get(filter.value)! : entries.length;
                return (
                  <button
                    key={filter.label}
                    type="button"
                    aria-pressed={kind === filter.value}
                    onClick={() => setKind(filter.value)}
                    className="chip"
                  >
                    {filter.label}
                    <span className="text-[12px] tabular-nums opacity-50">{count}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span />
          )}
          <SortMenu
            value={sort}
            onChange={changeSort}
            options={sortKeys.map((key) => ({ value: key, label: SORT_LABELS[key] }))}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${active}-${kind ?? "all"}-${sort}`}
          role="tabpanel"
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
        >
          {visible.length === 0 ? (
            <p className="py-12 text-center text-[15px] text-muted">
              {kind
                ? `${KIND_FILTERS.find((f) => f.value === kind)!.none} dans « ${STATUS_LABELS[active]} ».`
                : `Aucun titre dans « ${STATUS_LABELS[active]} » pour l'instant.`}
            </p>
          ) : (
            <div className={GRID}>
              {visible.map((entry) => (
                <motion.div
                  key={`${entry.media_type}-${entry.tmdb_id}`}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                  }}
                >
                  <LibraryCard entry={entry} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function LibraryCard({ entry }: { entry: LibraryEntry }) {
  const { summary } = entry;
  const title = summary?.title ?? "Titre indisponible";
  const total = summary?.number_of_episodes ?? 0;
  const percent = total > 0 ? (entry.watched / total) * 100 : 0;
  const remaining = total - entry.watched;

  return (
    <Link
      href={mediaHref({ media_type: entry.media_type, id: entry.tmdb_id })}
      className="card card-interactive group flex h-full gap-4 p-3.5"
    >
      <Poster
        path={summary?.poster_path ?? null}
        alt={title}
        sizes="76px"
        className="w-[76px] shrink-0 self-start !rounded-[10px] shadow-[0_2px_8px_rgb(0_0_0/0.12)]"
      />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <p className="flex items-center gap-1 text-[12px] font-semibold text-muted">
          {summary ? KIND_LABELS[summary.kind] : "—"}
          {summary?.release_date && <span>· {summary.release_date.slice(0, 4)}</span>}
          {entry.rating && (
            <span
              className="ml-auto flex items-center gap-0.5 tabular-nums text-ink-soft"
              aria-label={`Ma note : ${entry.rating} sur 5`}
            >
              <StarIcon size={11} className="text-star" />
              {entry.rating}
            </span>
          )}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.015em]">
          {title}
        </p>

        {entry.media_type === "tv" && summary && total > 0 && (
          <div className="mt-auto pt-3">
            <ProgressBar percent={percent} label={`Progression de ${title}`} />
            <p className="mt-2 flex justify-between text-[12px] tabular-nums text-muted">
              <span>
                {entry.watched} sur {total} ép.
              </span>
              {remaining <= 0 ? (
                <span className="flex items-center gap-1 font-medium text-success-text">
                  <CheckIcon size={11} />À jour
                </span>
              ) : (
                <span>
                  {remaining} restant{remaining > 1 ? "s" : ""}
                </span>
              )}
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}
