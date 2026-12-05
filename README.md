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

- En-têtes HTTP (CSP, `frame-ancestors`, HSTS…) dans `next.config.ts`. Une
  nouvelle origine externe (images, API, iframe) doit y être ajoutée, sinon
  le navigateur la bloque.
- `/api/titles` exige une session : chaque appel peut déclencher jusqu'à
  50 requêtes TMDB.
- Réglages à faire dans le tableau de bord Supabase (Authentication) :
  confirmation de l'email activée, longueur minimale du mot de passe à 8
  (la même que `MIN_PASSWORD_LENGTH` dans `components/AuthForm.tsx`) et,
  si l'offre le permet, refus des mots de passe ayant fuité.

## Pages légales

`/mentions-legales` et `/confidentialite`. L'adresse de contact et la date de
mise à jour se règlent dans `lib/site.ts`.

## Vérifications

```bash
npm run lint
npx tsc --noEmit
npm run build
```
