"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, ChevronDownIcon } from "@/components/Icons";

const MENU_WIDTH = 220;

/** Bouton « Trier : … » et son menu de choix. */
export default function SortMenu<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  // Aligné à droite du bouton, sauf s'il déborderait de l'écran à gauche
  // (sur mobile, le bouton passe à la ligne, côté gauche).
  const [alignLeft, setAlignLeft] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    root.current
      ?.querySelector<HTMLElement>('[role=menu] [aria-checked="true"]')
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function pick(next: T) {
    setOpen(false);
    button.current?.focus();
    onChange(next);
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
    const index = items.indexOf(document.activeElement as HTMLElement);
    items[(index + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          const rect = button.current?.getBoundingClientRect();
          if (rect) setAlignLeft(rect.right < MENU_WIDTH + 8);
          setOpen((o) => !o);
        }}
        className="chip"
      >
        <span className="text-muted">Trier :</span>
        {current.label}
        <ChevronDownIcon
          size={13}
          className={`text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Trier par"
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.28, 0.11, 0.32, 1] }}
            style={{ width: MENU_WIDTH }}
            className={`glass absolute top-[calc(100%+6px)] z-30 rounded-2xl ${
              alignLeft ? "left-0 origin-top-left" : "right-0 origin-top-right"
            } p-1.5 shadow-float ring-1 ring-black/5`}
          >
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => pick(option.value)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[14px] font-medium outline-none transition-colors hover:bg-black/5 focus-visible:bg-black/5"
                >
                  <span className="flex-1">{option.label}</span>
                  {selected && <CheckIcon size={14} className="text-accent" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
