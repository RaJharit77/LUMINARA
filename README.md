<p align="center">
  <img src="public/logo.svg" alt="Luminara" width="96" />
</p>

<h1 align="center">LUMINARA</h1>

<p align="center">
  <strong>Le studio tout-en-un de vos CV bilingues</strong> — créez, importez, améliorez et exportez
  des CV professionnels FR/EN en PDF A4.
</p>

<p align="center">
  Luminara est un studio de CV web personnel et sécurisé : rédigez votre CV en français et en
  anglais, importez un CV existant (PDF/DOCX) que l'IA structure pour vous, améliorez chaque
  section à la demande, choisissez parmi 4 modèles de PDF et téléchargez un document prêt à envoyer.
</p>

<p align="center">
  <a href="#-fonctionnalités">Fonctionnalités</a> ·
  <a href="#-démarrage-rapide">Démarrage</a> ·
  <a href="#-variables-denvironnement">Configuration</a> ·
  <a href="#-architecture">Architecture</a>
</p>

---

## ✨ Fonctionnalités

### Rédaction & design

- **CV bilingue FR / EN** — deux versions indépendantes, éditées côte à côte, avec
  **traduction automatique DeepL** en un clic (les liens, identifiants et la photo sont préservés).
- **4 modèles de PDF** — Moderne, Classique (serif), Minimal et Colonne latérale,
  avec **couleur d'accent personnalisable** (presets ou sélecteur libre) et
  **ordre des sections réglable**. Le design se choisit avant ou pendant la rédaction
  et s'applique aux deux langues.
- **Barre de complétion** — progression en temps réel du CV courant (identité,
  expériences, formation, compétences, langues).

### Intelligence artificielle (Mistral)

- **Import d'un CV existant** — déposez un PDF, DOCX ou TXT (max 5 Mo) : le texte est
  extrait (`unpdf` / `mammoth`), puis **structuré par l'IA** en sections exploitables.
  Option « traduire aussi vers l'anglais ». La photo existante est conservée.
- **Amélioration du texte** — boutons « ✨ Améliorer avec l'IA » sur le résumé
  professionnel et chaque description d'expérience, avec 3 styles :
  **Professionnel**, **Concis**, **Impact**.

### Fiabilité

- **Sauvegarde & restauration JSON** — exportez l'intégralité de vos CV (FR + EN + design)
  dans un fichier versionné, restaurez-le à tout moment.
- **Export PDF A4** haute fidélité (`@react-pdf/renderer`) dans le modèle choisi.
- **Accès restreint** — authentification GitHub (NextAuth v5) avec allow-list d'un compte.
- **CI GitHub Actions** — lint, types et build vérifiés à chaque push et pull request.

## 🛠 Stack

## 🧰 Technologies utilisées

