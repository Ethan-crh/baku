"use client";

import { useCallback, useId, useState } from "react";
import Link from "next/link";
import Modal from "@/components/Modal";
import { CloseIcon, PlayIcon } from "@/components/Icons";
import { rememberYouTubeConsent, youtubeConsentDate } from "@/lib/youtube-consent";
import type { Video } from "@/lib/types";

export default function TrailerModal({ trailer }: { trailer: Video | null }) {
  const [open, setOpen] = useState(false);
  // Le lecteur YouTube n'est chargé qu'une fois l'avertissement accepté.
  const [accepted, setAccepted] = useState(false);
  const [remember, setRemember] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (!trailer) return null;

  function openTrailer() {
    setAccepted(youtubeConsentDate() !== null);
    setRemember(false);
    setOpen(true);
  }

  function play() {
    if (remember) rememberYouTubeConsent();
    setAccepted(true);
  }

  return (
    <>
      <button onClick={openTrailer} className="btn btn-light btn-lg">
        <PlayIcon size={15} />
        Bande-annonce
      </button>

      <Modal open={open} onClose={close} label="Bande-annonce" dark className="max-w-5xl">
        <button
          onClick={close}
          aria-label="Fermer la bande-annonce"
          className="btn btn-glass btn-icon absolute -top-12 right-0"
        >
          <CloseIcon size={18} />
        </button>
        {/* L'avertissement garde le format vidéo sur grand écran, mais prend
            la hauteur de son texte sur téléphone. */}
        <div
          className={`w-full overflow-hidden rounded-[22px] ${
            accepted ? "aspect-video" : "sm:aspect-video"
          }`}
        >
          {accepted ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}?autoplay=1`}
              title="Bande-annonce"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              className="h-full w-full"
            />
          ) : (
            <YouTubeNotice
              remember={remember}
              onRememberChange={setRemember}
              onPlay={play}
            />
          )}
        </div>
      </Modal>
    </>
  );
}

/** Avertissement affiché à la place du lecteur, avant tout chargement. */
function YouTubeNotice({
  remember,
  onRememberChange,
  onPlay,
}: {
  remember: boolean;
  onRememberChange: (value: boolean) => void;
  onPlay: () => void;
}) {
  const rememberId = useId();

  return (
    <div className="flex h-full w-full items-center justify-center bg-night-soft px-6 py-10 text-center text-white">
      <div className="max-w-md">
        <p className="text-[17px] font-semibold sm:text-[21px]">
          Vidéo hébergée par YouTube
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-white/70 sm:mt-3 sm:text-[15px]">
          En lançant la bande-annonce, tu acceptes que YouTube (Google) reçoive
          ton adresse IP et puisse enregistrer des données dans ton navigateur.{" "}
          <Link href="/confidentialite#youtube" className="text-white underline">
            En savoir plus
          </Link>
        </p>
        <button
          type="button"
          onClick={onPlay}
          autoFocus
          className="btn btn-light mt-4 sm:mt-6"
        >
          <PlayIcon size={15} />
          Lire la bande-annonce
        </button>
        <div className="mt-3 flex items-center justify-center gap-2 text-[13px] text-white/70 sm:mt-4">
          <input
            id={rememberId}
            type="checkbox"
            checked={remember}
            onChange={(e) => onRememberChange(e.target.checked)}
            className="h-4 w-4 accent-[#0071e3]"
          />
          <label htmlFor={rememberId}>Ne plus me demander</label>
        </div>
      </div>
    </div>
  );
}
