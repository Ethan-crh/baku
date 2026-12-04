"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/useConfirm";
import { countIncomingRequests } from "@/lib/social";
import { SITE_NAME } from "@/lib/site";
import {
  CalendarIcon,
  ChartIcon,
  FriendsIcon,
  ListIcon,
  LogoutIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/Icons";

const LINKS = [
  { href: "/recherche", label: "Explorer", short: "Explorer", Icon: SearchIcon },
  { href: "/mes-listes", label: "Mes listes", short: "Listes", Icon: ListIcon },
  { href: "/calendrier", label: "Calendrier", short: "Calendrier", Icon: CalendarIcon },
  { href: "/statistiques", label: "Statistiques", short: "Stats", Icon: ChartIcon },
];

const SPRING = { type: "spring", stiffness: 500, damping: 38 } as const;

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* pt-safe : dans l'appli installée sur le téléphone, la page s'affiche
          sous l'heure et la batterie ; la barre descend d'autant. */}
      <header className="glass pt-safe sticky top-0 z-50 border-b border-hairline">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[52px] sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo-64.png"
              alt=""
              width={28}
              height={28}
              unoptimized
              className="h-7 w-7 rounded-[7px] shadow-[0_1px_3px_rgb(0_0_0/0.2)]"
            />
            <span className="text-[17px] font-semibold tracking-[-0.02em]">
              {SITE_NAME}
            </span>
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-0.5 sm:flex"
          >
            {LINKS.map(({ href, label }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                    active ? "text-ink" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-full bg-black/[0.06]"
                    />
                  )}
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </nav>

          <AccountMenu />
        </div>
      </header>

      {/* Barre d'onglets façon iOS, uniquement sur mobile */}
      <nav
        aria-label="Navigation principale"
        className="glass pb-safe fixed inset-x-0 bottom-0 z-50 border-t border-hairline sm:hidden"
      >
        <div className="flex h-[52px] items-stretch">
          {LINKS.map(({ href, short, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium tracking-normal transition-colors duration-200 ${
                  active ? "text-accent" : "text-faint"
                }`}
              >
                <motion.span
                  animate={{ scale: active ? 1.08 : 1, y: active ? -1 : 0 }}
                  transition={SPRING}
                >
                  <Icon size={23} strokeWidth={active ? 2.2 : 1.7} />
                </motion.span>
                {short}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

function AccountMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const { supabase, user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const { confirm, dialog } = useConfirm();
  const toast = useToast();
  const [requests, setRequests] = useState(0);

  // Demandes d'ami en attente, relues à chaque changement de page (on vient
  // peut-être d'en accepter une). Sans les tables « amis », on n'affiche rien.
  useEffect(() => {
    if (!user) return;
    let active = true;
    countIncomingRequests(supabase, user.id)
      .then((n) => active && setRequests(n))
      .catch(() => active && setRequests(0));
    return () => {
      active = false;
    };
  }, [supabase, user, pathname]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function handleDeleteAccount() {
    setOpen(false);
    const answer = await confirm({
      title: "Supprimer ton compte ?",
      message:
        "Ton compte, tes listes et tous tes épisodes cochés seront effacés définitivement. Cette action est irréversible.",
      confirmLabel: "Supprimer définitivement",
      danger: true,
    });
    if (answer !== "confirm") return;

    // Fonction SQL : voir supabase/delete_my_account.sql.
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      toast.error("La suppression a échoué. Réessaie plus tard.");
      return;
    }
    // Le compte n'existe plus côté serveur : on efface seulement la session
    // gardée dans ce navigateur.
    await supabase.auth.signOut({ scope: "local" });
    toast.success("Ton compte a été supprimé.");
    router.push("/");
    router.refresh();
  }

  if (loading) return <span className="h-8 w-8" />;

  if (!user) {
    return (
      <Link href="/login" className="btn btn-primary btn-sm">
        Connexion
      </Link>
    );
  }

  const initial = (user.email || "?").charAt(0).toUpperCase();

  return (
    <div ref={wrapper} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Mon compte"
        aria-expanded={open}
        className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-[#a1a1a6] to-[#6e6e73] text-[14px] font-semibold text-white shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)] transition-transform duration-200 active:scale-95"
      >
        {initial}
        {requests > 0 && (
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-paper">
            <span className="sr-only">
              {requests} demande{requests > 1 ? "s" : ""} d&apos;ami
            </span>
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.18, ease: [0.28, 0.11, 0.32, 1] }}
            className="glass absolute right-0 top-full mt-2 w-64 origin-top-right rounded-2xl p-1.5 shadow-float ring-1 ring-black/5"
          >
            <div className="flex items-center gap-3 px-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#a1a1a6] to-[#6e6e73] text-[15px] font-semibold text-white">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] text-muted">Connecté</p>
                <p className="truncate text-[14px] font-medium">{user.email}</p>
              </div>
            </div>
            <div className="mx-3 my-1 h-px bg-hairline" />
            <Link
              href="/amis"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium transition-colors hover:bg-black/5"
            >
              <FriendsIcon size={17} />
              <span className="flex-1">Mes amis</span>
              {requests > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                  {requests}
                </span>
              )}
            </Link>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-danger transition-colors hover:bg-black/5"
            >
              <LogoutIcon size={17} />
              Se déconnecter
            </button>
            <button
              onClick={handleDeleteAccount}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-muted transition-colors hover:bg-black/5"
            >
              <TrashIcon size={16} />
              Supprimer mon compte
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {dialog}
    </div>
  );
}
