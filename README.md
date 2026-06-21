# StockPro V2

Solution de gestion de stock et de facturation destinée aux PME/TPE marocaines.

StockPro est développé sous forme de monorepo Turborepo et comprend deux produits :

| Produit              | Stack                            | Distribution            |
| -------------------- | -------------------------------- | ----------------------- |
| **StockPro Cloud**   | Next.js 15 + PostgreSQL + Prisma | SaaS                    |
| **StockPro Desktop** | Electron + Next.js + SQLite      | Application installable |

---

## Fonctionnalités

* Gestion des produits
* Gestion des stocks et mouvements
* Multi-utilisateurs et rôles
* Facturation et devis
* Tableau de bord analytique
* Architecture multi-tenant
* Version Cloud et Desktop

---

## Stack Technique

### Frontend

* Next.js 15
* TypeScript
* Tailwind CSS

### Backend

* Next.js Server Actions
* Prisma ORM
* PostgreSQL (Cloud)
* SQLite (Desktop)

### Infrastructure

* Turborepo
* Vercel
* Neon PostgreSQL

---

## Prérequis

* Node.js 20+
* npm 10+
* PostgreSQL ou compte Neon

---

## Installation

```bash
npm install
```

Créer le fichier d'environnement :

```bash
cp .env.example apps/web/.env.local
```

Configurer les variables nécessaires :

```env
DATABASE_URL=
AUTH_SECRET=
AUTH_URL=http://localhost:3000
```

---

## Démarrage

Générer Prisma :

```bash
npm run db:generate -w packages/db
```

Créer les migrations :

```bash
npm run db:migrate -w packages/db
```

Peupler la base :

```bash
npm run db:seed -w packages/db
```

Lancer le projet :

```bash
npm run dev
```

Application disponible sur :

```text
http://localhost:3000
```

---

## Structure du projet

```text
apps/
├── web/
└── desktop/

packages/
├── config/
├── core/
├── db/
└── ui/

docs/
├── ARCHITECTURE.md
├── ROADMAP.md
└── CHANGELOG.md
```

---

## Scripts utiles

```bash
npm run dev
npm run lint
npm run typecheck
npm run test

npm run db:generate -w packages/db
npm run db:migrate -w packages/db
npm run db:seed -w packages/db
npm run db:studio -w packages/db
```

---

## Sécurité

* Authentification sécurisée
* Validation des variables d'environnement
* Architecture multi-tenant
* Hashage des mots de passe
* Protection contre l'énumération d'utilisateurs
* En-têtes HTTP de sécurité

---

## Licence

Projet privé — Tous droits réservés.
