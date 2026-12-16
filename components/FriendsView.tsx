"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import EmptyState, { SignInPrompt } from "@/components/EmptyState";
import { AlertIcon, SearchIcon } from "@/components/Icons";
import Skeleton from "@/components/Skeleton";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/useConfirm";
import {
  acceptFriendRequest,
  fetchFriendLinks,
  fetchMyProfile,
  removeFriendship,
  saveUsername,
  searchProfiles,
  sendFriendRequest,
  type FriendLink,
  type Profile,
} from "@/lib/social";

type Phase =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; profile: Profile | null; links: FriendLink[] };

/** Gestion des amis : pseudo, recherche, demandes et liste d'amis. */
export default function FriendsView() {
  const { supabase, user, loading } = useAuth();
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });

  const load = useCallback(async (): Promise<Phase> => {
    if (!user) return { kind: "loading" };
    try {
      const [profile, links] = await Promise.all([
        fetchMyProfile(supabase, user.id),
        fetchFriendLinks(supabase, user.id),
      ]);
      return { kind: "ready", profile, links };
    } catch (error) {
      console.error(error);
      return { kind: "error" };
    }
  }, [supabase, user]);

  const reload = useCallback(() => {
    load().then(setPhase);
  }, [load]);

  useEffect(() => {
    let active = true;
    load().then((next) => active && setPhase(next));
    return () => {
      active = false;
    };
  }, [load]);

  if (loading || (user && phase.kind === "loading")) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-full max-w-md !rounded-full" />
        <Skeleton className="h-40 w-full !rounded-[18px]" />
      </div>
    );
  }

  if (!user) {
    return <SignInPrompt>Retrouve tes amis et ce qu&apos;ils regardent.</SignInPrompt>;
  }

  if (phase.kind === "error") {
    return (
      <EmptyState icon={<AlertIcon size={26} />} title="Chargement impossible">
        Tes amis n&apos;ont pas pu être chargés. Recharge la page dans un
        instant.
      </EmptyState>
    );
  }

  if (phase.kind !== "ready") return null;

  if (!phase.profile) {
    return (
      <div className="card max-w-lg p-6 sm:p-8">
        <h2 className="section-title text-[22px]">Choisis ton pseudo</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          C&apos;est sous ce nom que tes amis te trouveront. Ton adresse e-mail
          reste privée.
        </p>
        <UsernameForm onSaved={reload} />
      </div>
    );
  }

  const friends = phase.links.filter((l) => l.state === "accepted");
  const incoming = phase.links.filter((l) => l.state === "incoming");
  const outgoing = phase.links.filter((l) => l.state === "outgoing");

  return (
    <div className="flex flex-col gap-12">
      <ProfileCard profile={phase.profile} onSaved={reload} />
      <FriendSearch links={phase.links} onChange={reload} />

      {incoming.length > 0 && (
        <Group title="Demandes reçues" count={incoming.length}>
          {incoming.map((link) => (
            <LinkRow key={link.other.id} link={link} onChange={reload} />
          ))}
        </Group>
      )}

      <Group title="Mes amis" count={friends.length}>
        {friends.length === 0 ? (
          <p className="p-5 text-[15px] text-muted">
            Pas encore d&apos;amis. Cherche leur pseudo ci-dessus pour leur
            envoyer une demande.
          </p>
        ) : (
          friends.map((link) => <LinkRow key={link.other.id} link={link} onChange={reload} />)
        )}
      </Group>

      {outgoing.length > 0 && (
        <Group title="Demandes envoyées" count={outgoing.length}>
          {outgoing.map((link) => (
            <LinkRow key={link.other.id} link={link} onChange={reload} />
          ))}
        </Group>
      )}
    </div>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#a1a1a6] to-[#6e6e73] font-semibold text-white"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function Group({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="section-title mb-4 text-[22px] sm:text-[26px]">
        {title} <span className="tabular-nums text-faint">{count}</span>
      </h2>
      <ul className="card overflow-hidden">{children}</ul>
    </section>
  );
}

function UsernameForm({
  initial = "",
  onSaved,
  onCancel,
}: {
  initial?: string;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const { supabase, user } = useAuth();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const message = await saveUsername(supabase, user.id, value.trim());
    setSaving(false);
    if (message) setError(message);
    else onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5">
      <label htmlFor="username" className="sr-only">
        Pseudo
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="username"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          maxLength={20}
          autoComplete="nickname"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="ex. lea_93"
          className="field"
          aria-invalid={Boolean(error)}
          aria-describedby="username-help"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving || value.trim().length === 0}
            className="btn btn-primary flex-1 sm:flex-none"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} className="btn">
              Annuler
            </button>
          )}
        </div>
      </div>
      <p
        id="username-help"
        role={error ? "alert" : undefined}
        className={`mt-2 text-[13px] ${error ? "text-danger" : "text-muted"}`}
      >
        {error ?? (
          <>
            De 3 à 20 caractères : lettres sans accent, chiffres, « _ », « . »
            ou « - ». Visible des autres membres, il doit respecter les{" "}
            <Link href="/conditions" className="link">
              conditions d&apos;utilisation
            </Link>
            .
          </>
        )}
      </p>
    </form>
  );
}

