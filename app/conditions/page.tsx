import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, {
  ContactEmail,
  ExternalLink,
  LegalSection,
} from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

export default function ConditionsPage() {
  return (
    <LegalPage
      eyebrow="Règles du jeu"
      title="Conditions d'utilisation"
      intro="Les quelques règles à respecter pour utiliser le site."
    >
      <LegalSection title="Le service">
        <p>
          {SITE_NAME} permet de suivre les films, séries et animes que tu
          regardes, de cocher tes épisodes, de noter des titres et de partager
          tes listes avec tes amis. Le site est gratuit, sans publicité et sans
          but commercial.
        </p>
        <p>
          Créer un compte, c&apos;est accepter ces conditions. Tu peux les
          relire ici à tout moment.
        </p>
      </LegalSection>

      <LegalSection title="Ton compte">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Un compte est personnel. Tu es responsable de ce qui est fait avec
            et de la confidentialité de ton mot de passe.
          </li>
          <li>
            Si tu as moins de 15 ans, demande l&apos;accord d&apos;un parent
            avant de créer un compte.
          </li>
          <li>
            Tu peux supprimer ton compte à tout moment depuis le menu de ton
            compte : toutes tes données sont alors effacées (voir la{" "}
            <Link href="/confidentialite" className="link">
              politique de confidentialité
            </Link>
            ).
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Ton pseudo et tes échanges">
        <p>
          Ton pseudo est visible des autres membres. Il ne doit pas être
          injurieux, haineux, discriminatoire, à caractère sexuel, ni usurper
          l&apos;identité de quelqu&apos;un d&apos;autre.
        </p>
        <p>
          Il est interdit d&apos;utiliser le site pour harceler un autre membre,
          par exemple en multipliant les demandes d&apos;ami qu&apos;il refuse.
        </p>
      </LegalSection>

      <LegalSection title="Utilisation du site">
        <p>
          Il est interdit de chercher à perturber le site, à accéder aux données
          d&apos;autres membres, ou à en extraire le contenu de façon automatisée
          (robots, appels en masse aux adresses du site).
        </p>
      </LegalSection>

      <LegalSection title="En cas de manquement">
        <p>
          Si ces règles ne sont pas respectées, l&apos;éditeur peut modifier un
          pseudo, suspendre ou supprimer le compte concerné, si possible après
          un avertissement par e-mail. Pour signaler un pseudo ou un
          comportement, écris à <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="Contenus et disponibilité">
        <p>
          Les affiches, résumés et informations sur les œuvres proviennent de{" "}
          <ExternalLink href="https://www.themoviedb.org">
            The Movie Database (TMDB)
          </ExternalLink>{" "}
          et peuvent contenir des erreurs ou des oublis. Les bandes-annonces
          sont des vidéos YouTube.
        </p>
        <p>
          Le site est proposé gratuitement, tel quel, par un particulier. Il
          peut être interrompu, modifié ou fermé à tout moment, sans garantie de
          disponibilité. En cas de fermeture définitive, les membres seront
          prévenus par e-mail à l&apos;avance dans la mesure du possible.
        </p>
      </LegalSection>

      <LegalSection title="Modifications">
        <p>
          Ces conditions peuvent évoluer. La date de dernière mise à jour figure
          en bas de cette page. En cas de changement important, les membres en
          seront informés sur le site ou par e-mail.
        </p>
      </LegalSection>

      <LegalSection title="Droit applicable">
        <p>
          Ces conditions sont soumises au droit français. Pour toute question
          ou difficulté, écris d&apos;abord à <ContactEmail /> : on cherchera
          une solution à l&apos;amiable.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
