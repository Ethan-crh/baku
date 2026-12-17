# Baku

Suivi de films, séries et animes : coche tes épisodes, retrouve les prochaines
sorties et consulte tes statistiques.

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Motion · Supabase · TMDB.

## Démarrer

```bash
cp .env.example .env.local   # puis renseigner les trois variables
npm install
npm run dev
```

## Organisation

| Dossier | Rôle |
| --- | --- |
| `app/` | Pages. Les fiches, l'accueil, l'exploration et le calendrier sont rendus côté serveur et mis en cache une heure. |
| `app/api/` | Les seules routes appelées par le navigateur : recherche, filtres, épisodes d'une saison, résumés de titres par lot. |
| `components/` | Interface. `AuthProvider` partage la session, `SeriesTracker` porte toute la logique de suivi d'une série. |
| `lib/tmdb.ts` | Unique point d'accès à TMDB (serveur uniquement). |
| `lib/library.ts` | Lecture paginée des données Supabase de l'utilisateur. |
| `app/globals.css` | Design tokens (couleurs, ombres, courbes d'animation) et classes `.btn`, `.card`, `.glass`, `.chip`, `.field`. |

## Charte graphique

Inspirée d'Apple : fond `#f5f5f7`, texte `#1d1d1f`, accent bleu `#0071e3`,
boutons en pilule, cartes très arrondies sans bordure, barres translucides
floutées et en-têtes sombres plein cadre sur les fiches.

La police est SF Pro (police système) sur les appareils Apple, et Inter
partout ailleurs, chargée par `next/font`. Les animations passent par
`motion` et respectent le réglage « réduire les animations ».

## Images

Les affiches et images de fond ne passent pas par l'optimiseur de Next
(`/_next/image`) : `lib/tmdb-image-loader.ts` demande directement au CDN de
TMDB la taille la plus proche de celle affichée. Aucune charge serveur, aucun
quota d'optimisation consommé chez l'hébergeur. Les logos locaux existent en
versions réduites (`public/logo-64.png`, `logo-128.png`,
`apple-touch-icon.png`).

## Dépendances

`package.json` force `minimatch` ^11.0.1 pour `@typescript-eslint/typescript-estree`
(faille GHSA-g3hv-75wg-m249, corrigée seulement en 11.0.1 alors que
`typescript-eslint` 8.72.2 demande encore la version 10). Cela ne concerne que
le linter ; à retirer dès qu'une version de `typescript-eslint` l'intègre.

## Base de données attendue (Supabase)

Scripts à exécuter dans le SQL Editor, dans cet ordre (tous peuvent être
relancés sans risque) : `supabase/schema.sql`,
`supabase/user_shows_created_at.sql`, `supabase/friends_and_ratings.sql`,
`supabase/delete_my_account.sql`.

- `user_shows (user_id, tmdb_id, media_type, status)` — unique sur
  `(user_id, tmdb_id, media_type)` ; `status` ∈ `a_voir`, `en_cours`,
  `termine`, `abandonne`.
- `watched_episodes (user_id, tmdb_id, season_number, episode_number)` — unique
  sur ces quatre colonnes.
- RLS activée sur les deux tables : chaque règle vérifie `auth.uid() = user_id`
  (lecture, ajout, suppression ; modification sur `user_shows` seulement).
  Tables, règles, valeurs autorisées et plafonds par compte (10 000 titres,
  100 000 épisodes cochés) : `supabase/schema.sql`.
- Fonction `delete_my_account()` pour le bouton « Supprimer mon compte » :
  exécuter `supabase/delete_my_account.sql` dans le SQL Editor.
- Colonne `user_shows.created_at` pour le tri « Derniers ajoutés » de Mes
  listes : exécuter `supabase/user_shows_created_at.sql`. Sans elle, ce tri
  n'est simplement pas proposé.

Toutes les lectures et écritures passent par la clé publique depuis le
navigateur : c'est la **Row Level Security** qui protège les données. Chaque
règle limite les lignes à `auth.uid() = user_id`, plus la lecture par les amis
(section suivante).

## Amis et notes

Exécuter `supabase/friends_and_ratings.sql` dans le SQL Editor. Il crée :

- `profiles (id, username)` : pseudo unique (sans tenir compte des majuscules),
  visible des membres connectés ;
- `friendships (requester_id, addressee_id, status)` : demandes d'ami, une
  seule par paire, acceptées uniquement par le destinataire ;
- `ratings (user_id, tmdb_id, media_type, rating)` : note de 1 à 5 ;
- `is_friend(other)` et une règle de lecture qui ouvre `user_shows` et
  `ratings` aux amis. `watched_episodes` reste privée.
- Anti-spam : 50 demandes d'ami en attente au plus par compte. La date
  d'inscription (`profiles.created_at`) n'est pas lisible par les membres.

Côté interface : `lib/social.ts` (requêtes), `/amis` (pseudo, recherche,
demandes), `StarRating` et `FriendsActivity` sur les fiches. Tant que le
script n'a pas été exécuté, les étoiles et l'encart des amis n'apparaissent
pas, et la page `/amis` affiche une erreur de chargement.

## Sécurité

- **En-têtes HTTP** (`next.config.ts`) : CSP limitée aux origines utilisées
  (Supabase, CDN et logo TMDB, lecteur YouTube), interdiction d'afficher le
  site dans un cadre, HSTS, `nosniff`, `Referrer-Policy`. Toute nouvelle
  origine externe (image, script, API appelée du navigateur) doit y être
  ajoutée, sinon le navigateur la bloque.
- **Limite d'appels** (`lib/rate-limit.ts`) sur les routes `/api` : 60/min par
  IP pour la recherche et les filtres, 120/min pour les saisons.
  `/api/titles` exige en plus d'être connecté (120/min par compte). Compteur
  en mémoire, par instance : un garde-fou, pas un plafond exact.
- **Mot de passe oublié** : `/mot-de-passe-oublie` envoie un lien qui ouvre
  `/nouveau-mot-de-passe`.

### Réglages Supabase à faire (tableau de bord)

- **Authentication → URL Configuration** : *Site URL* =
  `https://baku-app.netlify.app`, et ajouter
  `https://baku-app.netlify.app/nouveau-mot-de-passe` aux *Redirect URLs*
  (sans quoi le lien de réinitialisation renvoie à l'accueil).
- **Authentication → Emails → SMTP Settings** : brancher un vrai service
  d'envoi (Resend, Brevo…). Le service par défaut de Supabase n'écrit qu'aux
  membres de l'équipe du projet et à quelques emails par heure.
- **Authentication → Providers → Email** : mot de passe de 8 caractères
  minimum (l'inscription l'impose déjà côté interface) et, si l'offre le
  permet, la protection contre les mots de passe divulgués.
- **Authentication → Emails → Templates** : coller les modèles français de
  `supabase/email-templates/` (mode d'emploi dans son README).
- **SQL Editor** : exécuter `supabase/schema.sql` puis relancer
  `supabase/friends_and_ratings.sql` (règles, plafonds et anti-spam).

## Pages légales

`/mentions-legales`, `/confidentialite` et `/conditions` (conditions
d'utilisation, acceptées à l'inscription). L'adresse de contact et la date de
mise à jour se règlent dans `lib/site.ts`. Toute nouvelle origine externe
chargée dans le navigateur (comme TMDB ou YouTube) doit aussi être mentionnée
dans la politique de confidentialité.

Les bandes-annonces YouTube ne se chargent qu'après un avertissement
(`components/TrailerModal.tsx`). L'accord « Ne plus me demander » est retenu
6 mois dans le navigateur (`lib/youtube-consent.ts`) et peut être retiré depuis
la section YouTube de `/confidentialite`.

## Référencement

`app/robots.ts` ouvre les pages publiques aux moteurs de recherche et ferme
`/api` et les pages de compte. `app/sitemap.ts` liste les pages publiques et
les fiches des 100 films, séries et animes les plus populaires, régénéré au
rythme du cache TMDB (une heure).

## Déploiement (Netlify)

Chaque déploiement en production coûte 15 crédits (300 par mois avec l'offre
gratuite ; à zéro, le site est mis en pause jusqu'au mois suivant). Un commit
qui ne touche que des fichiers `*.md` ou `supabase/` ne redéploie pas
(`ignore` dans `netlify.toml`). Mieux vaut regrouper plusieurs changements
dans un seul merge sur `main` et tester sur les déploiements de
prévisualisation, qui sont gratuits.

## Vérifications

```bash
npm run lint
npx tsc --noEmit
npm run build
```
