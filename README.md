# Portfolio — Sean

Mon portfolio personnel, avec un **espace d’administration** que j’utilise pour
mettre à jour son contenu sans toucher au code.

Construit avec **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS 4**,
**PostgreSQL**, **Prisma** et **Better Auth**. Projet réalisé avec l’aide d’une IA.

## Fonctionnalités

**Site public**

- Version française et anglaise (`/fr`, `/en`), langue détectée automatiquement
- Thème clair (lavande) et sombre (noir bleuté), avec transition animée
- Atome animé présentant mes centres d’intérêt
- Une page par compétence et par projet
- Aperçu et téléchargement du CV

**Administration (`/admin`)**

- Haut de page, centres d’intérêt, À propos, compétences, projets, parcours, CV, contact
  et référencement
- Ajout, suppression et classement des listes (glisser-déposer ou boutons), aperçus
- Alerte avant de perdre une saisie, bouton Enregistrer toujours visible
- Envoi d’images (projets) et du CV en PDF
- Les pages publiques sont régénérées après chaque enregistrement

## Sécurité

- Un seul compte, créé en ligne de commande ; inscription publique désactivée
- Mots de passe hachés et sessions gérés par Better Auth, 5 tentatives par minute
- Session et données vérifiées dans **chaque** action serveur, pas seulement sur les pages
- Fichiers contrôlés d’après leur contenu (4 Mo maximum) et renommés au hasard
- Liens limités à `http(s)`, aucun HTML saisi n’est interprété

## Tests

```bash
npm test                 # tests
npm run test:coverage    # tests + rapport dans coverage/index.html
```

Les tests demandent PostgreSQL. Ils utilisent leur propre base,
`portfolio_sean_test`, **vidée à chaque lancement** (un autre nom peut être donné
avec `TEST_DATABASE_URL`, mais il doit finir par `_test`).

Ils couvrent la connexion, les accès interdits à chaque action de l’admin, les
validations, l’envoi et la lecture des fichiers, et la redirection des langues. La
connexion et la base sont réelles ; seules les fonctions propres à une requête
Next.js sont simulées. Des seuils de couverture s’appliquent au code serveur.
**L’interface n’est pas encore testée**, et ces tests ne remplacent pas un audit
de sécurité.

Sur GitHub : tests, couverture, build et audit à chaque push sur `main` et pull
request (`.github/workflows/ci.yml`), analyse CodeQL et mises à jour Dependabot.

## Installation

Il faut Node.js 20.19 ou plus récent et PostgreSQL.

```bash
createdb portfolio_sean
cp .env.example .env        # puis remplis les valeurs
npm install
npx prisma migrate deploy   # crée les tables et le contenu de départ
npm run admin:create        # crée le compte administrateur
npm run dev                 # http://localhost:3000 — admin : /admin
```

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm run lint` | Build de production / vérification du code |
| `npm run db:migrate` | Crée une migration après un changement du schéma |
| `npm run admin:create` | Crée le compte, ou change son mot de passe |

Après une migration, redémarre le serveur de développement.

## Structure

```
prisma/                  # Schéma et migrations de la base
src/
├── app/[lang]/          # Pages publiques, dans chaque langue
├── app/admin/           # Administration : une page et ses actions par section
├── app/api/             # Connexion et lecture des fichiers envoyés
├── components/          # Sections du site, éléments partagés avec les aperçus
├── lib/                 # Base de données, connexion, stockage, validations
├── data/                # Contenu de départ et réglages fixes (nom…)
├── i18n/                # Langues et textes fixes de l’interface
└── proxy.ts             # Redirige « / » vers /fr ou /en
```

Restent dans le code : le menu et les boutons (`src/i18n/dictionaries.ts`), le
nom (`src/data/site.ts`) et les couleurs (`src/app/globals.css`).

## Mise en ligne sur Vercel

1. Envoyer le code sur GitHub, puis créer un projet Vercel à partir du dépôt.
2. Ajouter une base **PostgreSQL** (Marketplace Vercel, par exemple Neon).
3. Ajouter un stockage **Vercel Blob** en accès **public** et le relier au projet.
4. Variables d’environnement :
   - `DATABASE_URL` : adresse de la base en ligne ;
   - `BETTER_AUTH_SECRET` : un **nouveau** secret (`openssl rand -base64 32`) ;
   - `BETTER_AUTH_URL` : adresse publique du site, par exemple `https://….vercel.app` ;
   - `NEXT_PUBLIC_SITE_URL` : la même adresse, si tu utilises un nom de domaine.
5. Déployer : le script `vercel-build` applique les migrations avant le build.
   Les déploiements de prévisualisation ne doivent pas utiliser la base de production.
6. Créer le compte en ligne depuis ton ordinateur, avec l’adresse de la base en ligne
   (la valeur donnée dans le terminal remplace celle de `.env`) :
   `DATABASE_URL="…" npm run admin:create`
7. Ressaisir le contenu dans l’admin en ligne et y envoyer de nouveau les images et le CV.
   La base en ligne démarre avec le contenu de départ, pas avec celui de ton ordinateur.
