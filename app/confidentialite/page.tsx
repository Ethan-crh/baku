import type { Metadata } from "next";
import LegalPage, {
  ContactEmail,
  ExternalLink,
  LegalSection,
} from "@/components/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function ConfidentialitePage() {
  return (
    <LegalPage
      eyebrow="Tes données"
      title="Confidentialité"
      intro="Ce que le site garde sur toi, pourquoi, et comment tout effacer."
    >
      <LegalSection title="En bref">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Seuls ton adresse e-mail et tes listes sont enregistrés.</li>
          <li>Aucune publicité, aucune revente, aucun outil de mesure d&apos;audience.</li>
          <li>Tu peux supprimer ton compte et toutes tes données à tout moment.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Responsable du traitement">
        <p>
          L&apos;éditeur de {SITE_NAME}, particulier agissant à titre non
          professionnel. Contact : <ContactEmail />
        </p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-medium text-ink">Ton compte</strong> :
            adresse e-mail et mot de passe. Le mot de passe est stocké sous
            forme chiffrée (hachée) : personne ne peut le lire, pas même
            l&apos;éditeur.
          </li>
          <li>
            <strong className="font-medium text-ink">Tes listes</strong> : les
            titres que tu suis, leur statut (à voir, en cours, terminé,
            abandonné) et les épisodes que tu as cochés.
          </li>
          <li>
            <strong className="font-medium text-ink">Des données techniques</strong>{" "}
            : comme tout site web, l&apos;hébergeur et Supabase enregistrent
            l&apos;adresse IP et les requêtes dans leurs journaux, pour assurer
            le fonctionnement et la sécurité du service.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Pourquoi">
        <p>
          Ces données servent uniquement à faire fonctionner le site :
          t&apos;identifier, conserver tes listes et ta progression, et calculer
          tes statistiques. Ce traitement repose sur l&apos;exécution du service
          que tu demandes en créant un compte (article 6.1.b du RGPD), et, pour
          les journaux techniques, sur l&apos;intérêt légitime à sécuriser le
          site (article 6.1.f).
        </p>
      </LegalSection>

      <LegalSection title="Qui y a accès">
        <p>
          Tes données ne sont ni vendues, ni louées, ni partagées à des fins
          publicitaires. Elles sont confiées à deux prestataires techniques :
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <ExternalLink href="https://supabase.com/privacy">Supabase</ExternalLink>
            , qui gère les comptes et la base de données ;
          </li>
          <li>
            <ExternalLink href="https://www.netlify.com/privacy/">Netlify</ExternalLink>
            , qui héberge le site.
          </li>
        </ul>
        <p>
          Les affiches et images sont chargées directement depuis les serveurs
          de{" "}
          <ExternalLink href="https://www.themoviedb.org/privacy-policy">
            TMDB
          </ExternalLink>{" "}
          : ton navigateur leur transmet donc ton adresse IP, comme pour
          n&apos;importe quelle image sur le web. TMDB ne reçoit ni ton e-mail
          ni tes listes.
        </p>
        <p>
          Certains de ces prestataires sont situés aux États-Unis. Les
          transferts de données hors de l&apos;Union européenne sont encadrés
          par les garanties prévues par le RGPD (clauses contractuelles types de
          la Commission européenne ou cadre de protection des données UE —
          États-Unis).
        </p>
      </LegalSection>

      <LegalSection title="Combien de temps">
        <p>
          Tes données sont conservées tant que ton compte existe. Quand tu le
          supprimes, ton compte, tes listes et tes épisodes cochés sont effacés
          immédiatement. Des copies peuvent subsister quelques jours dans les
          sauvegardes techniques des prestataires avant d&apos;être écrasées.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          Le site n&apos;utilise que les cookies indispensables à la connexion
          (session Supabase). Ils sont exemptés de consentement : c&apos;est
          pourquoi aucun bandeau ne s&apos;affiche. Aucun cookie publicitaire ni
          de mesure d&apos;audience n&apos;est déposé.
        </p>
      </LegalSection>

      <LegalSection title="Tes droits">
        <p>
          Tu disposes d&apos;un droit d&apos;accès, de rectification,
          d&apos;effacement, de limitation, d&apos;opposition et de portabilité
          sur tes données.
        </p>
        <p>
          Pour tout effacer, utilise <em>Supprimer mon compte</em> dans le menu
          de ton compte (l&apos;initiale en haut à droite). Pour toute autre
          demande, écris à <ContactEmail />.
        </p>
        <p>
          Si tu estimes que tes droits ne sont pas respectés, tu peux adresser
          une réclamation à la{" "}
          <ExternalLink href="https://www.cnil.fr/fr/plaintes">CNIL</ExternalLink>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
