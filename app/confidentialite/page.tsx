import type { Metadata } from "next";
import LegalPage, {
  ContactEmail,
  ExternalLink,
  LegalSection,
} from "@/components/LegalPage";
import YouTubeConsentReset from "@/components/YouTubeConsentReset";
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
          <li>Seuls ton adresse e-mail, ton pseudo, tes listes et tes notes sont enregistrés.</li>
          <li>Seuls les amis que tu as acceptés voient tes listes et tes notes.</li>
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
            abandonné), leur date d&apos;ajout et les épisodes que tu as cochés.
          </li>
          <li>
            <strong className="font-medium text-ink">Tes notes</strong> : les
            étoiles (de 1 à 5) que tu donnes aux titres.
          </li>
          <li>
            <strong className="font-medium text-ink">Ton pseudo et tes amis</strong>{" "}
            : le pseudo que tu choisis, les demandes d&apos;ami envoyées et
            reçues, et la liste de tes amis.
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
          tes statistiques, et les partager avec les amis que tu as
          acceptés. Ce traitement repose sur l&apos;exécution du service
          que tu demandes en créant un compte (article 6.1.b du RGPD), et, pour
          les journaux techniques, sur l&apos;intérêt légitime à sécuriser le
          site (article 6.1.f).
        </p>
      </LegalSection>

      <LegalSection title="Qui y a accès">
        <p>
          <strong className="font-medium text-ink">Les autres membres</strong>{" "}
          : ton pseudo est visible des membres connectés, pour qu&apos;ils
          puissent te retrouver. Ton adresse e-mail ne l&apos;est jamais.
        </p>
        <p>
          <strong className="font-medium text-ink">Tes amis</strong> : une fois
          que tu as accepté une demande (ou qu&apos;on a accepté la tienne), ton
          ami voit tes listes (à voir, en cours, terminé, abandonné, avec la
          date d&apos;ajout de chaque titre) et tes notes. Il ne voit pas le détail des épisodes que tu as cochés. Retirer
          un ami lui coupe cet accès immédiatement.
        </p>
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
          supprimes, ton compte, ton pseudo, tes listes, tes notes, tes amitiés et
          tes épisodes cochés sont effacés immédiatement. Des copies peuvent subsister quelques jours dans les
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
        <p>
          Seule exception, les bandes-annonces YouTube, qui ne se chargent
          qu&apos;avec ton accord (section suivante).
        </p>
        <p>
          L&apos;ordre de tri choisi dans <em>Mes listes</em> est retenu dans
          ton navigateur et n&apos;en sort pas.
        </p>
      </LegalSection>

      <LegalSection id="youtube" title="Bandes-annonces YouTube">
        <p>
          Les bandes-annonces sont des vidéos{" "}
          <ExternalLink href="https://policies.google.com/privacy?hl=fr">
            YouTube
          </ExternalLink>{" "}
          (Google), lues en mode « confidentialité renforcée »
          (youtube-nocookie.com). Quand tu cliques sur <em>Bande-annonce</em>,
          un avertissement s&apos;affiche d&apos;abord : rien n&apos;est chargé
          depuis YouTube tant que tu n&apos;as pas cliqué sur{" "}
          <em>Lire la bande-annonce</em>.
        </p>
        <p>
          Une fois la vidéo lancée, ton navigateur contacte les serveurs de
          Google, qui reçoivent ton adresse IP et peuvent enregistrer des
          données dans ton navigateur, selon leurs propres règles. Google ne
          reçoit ni ton e-mail ni tes listes.
        </p>
        <p>
          Si tu coches <em>Ne plus me demander</em>, ton accord est retenu
          pendant 6 mois, uniquement dans ce navigateur (rien n&apos;est envoyé
          au site). Tu peux le retirer ici à tout moment :
        </p>
        <YouTubeConsentReset />
      </LegalSection>

      <LegalSection title="Tes droits">
        <p>
          Tu disposes d&apos;un droit d&apos;accès, de rectification,
          d&apos;effacement, de limitation, d&apos;opposition et de portabilité
          sur tes données. Tu peux à tout moment changer de pseudo, retirer une
          note ou un ami depuis le site.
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