function ProfileCard({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="card flex flex-col gap-1 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <Avatar name={profile.username} size={48} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted">Ton pseudo</p>
          <p className="truncate text-[19px] font-semibold">{profile.username}</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="btn btn-sm">
            Modifier
          </button>
        )}
      </div>
      {editing && (
        <UsernameForm
          initial={profile.username}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved();
          }}
        />
      )}
    </div>
  );
}

function FriendSearch({ links, onChange }: { links: FriendLink[]; onChange: () => void }) {
  const { supabase, user } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; profiles: Profile[] } | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const q = query.trim();
  // Résultats affichés seulement s'ils correspondent à la saisie actuelle.
  const results = q.length >= 2 && found?.query === q ? found.profiles : null;

  // Recherche au fil de la frappe, avec un court délai.
  useEffect(() => {
    if (!user || q.length < 2) return;
    let active = true;
    const timer = setTimeout(() => {
      searchProfiles(supabase, user.id, q)
        .then((profiles) => active && setFound({ query: q, profiles }))
        .catch(() => active && setFound({ query: q, profiles: [] }));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q, supabase, user]);

  async function add(profile: Profile) {
    if (!user) return;
    setPending(profile.id);
    try {
      const link = links.find((l) => l.other.id === profile.id);
      if (link?.state === "incoming") {
        await acceptFriendRequest(supabase, user.id, profile.id);
        toast.success(`${profile.username} est maintenant ton ami`);
      } else {
        await sendFriendRequest(supabase, user.id, profile.id);
        toast.success(`Demande envoyée à ${profile.username}`);
      }
      onChange();
    } catch {
      toast.error("Impossible d'envoyer la demande. Réessaie.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section>
      <h2 className="section-title mb-4 text-[22px] sm:text-[26px]">Ajouter un ami</h2>
      <div className="relative max-w-lg">
        <SearchIcon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint"
        />
        <label htmlFor="friend-search" className="sr-only">
          Pseudo de ton ami
        </label>
        <input
          id="friend-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pseudo de ton ami"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="field field-search"
        />
      </div>

      {results !== null && (
        <ul className="card mt-3 max-w-lg overflow-hidden">
          {results.length === 0 ? (
            <li className="p-5 text-[15px] text-muted">Aucun pseudo ne commence par « {q} ».</li>
          ) : (
            results.map((profile) => {
              const state = links.find((l) => l.other.id === profile.id)?.state;
              return (
                <li
                  key={profile.id}
                  className="flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0"
                >
                  <Avatar name={profile.username} />
                  <span className="min-w-0 flex-1 truncate font-medium">{profile.username}</span>
                  {state === "accepted" ? (
                    <span className="text-[13px] text-muted">Ami</span>
                  ) : state === "outgoing" ? (
                    <span className="text-[13px] text-muted">Demande envoyée</span>
                  ) : (
                    <button
                      onClick={() => add(profile)}
                      disabled={pending === profile.id}
                      className="btn btn-primary btn-sm"
                    >
                      {state === "incoming" ? "Accepter" : "Ajouter"}
                    </button>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </section>
  );
}

function LinkRow({ link, onChange }: { link: FriendLink; onChange: () => void }) {
  const { supabase, user } = useAuth();
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  const [busy, setBusy] = useState(false);
  const name = link.other.username;

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      onChange();
    } catch {
      toast.error("L'opération a échoué. Réessaie.");
      setBusy(false);
    }
  }

  async function remove() {
    if (!user) return;
    if (link.state === "accepted") {
      const answer = await confirm({
        title: `Retirer ${name} de tes amis ?`,
        message: "Vous ne verrez plus vos listes et vos notes respectives.",
        confirmLabel: "Retirer",
        danger: true,
      });
      if (answer !== "confirm") return;
    }
    const messages = {
      accepted: `${name} a été retiré de tes amis`,
      incoming: "Demande refusée",
      outgoing: "Demande annulée",
    };
    run(() => removeFriendship(supabase, user.id, link.other.id), messages[link.state]);
  }

  return (
    <li className="flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0">
      <Avatar name={name} />
      <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
      {link.state === "incoming" && (
        <button
          onClick={() =>
            user &&
            run(
              () => acceptFriendRequest(supabase, user.id, link.other.id),
              `${name} est maintenant ton ami`,
            )
          }
          disabled={busy}
          className="btn btn-primary btn-sm"
        >
          Accepter
        </button>
      )}
      <button onClick={remove} disabled={busy} className="btn btn-sm">
        {link.state === "accepted" ? "Retirer" : link.state === "incoming" ? "Refuser" : "Annuler"}
      </button>
      {dialog}
    </li>
  );
}
