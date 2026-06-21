# StockPro V2

Logiciel de gestion de stock pour PME/TPE marocaines.
Deux produits dans un seul monorepo Turborepo :

| Produit | Stack | Distribution |
|---------|-------|--------------|
| **StockPro Cloud** | Next.js 15 + PostgreSQL (Neon) + Stripe | SaaS — Vercel |
| **StockPro Desktop** | Electron + Next.js standalone + SQLite | Achat unique — installé |

---

## Prérequis

- **Node.js** ≥ 20
- **npm** ≥ 10 (workspaces)
- Un compte **[Neon](https://neon.tech)** (PostgreSQL gratuit) ou PostgreSQL local

---

## Installation

```bash
# 1. Cloner & installer toutes les dépendances
npm install

# 2. Copier les variables d'environnement
cp .env.example apps/web/.env.local

# 3. Remplir les valeurs dans apps/web/.env.local
#    Obligatoires : DATABASE_URL, AUTH_SECRET
```

---

## Variables d'environnement (`apps/web/.env.local`)

```env
# Base de données — obtenir l'URL sur https://neon.tech
DATABASE_URL="postgresql://user:pass@host/dbname?sslmode=require"

# Auth — générer : openssl rand -base64 32
AUTH_SECRET="votre-secret-32-chars-minimum"

# URL de l'app (dev)
AUTH_URL="http://localhost:3000"

# Google OAuth (optionnel en dev)
# AUTH_GOOGLE_ID="..."
# AUTH_GOOGLE_SECRET="..."
```

---

## Démarrage rapide

```bash
# Générer le client Prisma
npm run db:generate -w packages/db

# Créer les tables (première fois)
npm run db:migrate -w packages/db
# → Nommez la migration : "init"

# Peupler avec des données de test
npm run db:seed -w packages/db

# Lancer le serveur de développement
npm run dev
```

L'app est disponible sur **http://localhost:3000** (redirige vers `/dashboard`).

---

## Comptes de test (après seed)

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| `admin@materiaux-construct.ma` | `Admin@123` | ADMIN |
| `manager@materiaux-construct.ma` | `Manager@123` | MANAGER |

---

## Structure du monorepo

```
StockProV2/
├── apps/
│   ├── web/          → Next.js 15 (Cloud SaaS)
│   └── desktop/      → Electron + Next.js standalone (Phase 8)
├── packages/
│   ├── config/       → Variables d'env (Zod) + plans/features
│   ├── core/         → Types partagés, erreurs, schémas Zod
│   ├── db/           → Prisma client + scoped client multi-tenant
│   └── ui/           → Composants partagés (Phase 2+)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   └── CHANGELOG.md
└── turbo.json
```

---

## Scripts disponibles

```bash
# Développement
npm run dev                          # Lance apps/web en dev

# Base de données (dans packages/db)
npm run db:generate -w packages/db   # Génère le client Prisma
npm run db:migrate -w packages/db    # Crée/applique les migrations
npm run db:seed -w packages/db       # Peuple la DB avec des données de test
npm run db:studio -w packages/db     # Ouvre Prisma Studio (GUI)

# Qualité
npm run typecheck                    # TypeScript strict sur tous les packages
npm run lint                         # ESLint
npm run test                         # Tests (Vitest — Phase 1+)
```

---

## Roadmap

| Phase | Livrable | Statut |
|-------|----------|--------|
| 0 | Architecture & docs | ✅ |
| 1 | Foundation + Auth + Design system | ✅ |
| 2 | Gestion produits & stock | ⬜ |
| 3 | Mouvements de stock | ⬜ |
| 4 | Facturation & devis | ⬜ |
| 5 | Tableau de bord analytique | ⬜ |
| 6 | Multi-utilisateurs & rôles | ⬜ |
| 7 | Stripe SaaS | ⬜ |
| 8 | Build Desktop Electron | ⬜ |
| 9 | API publique | ⬜ |
| 10 | Polish, i18n, hardening OWASP | ⬜ |

---

## Sécurité

- Auth vérifiée à chaque Server Action (`auth()` depuis `@/lib/auth`)
- Multi-tenancy strict : `createScopedClient(tenantId)` sur toutes les requêtes DB
- Mots de passe hashés avec bcrypt (cost 12)
- Anti-énumération emails sur login/register/forgot-password
- Headers HTTP sécurité : HSTS, X-Frame-Options, CSP (voir `next.config.ts`)
- Variables d'env validées au démarrage avec Zod
- `prisma.$queryRawUnsafe` interdit

Voir `docs/ARCHITECTURE.md` pour le modèle de menaces complet.
