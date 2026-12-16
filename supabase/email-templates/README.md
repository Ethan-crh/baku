# Modèles d'email (Supabase Auth)

Version française des emails envoyés par Supabase, aux couleurs de Baku.

**Où les coller :** Supabase → *Authentication* → *Emails* → *Templates*.
Pour chaque modèle, remplacer le **Subject** et coller le contenu du fichier
HTML dans **Message body** (onglet *Source*), puis *Save*.

| Modèle Supabase | Sujet | Fichier | Utilisé par Baku |
| --- | --- | --- | --- |
| Confirm signup | Confirme ton inscription sur Baku | `confirm-signup.html` | oui (inscription) |
| Reset Password | Réinitialise ton mot de passe Baku | `reset-password.html` | oui (mot de passe oublié) |
| Change Email Address | Confirme ta nouvelle adresse email | `change-email.html` | pas encore |
| Magic Link | Ton lien de connexion à Baku | `magic-link.html` | pas encore |
| Invite user | Une invitation à rejoindre Baku t'attend | `invite-user.html` | invitations envoyées depuis le tableau de bord |
| Reauthentication | Ton code de confirmation Baku | `reauthentication.html` | si « Secure password change » est activé |

Les `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .Email }}`,
`{{ .NewEmail }}` et `{{ .SiteURL }}` sont des variables remplies par
Supabase : ne pas les traduire ni les modifier.

Le logo est chargé depuis `https://baku-app.netlify.app/logo-128.png`. Si le
site change d'adresse, mettre à jour cette URL dans chaque fichier.
