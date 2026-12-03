import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, {
  ContactEmail,
  ExternalLink,
  LegalSection,
} from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegalesPage() {
  return (
    <LegalPage eyebrow="Informations" title="Mentions légales">
      <LegalSection title="Éditeur">
        <p>
          {SITE_NAME} est un site personnel, gratuit et sans but commercial,
          édité par un particulier.
        </p>
        <p>
          Conformément à l&apos;article 6, III, 2 de la loi n° 2004-575 du 21
          juin 2004 pour la confiance dans l&apos;économie numérique,
          l&apos;éditeur, personne physique agissant à titre non professionnel,
          a choisi de ne pas rendre publique son identité. Ses coordonnées ont
          été communiquées à l&apos;hébergeur.
        </p>
        <p>
          Contact : <ContactEmail />
        </p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          Le site est hébergé par Netlify, Inc., 101 2nd Street, San
          Francisco, CA 94105, États-Unis —{" "}
          <ExternalLink href="https://www.netlify.com">netlify.com</ExternalLink>
          .
        </p>
        <p>
          Les comptes utilisateurs et les listes sont stockés chez Supabase —{" "}
          <ExternalLink href="https://supabase.com">supabase.com</ExternalLink>
          .
        </p>
      </LegalSection>

      <LegalSection title="Données sur les films et séries">
        <p>
          Les affiches, images, résumés et informations sur les films, séries
          et animes proviennent de{" "}
          <ExternalLink href="https://www.themoviedb.org">
            The Movie Database (TMDB)
          </ExternalLink>
          . Ce produit utilise l&apos;API TMDB mais n&apos;est ni approuvé ni
          certifié par TMDB.
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Les affiches, images et textes descriptifs des œuvres restent la
          propriété de leurs ayants droit respectifs. Le reste du site
          (présentation, logo, code) appartient à son éditeur et ne peut être
          reproduit sans son accord.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          La façon dont tes données sont collectées et utilisées est détaillée
          dans la{" "}
          <Link href="/confidentialite" className="link">
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