| Domaine | Technologie | Version |
| --- | --- | --- |
| Framework | [Next.js](https://nextjs.org) (App Router, Server Actions, Turbopack) | 16.4 |
| UI | [React](https://react.dev) | 19.3 |
| Style | [Tailwind CSS](https://tailwindcss.com) | 4.3 |
| Formulaires | [React Hook Form](https://react-hook-form.com) | 7.92 |
| PDF | [@react-pdf/renderer](https://react-pdf.org) (4 templates) | 4.9 |
| ORM | [Prisma](https://prisma.io) + `@prisma/adapter-pg` | 7.10 |
| Base de données | PostgreSQL ([NeonDB](https://neon.tech)) | — |
| Authentification | [NextAuth](https://authjs.dev) v5 (GitHub) | 5.0 beta |
| IA | [Mistral AI](https://mistral.ai) (structuration + réécriture) | API v1 |
| Traduction | [DeepL](https://www.deepl.com/pro-api) (`deepl-node`) | API v2 |
| Extraction de fichiers | `unpdf` (PDF), `mammoth` (DOCX), Google Picker API (photos Drive) | 3.1 / 1.13 |
| Langage | [TypeScript](https://www.typescriptlang.org) | 5.9 |
| CI | GitHub Actions (lint, types, build) | — |

## 🚀 Démarrage rapide

```bash
# 1. Dépendances
pnpm install

# 2. Variables d'environnement (voir tableau ci-dessous)
cp .env .env.local   # renseignez vos clés

# 3. Base de données
pnpm exec prisma generate
pnpm exec prisma migrate deploy

# 4. Développement
pnpm dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) : la page d'accueil redirige vers
`/login` (connexion GitHub) puis vers le tableau de bord.

## 🔐 Variables d'environnement

| Variable | Requis | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Chaîne de connexion PostgreSQL (Neon, Supabase, local…). |
| `GITHUB_ID` / `GITHUB_SECRET` | ✅ | OAuth App GitHub pour la connexion. |
| `ALLOWED_GITHUB_EMAIL` | ✅ | E-mail du compte autorisé (allow-list stricte). |
| `ALLOWED_GITHUB_USERNAME` | ✅ | Pseudonyme GitHub autorisé. |
| `DEEPL_API_KEY` | ➖ | Traduction FR → EN. Sans elle, le bouton « Traduire » échoue. |
| `MISTRAL_API_KEY` | ➖ | Import de CV par IA et amélioration du texte. Sans elle, un message clair invite à la configurer. |
| `NEXT_PUBLIC_SITE_URL` | ➖ | URL publique (métadonnées, Open Graph). Défaut : `http://localhost:3000`. |

> Clé Mistral gratuite sur [console.mistral.ai](https://console.mistral.ai) ·
> Clé DeepL sur [deepl.com/pro-api](https://www.deepl.com/pro-api) (plan gratuit disponible).

## 🏗 Architecture

```
app/
  dashboard/
    actions.ts          # Server actions : sauvegarde, traduction, design, IA, backup
    page.tsx            # Page protégée (Server Component + Suspense)
  api/cv/
    pdf/route.ts        # GET  : génération du PDF A4 (template + accent en base)
    import/route.ts     # POST : upload PDF/DOCX/TXT → texte → structuration Mistral
components/
  brand/Logo.tsx        # Logo SVG officiel (aussi favicon via app/icon.svg)
  dashboard/            # Galerie de modèles, import IA, backup, éditeur, previews
  pdf/
    ResumePDF.tsx       # Dispatcher : choisit le template + Document wrapper
    resume-content.tsx  # Préparation du contenu partagé entre les 4 templates
    templates/          # ModernTemplate · ClassicTemplate · MinimalTemplate · SidebarTemplate
  login/                # Écran de connexion
lib/
  ai.ts                 # Client Mistral (fetch) : structuration + amélioration
  translate.ts          # Client DeepL : traduction FR → EN
  backup.ts             # Validation stricte des sauvegardes JSON
  auth.ts / prisma.ts   # NextAuth (allow-list) · Prisma (adapter pg)
prisma/
  schema.prisma         # Modèle Resume (FR/EN + template + accent + sectionOrder)
.github/workflows/ci.yml  # CI : install → prisma generate → lint → tsc → build
```

**Flux de données** : l'éditeur (React Hook Form) pousse son état via `updateResume`
→ PostgreSQL ; les PDF relisent la base à chaque téléchargement ; les actions IA
(`improveWithAI`, `applyImportedResume`) et la traduction écrivent côté serveur puis
revalident le dashboard (`revalidatePath`).

## 🧪 Vérifications

```bash
pnpm lint              # ESLint (0 erreur, 0 avertissement)
pnpm exec tsc --noEmit # Types
pnpm build             # Build de production
```

## 📄 Licence

**Licence propriétaire** — Tous droits réservés.

© 2026 Rajoharitiana Ainasoa Raharison. Ce projet et son code source sont la propriété
exclusive de leur auteur. Toute reproduction, distribution, modification ou utilisation
commerciale, partielle ou intégrale, est interdite sans autorisation écrite préalable
de l'auteur.
