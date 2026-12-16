import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

const TMDB_LOGO =
  "https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg";

const LINKS = [
  { href: "/recherche", label: "Explorer" },
  { href: "/mes-listes", label: "Mes listes" },
  { href: "/calendrier", label: "Calendrier" },
  { href: "/statistiques", label: "Statistiques" },
];

const LEGAL_LINKS = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conditions", label: "Conditions d'utilisation" },
  { href: "/confidentialite", label: "Confidentialité" },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-hairline bg-paper sm:mt-16">
      <div className="mx-auto max-w-6xl px-4 py-8 text-[12px] leading-relaxed text-muted sm:px-6">
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noreferrer"
          aria-label="The Movie Database (TMDB)"
          className="mb-3 inline-block"
        >
          {/* Logo officiel, servi par TMDB (fichier fourni sur leur page
              « Logos & Attribution »). Plus discret que le logo du site,
              comme le demandent leurs conditions. */}
          <Image
            src={TMDB_LOGO}
            alt="The Movie Database (TMDB)"
            width={92}
            height={12}
            unoptimized
            className="h-3 w-auto"
          />
        </a>
        <p>
          Ce produit utilise l&apos;API TMDB mais n&apos;est ni approuvé ni
          certifié par TMDB. Affiches, résumés et informations ©{" "}
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noreferrer"
            className="link"
          >
            themoviedb.org
          </a>
          .
        </p>
        <p className="mt-2">
          {LEGAL_LINKS.map((link, i) => (
            <span key={link.href}>
              {i > 0 && <span className="mx-1.5">·</span>}
              <Link href={link.href} className="text-ink-soft hover:underline">
                {link.label}
              </Link>
            </span>
          ))}
        </p>
        <div className="mt-4 flex flex-col gap-2 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p>{SITE_NAME} — films, séries et animes.</p>
          <nav aria-label="Pied de page" className="flex flex-wrap items-center">
            {LINKS.map((link, i) => (
              <span key={link.href} className="flex items-center">
                {i > 0 && <span className="mx-2.5 h-3 w-px bg-line" />}
                <Link href={link.href} className="text-ink-soft hover:underline">
                  {link.label}
                </Link>
              </span>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
