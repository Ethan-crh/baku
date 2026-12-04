"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, CloseIcon } from "@/components/Icons";
import type { Status } from "@/lib/types";

const MENU_WIDTH = 200;
const STATUS_DOTS: Record<Status, string> = {
  a_voir: "bg-accent",
  en_cours: "bg-warning",
  termine: "bg-success",
  abandonne: "bg-faint",
};

/**
 * Bouton compact + menu flottant pour choisir un statut. Le menu est rendu
 * hors de la bande défilante (portail) pour ne pas y être rogné.
 */
export default function StatusMenu({
  label,
  value,
  choices,
  labels,
  disabled = false,
  onChange,
}: {
  /** Nom du titre, pour les lecteurs d'écran. */
  label: string;
  value: Status | null;
  choices: Status[];
  labels: Record<Status, string>;
  disabled?: boolean;
  onChange: (status: Status | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; above: boolean } | null>(
    null,
  );
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Place le menu sous le bouton, ou au-dessus s'il manque de place.
  function toggle() {
    if (open || !button.current) {
      setOpen(false);
      return;
    }
    const rect = button.current.getBoundingClientRect();
    const height = (choices.length + (value ? 1 : 0)) * 40 + 24;
    const above = rect.bottom + height + 8 > window.innerHeight && rect.top > height + 8;
    const left = Math.min(
      Math.max(8, rect.left + rect.width / 2 - MENU_WIDTH / 2),
      window.innerWidth - MENU_WIDTH - 8,
    );
    setPosition({ top: above ? rect.top - 6 : rect.bottom + 6, left, above });
    setOpen(true);
  }

  // Fermeture : clic ailleurs, Échap, défilement ou redimensionnement.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (!menu.current?.contains(target) && !button.current?.contains(target)) close();
    }
    function onKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        close();
        button.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    // Le choix actuel (ou le premier) prend le focus, sans faire défiler la
    // page : un défilement fermerait aussitôt le menu.
    const first =
      menu.current?.querySelector<HTMLElement>('[aria-checked="true"]') ??
      menu.current?.querySelector<HTMLElement>('[role^="menuitem"]');
    first?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  function pick(next: Status | null) {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
    onChange(next);
  }

  // Flèches haut/bas pour passer d'un choix à l'autre.
  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') || [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Statut de ${label} : ${value ? labels[value] : "pas dans ta liste"}`}
        onClick={toggle}
        className={`flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-[background-color,transform] duration-200 active:scale-[0.97] disabled:opacity-50 ${
          value ? "bg-ink text-white hover:bg-ink-soft" : "bg-fill text-ink hover:bg-fill-strong"
        }`}
      >
        {value ? (
          <>
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[value]}`} />
            {labels[value]}
          </>
        ) : (
          "+ Ajouter"
        )}
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && position && (
              <motion.div
                ref={menu}
                role="menu"
                aria-label={`Statut de ${label}`}
                onKeyDown={onMenuKeyDown}
                initial={{ opacity: 0, scale: 0.94, y: position.above ? 6 : -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.28, 0.11, 0.32, 1] }}
                style={{
                  position: "fixed",
                  left: position.left,
                  width: MENU_WIDTH,
                  ...(position.above
                    ? { bottom: window.innerHeight - position.top }
                    : { top: position.top }),
                }}
                className={`glass z-[110] rounded-2xl p-1.5 shadow-float ring-1 ring-black/5 ${
                  position.above ? "origin-bottom" : "origin-top"
                }`}
              >
                {choices.map((status) => {
                  const selected = value === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => pick(selected ? null : status)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium outline-none transition-colors hover:bg-black/5 focus-visible:bg-black/5"
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOTS[status]}`} />
                      <span className="flex-1">{labels[status]}</span>
                      {selected && <CheckIcon size={14} className="text-accent" />}
                    </button>
                  );
                })}
                {value && (
                  <>
                    <div className="mx-3 my-1 h-px bg-hairline" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => pick(null)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-danger outline-none transition-colors hover:bg-black/5 focus-visible:bg-black/5"
                    >
                      <CloseIcon size={14} />
                      Retirer de ma liste
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
