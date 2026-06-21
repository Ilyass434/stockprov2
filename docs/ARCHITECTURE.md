# StockProV2 — Architecture Document

**Version :** 1.0.0
**Date :** 2026-06-21
**Auteur :** Tech Lead StockProV2
**Statut :** Phase 0 validée — en attente de validation Phase 1

---

## 1. Vue d'ensemble

StockProV2 est un logiciel de gestion de stock pour PME/TPE marocaines, décliné en deux produits distincts partageant la logique métier via un monorepo Turborepo.

| Produit | Stack principale | Déploiement | Modèle tarifaire |
|---------|-----------------|-------------|-----------------|
| **StockPro Cloud** | Next.js 15 + PostgreSQL + Stripe | Vercel + Neon | Abonnement mensuel MAD |
| **StockPro Desktop** | Electron + Next.js standalone + SQLite | Installable local | Achat unique + maintenance optionnelle |

**Décision fondamentale :** les deux produits sont **100 % indépendants** — pas de synchronisation. Un client choisit l'un OU l'autre (jamais les deux simultanément).

---

## 2. Arborescence Monorepo

```
stockprov2/
├── apps/
│   ├── web/                          ← Next.js 15 App Router (Cloud SaaS)
│   │   ├── app/
│   │   │   ├── (auth)/               ← /login, /register, /forgot-password
│   │   │   ├── (dashboard)/          ← layout protégé, filtré par tenant
│   │   │   │   ├── produits/
│   │   │   │   ├── stock/
│   │   │   │   ├── fournisseurs/
│   │   │   │   ├── factures/
│   │   │   │   ├── rapports/
│   │   │   │   ├── utilisateurs/
│   │   │   │   ├── magasins/
│   │   │   │   └── parametres/
│   │   │   └── api/
│   │   │       ├── auth/             ← NextAuth.js v5 routes
│   │   │       ├── webhooks/stripe/  ← Stripe webhooks (signature vérifiée)
│   │   │       └── v1/               ← API publique REST (plan Entreprise)
│   │   ├── components/               ← Composants spécifiques Cloud
│   │   ├── lib/
│   │   │   ├── auth.ts               ← Config NextAuth v5
│   │   │   ├── stripe.ts             ← Client Stripe
│   │   │   └── email.ts              ← Client Resend
│   │   ├── middleware.ts             ← Auth guard + tenant resolution
│   │   └── next.config.ts
│   │
│   └── desktop/                      ← Electron shell
│       ├── electron/
│       │   ├── main.ts               ← Main process (démarre le serveur Next.js)
│       │   ├── preload.ts            ← contextBridge (IPC sécurisé)
│       │   └── updater.ts            ← Auto-update signé (electron-updater)
│       ├── app/                      ← Pages Next.js (fork de apps/web, sans Stripe)
│       ├── prisma/
│       │   └── schema.prisma         ← Provider SQLite (Desktop uniquement)
│       ├── electron-builder.yml      ← Config packaging + NSIS installer
│       └── package.json
│
├── packages/
│   ├── core/                         ← @stockprov2/core
│   │   ├── business/
│   │   │   ├── stock.ts              ← Logique mouvement de stock (pure, sans Prisma)
│   │   │   ├── invoice.ts            ← Calcul HT/TVA/TTC, numérotation séquentielle
│   │   │   ├── alerts.ts             ← Détection stock critique
│   │   │   └── licensing.ts          ← Vérification licence Desktop (HMAC)
│   │   ├── validations/
│   │   │   ├── product.schema.ts     ← Zod schemas produit
│   │   │   ├── invoice.schema.ts     ← Zod schemas facture
│   │   │   ├── user.schema.ts        ← Zod schemas utilisateur
│   │   │   └── stock.schema.ts       ← Zod schemas mouvement
│   │   ├── types/
│   │   │   ├── entities.ts           ← Types partagés (Product, Invoice, User…)
│   │   │   ├── plans.ts              ← Plan, Feature, UserRole
│   │   │   └── result.ts             ← Result<T, E> (erreurs typées)
│   │   └── errors/
│   │       └── index.ts              ← DomainError, ValidationError, NotFoundError…
│   │
│   ├── db/                           ← @stockprov2/db
│   │   ├── prisma/
│   │   │   ├── schema.prisma         ← Provider PostgreSQL (Cloud)
│   │   │   ├── migrations/           ← Migrations versionnées (jamais db push en prod)
│   │   │   └── seed.ts               ← Données de test
│   │   ├── client.ts                 ← Prisma singleton + logs pino
│   │   └── scoped.ts                 ← createScopedClient(tenantId) — injection auto tenantId
│   │
│   ├── ui/                           ← @stockprov2/ui
│   │   ├── components/               ← shadcn/ui + composants métier partagés
│   │   │   ├── data-table/
│   │   │   ├── currency-input/       ← Input MAD avec formatage 1 234,56 DH
│   │   │   ├── tva-badge/            ← Badge taux TVA coloré
│   │   │   └── stock-badge/          ← Badge stock OK / alerte / rupture
│   │   └── tailwind.config.ts        ← Config Tailwind partagée
│   │
│   └── config/                       ← @stockprov2/config
│       ├── env.cloud.ts              ← Zod validation env vars Cloud
│       ├── env.desktop.ts            ← Zod validation env vars Desktop
│       ├── features.ts               ← canUseFeature(plan, feature)
│       └── plans.ts                  ← Limites par plan (FREE/PRO/ENTERPRISE/DESKTOP)
│
├── docs/
│   ├── ARCHITECTURE.md               ← Ce fichier
│   ├── ROADMAP.md
│   ├── CHANGELOG.md
│   ├── DEPLOYMENT.md
│   └── TODO.md
│
├── .github/
│   └── workflows/
│       ├── ci.yml                    ← Tests + lint + npm audit
│       └── release-desktop.yml       ← Build Electron + publish GitHub Releases
│
├── turbo.json
├── package.json                      ← npm workspaces
├── .env.example
└── .gitignore
```

---

## 3. Stack Technique (versions exactes)

### Infrastructure commune
| Composant | Version | Rôle |
|-----------|---------|------|
| Node.js | 20.x LTS | Runtime |
| TypeScript | 5.5.x | Langage (`strict: true`) |
| Turborepo | 2.x | Monorepo + cache de build |
| npm | 10.x | Gestionnaire de paquets |
| Vitest | 2.x | Tests unitaires |

### Cloud — `apps/web`
| Composant | Version | Rôle |
|-----------|---------|------|
| Next.js | 15.x | Framework full-stack (App Router) |
| React | 19.x | UI |
| NextAuth.js | 5.x | Auth (Google OAuth + credentials) |
| Prisma | 5.x | ORM PostgreSQL |
| Stripe Node SDK | 14.x | Paiements + abonnements + webhooks |
| Resend | 3.x | Emails transactionnels |
| Pino | 9.x | Logs structurés (sans PII) |
| Zod | 3.x | Validation inputs + env vars |
| Upstash Redis (REST SDK) | latest | Rate limiting /login, /register, /forgot-password |
| Sentry | 8.x | Monitoring erreurs |
| Tailwind CSS | 3.x | Styles |
| shadcn/ui | latest | Composants UI |
| React Hook Form | 7.x | Formulaires |
| Recharts | 2.x | Graphiques dashboard |

### Desktop — `apps/desktop`
| Composant | Version | Rôle |
|-----------|---------|------|
| Electron | 31.x | Shell desktop |
| Prisma | 5.x | ORM SQLite |
| better-sqlite3 | 9.x | Driver SQLite natif (perf, synchrone) |
| electron-updater | 6.x | Auto-update signé |
| electron-builder | 24.x | Packaging + NSIS installer Windows |
| electron-store | 8.x | Stockage local chiffré (JWT licence) |

### Tests
| Composant | Version | Rôle |
|-----------|---------|------|
| Vitest | 2.x | Tests unitaires + intégration |
| @testing-library/react | 16.x | Tests composants |
| Playwright | 1.x | Tests E2E Cloud |

### Hébergement (phase test)
| Service | Tier | Rôle |
|---------|------|------|
| Vercel | Hobby (gratuit) | Hosting Cloud |
| Neon | Free tier | PostgreSQL Cloud |
| Resend | Free tier (100 emails/jour) | Emails |
| Sentry | Free tier | Erreurs |
| Stripe | Mode test | Paiements |

---

## 4. Modèle de Données

### Conventions globales

| Règle | Valeur | Raison |
|-------|--------|--------|
| IDs | `cuid()` | URL-safe, lisibles, pas d'UUID overhead |
| Money | `Int` (centimes MAD) | `99,00 DH = 9900` — compatible SQLite (pas de Decimal) |
| Enums | `String` en DB + Zod | SQLite ne supporte pas les enums natifs Prisma |
| JSON | `String` + `JSON.parse/stringify` | SQLite ne supporte pas le type Json |
| Soft-delete | `deletedAt DateTime?` | Sur Tenant, User, Product, Supplier |
| Timestamps | `createdAt` + `updatedAt` | Toutes les entités |
| Argent affiché | `1 234,56 DH` | Format marocain (espace insécable + virgule décimale) |

### Diagramme Entités-Relations

```
Tenant ──(1:N)── User
Tenant ──(1:N)── Store (Magasin/Dépôt)
Tenant ──(1:N)── Category
Tenant ──(1:N)── Supplier
Tenant ──(1:N)── Product ─────(N:1)── Category
                         └────(N:1)── Supplier
Tenant ──(1:N)── StockLevel ──(N:1)── Product
                            └─(N:1)── Store
Tenant ──(1:N)── StockMovement ─(N:1)── Product
                               ├(N:1)── Store
                               └(N:1)── User
Tenant ──(1:N)── Invoice ──(1:N)── InvoiceLine ─(N:1)── Product
Tenant ──(1:1)── InvoiceSequence (par année)
Tenant ──(1:N)── Alert ────(N:1)── Product
Tenant ──(1:N)── AuditLog ─(N:1)── User
Tenant ──(1:1)── Subscription (Cloud uniquement)

Cloud uniquement : ProcessedStripeEvent (idempotence Stripe)
Cloud uniquement : License (activation Desktop, géré côté serveur)
Desktop uniquement : LocalLicense (JWT stocké localement dans electron-store)
```

### Schéma Prisma Complet (PostgreSQL — source de vérité)

```prisma
// packages/db/prisma/schema.prisma
// IMPORTANT : provider = "postgresql" ici.
// Desktop : apps/desktop/prisma/schema.prisma (provider = "sqlite", modèles identiques)

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ── TENANT ───────────────────────────────────────────────────────────────────

model Tenant {
  id                String    @id @default(cuid())
  name              String
  slug              String    @unique
  ice               String?
  rc                String?
  identifiantFiscal String?
  cnss              String?
  patente           String?
  address           String?
  phone             String?
  email             String?
  logoUrl           String?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  deletedAt         DateTime?

  users            User[]
  stores           Store[]
  categories       Category[]
  suppliers        Supplier[]
  products         Product[]
  stockLevels      StockLevel[]
  stockMovements   StockMovement[]
  invoices         Invoice[]
  invoiceSequences InvoiceSequence[]
  alerts           Alert[]
  auditLogs        AuditLog[]
  subscription     Subscription?
}

// ── USER ─────────────────────────────────────────────────────────────────────

model User {
  id           String    @id @default(cuid())
  tenantId     String
  tenant       Tenant    @relation(fields: [tenantId], references: [id])
  name         String
  email        String
  passwordHash String?   // null si Google OAuth
  role         String    // ADMIN | MANAGER | EMPLOYEE | DIRECTOR
  googleId     String?
  avatar       String?
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  deletedAt    DateTime?

  stockMovements StockMovement[]
  auditLogs      AuditLog[]
  invoices       Invoice[]

  @@unique([tenantId, email])
  @@index([tenantId])
}

// ── STORE (MAGASIN / DÉPÔT) ──────────────────────────────────────────────────

model Store {
  id        String   @id @default(cuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  name      String
  address   String?
  isDefault Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  stockLevels    StockLevel[]
  stockMovements StockMovement[]
  invoices       Invoice[]

  @@index([tenantId])
}

// ── CATEGORY ─────────────────────────────────────────────────────────────────

model Category {
  id          String   @id @default(cuid())
  tenantId    String
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  name        String
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  products Product[]

  @@index([tenantId])
}

// ── SUPPLIER (FOURNISSEUR) ────────────────────────────────────────────────────

model Supplier {
  id        String    @id @default(cuid())
  tenantId  String
  tenant    Tenant    @relation(fields: [tenantId], references: [id])
  name      String
  email     String?
  phone     String?
  address   String?
  ice       String?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  products Product[]

  @@index([tenantId])
}

// ── PRODUCT ───────────────────────────────────────────────────────────────────

model Product {
  id          String    @id @default(cuid())
  tenantId    String
  tenant      Tenant    @relation(fields: [tenantId], references: [id])
  categoryId  String?
  category    Category? @relation(fields: [categoryId], references: [id])
  supplierId  String?
  supplier    Supplier? @relation(fields: [supplierId], references: [id])
  name        String
  sku         String?
  barcode     String?
  description String?
  unitPrice   Int       // centimes MAD
  costPrice   Int?      // centimes MAD (prix d'achat)
  tauxTva     Int       // 0 | 7 | 10 | 14 | 20
  stockMin    Int       @default(0)
  imageUrl    String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?

  stockLevels    StockLevel[]
  stockMovements StockMovement[]
  invoiceLines   InvoiceLine[]
  alerts         Alert[]

  @@unique([tenantId, sku])
  @@index([tenantId])
  @@index([tenantId, barcode])
}

// ── STOCK LEVEL (STOCK COURANT) ───────────────────────────────────────────────

model StockLevel {
  id        String   @id @default(cuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  storeId   String
  store     Store    @relation(fields: [storeId], references: [id])
  quantity  Int      @default(0)
  updatedAt DateTime @updatedAt

  @@unique([tenantId, productId, storeId])
  @@index([tenantId])
}

// ── STOCK MOVEMENT ────────────────────────────────────────────────────────────

model StockMovement {
  id        String   @id @default(cuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  storeId   String
  store     Store    @relation(fields: [storeId], references: [id])
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  type      String   // IN | OUT | ADJUSTMENT | TRANSFER_IN | TRANSFER_OUT
  quantity  Int      // toujours positif, le type détermine la direction
  unitCost  Int?     // centimes MAD (pour les entrées)
  reference String?  // numéro BC, numéro facture, etc.
  note      String?
  createdAt DateTime @default(now())

  @@index([tenantId])
  @@index([tenantId, productId])
  @@index([tenantId, createdAt])
}

// ── INVOICE (FACTURE) ─────────────────────────────────────────────────────────

model Invoice {
  id            String    @id @default(cuid())
  tenantId      String
  tenant        Tenant    @relation(fields: [tenantId], references: [id])
  storeId       String?
  store         Store?    @relation(fields: [storeId], references: [id])
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  number        String    // FAC-2026-00001 (unique par tenant)
  year          Int
  status        String    // DRAFT | ISSUED | PAID | CANCELLED
  clientName    String
  clientEmail   String?
  clientPhone   String?
  clientAddress String?
  clientIce     String?
  subtotalHt    Int       // centimes MAD
  totalTva      Int       // centimes MAD
  totalTtc      Int       // centimes MAD
  notes         String?
  issuedAt      DateTime?
  dueAt         DateTime?
  paidAt        DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  lines InvoiceLine[]

  @@unique([tenantId, number])
  @@index([tenantId])
  @@index([tenantId, year])
  @@index([tenantId, status])
}

model InvoiceLine {
  id          String   @id @default(cuid())
  invoiceId   String
  invoice     Invoice  @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  productId   String?
  description String
  quantity    Int      // négatif pour avoir comptable
  unitPrice   Int      // centimes MAD HT
  tauxTva     Int      // snapshot du taux au moment de la facturation
  totalHt     Int      // quantity * unitPrice
  totalTva    Int      // |totalHt| * tauxTva / 100 (signe suit quantity)
  totalTtc    Int      // totalHt + totalTva

  @@index([invoiceId])
}

// Séquence de numérotation par tenant/année (obligation légale marocaine)
model InvoiceSequence {
  id         String @id @default(cuid())
  tenantId   String
  tenant     Tenant @relation(fields: [tenantId], references: [id])
  year       Int
  lastNumber Int    @default(0)

  @@unique([tenantId, year])
}

// ── ALERT ─────────────────────────────────────────────────────────────────────

model Alert {
  id        String   @id @default(cuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  storeId   String?
  type      String   // LOW_STOCK | OUT_OF_STOCK
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([tenantId])
  @@index([tenantId, isRead])
}

// ── AUDIT LOG ─────────────────────────────────────────────────────────────────

model AuditLog {
  id        String   @id @default(cuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  userId    String?
  user      User?    @relation(fields: [userId], references: [id])
  action    String   // LOGIN | LOGOUT | CREATE | UPDATE | DELETE | EXPORT | PLAN_CHANGE
  entity    String?  // "Product" | "User" | "Invoice" | "StockMovement"…
  entityId  String?
  oldData   String?  // JSON sérialisé (String pour compat SQLite)
  newData   String?
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())

  @@index([tenantId])
  @@index([tenantId, entity])
  @@index([tenantId, createdAt])
}

// ── SUBSCRIPTION (CLOUD UNIQUEMENT) ──────────────────────────────────────────

model Subscription {
  id                   String    @id @default(cuid())
  tenantId             String    @unique
  tenant               Tenant    @relation(fields: [tenantId], references: [id])
  plan                 String    // FREE | PRO | ENTERPRISE
  status               String    // ACTIVE | CANCELLED | PAST_DUE
  stripeCustomerId     String?
  stripeSubscriptionId String?
  currentPeriodStart   DateTime?
  currentPeriodEnd     DateTime?
  cancelAtPeriodEnd    Boolean   @default(false)
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt
}

// Idempotence Stripe webhooks
model ProcessedStripeEvent {
  id          String   @id // = Stripe event ID (ex: evt_xxx)
  type        String
  processedAt DateTime @default(now())
}

// ── LICENSE DESKTOP (CLOUD UNIQUEMENT — géré côté serveur) ───────────────────

model License {
  id                String    @id @default(cuid())
  licenseKey        String    @unique // HMAC-SHA256, format: XXXX-XXXX-XXXX-XXXX
  machineId         String?   // SHA256(CPU-ID + MAC + hostname), lié à l'activation
  plan              String    // DESKTOP_PRO | DESKTOP_ENTERPRISE
  activatedAt       DateTime?
  maintenanceEndsAt DateTime? // null = licence lifetime sans maintenance
  isRevoked         Boolean   @default(false)
  revokedReason     String?
  email             String?   // email de l'acheteur (pour support)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
}
```

### Différences SQLite (Desktop)

Le schéma Desktop (`apps/desktop/prisma/schema.prisma`) est **identique** au schéma PostgreSQL ci-dessus, avec uniquement ces changements :

```prisma
// Remplacer le datasource block :
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL") // file:./stockprov2.db
}

// Retirer les modèles Cloud-only :
// - Subscription
// - ProcessedStripeEvent
// - License

// Ajouter les modèles Desktop-only :
model LocalLicense {
  id               String   @id @default("singleton")
  licenseKey       String
  machineId        String
  plan             String
  jwtToken         String   // JWT signé par le serveur Cloud
  jwtExpiresAt     DateTime
  activatedAt      DateTime
  lastVerifiedAt   DateTime
}

model LocalSettings {
  id        String @id @default("singleton")
  theme     String @default("light")
  language  String @default("fr")
}
```

Un script CI compare les deux schémas et échoue si un modèle partagé diverge.

---

## 5. Stratégie Multi-tenancy

### Pattern choisi : Row-Level Security + Middleware Prisma

**Couche 1 — Middleware Prisma (`packages/db/src/scoped.ts`)**

```typescript
// Chaque requête Prisma injecte automatiquement tenantId
export function createScopedClient(tenantId: string) {
  return prisma.$extends({
    query: {
      $allModels: {
        async findMany({ args, query }) {
          args.where = { ...args.where, tenantId }
          return query(args)
        },
        async findFirst({ args, query }) {
          args.where = { ...args.where, tenantId }
          return query(args)
        },
        async create({ args, query }) {
          args.data = { ...args.data, tenantId }
          return query(args)
        },
        async update({ args, query }) {
          args.where = { ...args.where, tenantId }
          return query(args)
        },
        async delete({ args, query }) {
          args.where = { ...args.where, tenantId }
          return query(args)
        },
        async count({ args, query }) {
          args.where = { ...args.where, tenantId }
          return query(args)
        },
      },
    },
  })
}
// Usage dans un Server Action :
// const db = createScopedClient(session.user.tenantId)
// const products = await db.product.findMany() // tenantId injecté automatiquement
```

**Couche 2 — PostgreSQL Row-Level Security (défense en profondeur)**

```sql
-- Activé sur chaque table lors de la migration initiale
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "Product"
  USING (tenant_id = current_setting('app.tenant_id')::text);
-- Répété pour toutes les tables avec tenantId
```

**Couche 3 — Tests automatisés d'isolation (CI obligatoire)**

Un test Vitest crée deux tenants (A et B), insère des données pour chacun, puis vérifie qu'une requête scopée au tenant A ne retourne JAMAIS les données du tenant B. Ce test est bloquant en CI.

### Résolution du tenant dans Next.js

```
Request → middleware.ts → session JWT → session.user.tenantId
                                              ↓
                                   createScopedClient(tenantId)
                                              ↓
                                   Server Action / Route Handler
```

Le `tenantId` n'est jamais pris du client — uniquement du JWT de session côté serveur.

---

## 6. Stratégie Offline vs Online

### Deux produits indépendants (Scénario A confirmé)

```
Cloud SaaS                           Desktop (Offline)
─────────────────────────            ─────────────────────────
Next.js sur Vercel                   Electron sur machine locale
PostgreSQL sur Neon                  SQLite sur disque client
Auth via NextAuth.js                 Auth locale (bcryptjs)
Plans via Stripe                     Licence activée une fois
Multi-tenant                         Single-tenant (1 société)
Internet requis                      Internet requis uniquement pour :
                                       - Activation initiale de licence
                                       - Renouvellement JWT (≤ 30 j grace period)
                                       - Vérification mises à jour (optionnel)
```

### Logique métier partagée

Les packages `@stockprov2/core` et `@stockprov2/ui` sont **100 % réutilisés** dans les deux produits. La couche DB est la seule différence.

```
packages/core/business/stock.ts
  ↑ utilisé par
  ├── apps/web/app/(dashboard)/stock/     (Cloud — appelle createScopedClient)
  └── apps/desktop/app/(dashboard)/stock/ (Desktop — appelle Prisma SQLite direct)
```

---

## 7. Schéma de Licensing Desktop

### Flow d'activation

```
1. Achat en ligne (Stripe Checkout → webhook)
   └── Génère licenseKey = HMAC-SHA256(secret + orderId)
   └── Envoie licenseKey par email (Resend)
   └── Stocke en DB Cloud (model License)

2. Installation locale
   └── User lance l'app → écran d'activation

3. Activation (requiert internet une seule fois)
   └── App calcule machineId = SHA256(CPU-ID + MAC-address + hostname)
   └── POST /api/licenses/activate { licenseKey, machineId }
   └── Serveur vérifie : clé valide, non révoquée, machineId non déjà lié
   └── Serveur stocke machineId, retourne JWT signé (RS256, exp 365j)
   └── App stocke JWT dans electron-store (chiffré AES-256)

4. Lancements suivants (100% offline)
   └── App lit JWT depuis electron-store
   └── Vérifie signature JWT localement (clé publique embarquée)
   └── Si JWT valide → accès autorisé
   └── Si JWT expiré → grace period 30 jours (affiche avertissement)
   └── Si grace period dépassée → requiert reconnexion serveur

5. Renouvellement JWT (silencieux, en arrière-plan)
   └── 30 jours avant expiration, l'app tente un renouvellement
   └── POST /api/licenses/renew { licenseKey, machineId }
   └── Serveur vérifie machine non révoquée → nouveau JWT

6. Mises à jour
   └── electron-updater vérifie /releases sur le serveur Cloud
   └── Package signé avec certificat code-signing
   └── Signature vérifiée avant installation (anti-supply-chain)
```

### Anti-piratage raisonnable

| Mesure | Niveau | Implémentation |
|--------|--------|----------------|
| Machine-binding | Fort | machineId = SHA256(hardware fingerprint) |
| JWT signé RS256 | Fort | Clé privée côté serveur uniquement |
| Grace period 30j | Modéré | Bloque si pas de renouvellement réseau |
| Révocation centralisée | Fort | `isRevoked = true` côté serveur |
| Mises à jour signées | Fort | electron-builder + certificat |
| Obfuscation binaire | Faible | Non implémenté (YAGNI pour PME maroc) |

---

## 8. Matrice des Fonctionnalités

| Feature | Gratuit (0 DH) | Pro (99 DH/mois) | Entreprise (299 DH/mois) | Desktop (299 DH one-time) |
|---------|:--------------:|:----------------:|:------------------------:|:-------------------------:|
| Produits | 100 max | Illimité | Illimité | Illimité |
| Utilisateurs | 1 | Illimité | Illimité | Illimité (locaux) |
| Magasins | 1 | 1 | Illimité | Illimité (locaux) |
| Dashboard avancé | — | ✓ | ✓ | ✓ |
| Export PDF/Excel | — | ✓ | ✓ | ✓ |
| Historique complet | — | ✓ | ✓ | ✓ |
| Backups auto | — | ✓ | ✓ | Manuel |
| Rôles granulaires | — | Basique | Granulaires | Granulaires |
| Multi-magasins | — | — | ✓ | ✓ |
| Rapports avancés | — | — | ✓ | ✓ |
| API publique REST | — | — | ✓ | — |
| Support prioritaire | — | — | ✓ | — |
| Mises à jour | N/A | Auto (SaaS) | Auto (SaaS) | 99 DH/an optionnel |

### Implémentation du gating (`packages/config/features.ts`)

```typescript
export type Plan = 'FREE' | 'PRO' | 'ENTERPRISE' | 'DESKTOP'

export type Feature =
  | 'unlimited_products' | 'multi_users' | 'multi_stores'
  | 'export_pdf' | 'export_excel' | 'advanced_dashboard'
  | 'movement_history' | 'auto_backup' | 'granular_roles'
  | 'advanced_reports' | 'public_api' | 'priority_support'

const FEATURES_BY_PLAN: Record<Plan, Feature[]> = {
  FREE: [],
  PRO: ['unlimited_products', 'multi_users', 'export_pdf', 'export_excel',
        'advanced_dashboard', 'movement_history', 'auto_backup'],
  ENTERPRISE: ['unlimited_products', 'multi_users', 'multi_stores', 'export_pdf',
               'export_excel', 'advanced_dashboard', 'movement_history', 'auto_backup',
               'granular_roles', 'advanced_reports', 'public_api', 'priority_support'],
  DESKTOP:    ['unlimited_products', 'multi_users', 'multi_stores', 'export_pdf',
               'export_excel', 'advanced_dashboard', 'movement_history',
               'granular_roles', 'advanced_reports'],
}

export const PLAN_LIMITS: Record<Plan, { products: number; users: number; stores: number }> = {
  FREE:       { products: 100,      users: 1,        stores: 1        },
  PRO:        { products: Infinity, users: Infinity,  stores: 1        },
  ENTERPRISE: { products: Infinity, users: Infinity,  stores: Infinity },
  DESKTOP:    { products: Infinity, users: Infinity,  stores: Infinity },
}

export function canUseFeature(plan: Plan, feature: Feature): boolean {
  return FEATURES_BY_PLAN[plan].includes(feature)
}
```

---

## 9. Modèle de Menace

### Acteurs malveillants identifiés

| # | Menace | Criticité | Mitigation |
|---|--------|-----------|-----------|
| T1 | Cross-tenant data leak (oubli tenantId) | **CRITIQUE** | Middleware Prisma + RLS PG + tests d'isolation CI |
| T2 | Elevation de privilèges (manipulation JWT plan) | **ÉLEVÉ** | Plan lu depuis DB uniquement, jamais depuis le client |
| T3 | Faux webhook Stripe (upgrade plan gratuit) | **ÉLEVÉ** | Vérification signature HMAC obligatoire + idempotence |
| T4 | Injection SQL via input non validé | **ÉLEVÉ** | Prisma ORM exclusivement, `$queryRawUnsafe` interdit, Zod sur 100% des inputs |
| T5 | Brute force /login + énumération emails | **MOYEN** | Rate limiting Upstash + réponse identique email connu/inconnu |
| T6 | Piratage licence Desktop (partage de clé) | **MOYEN** | Machine-binding HMAC + JWT signé RS256 + révocation centralisée |
| T7 | Export non autorisé (plan Gratuit) | **MOYEN** | canUseFeature() vérifié côté serveur avant chaque export |
| T8 | Attaque supply-chain mise à jour Desktop | **MOYEN** | electron-updater + package signé (code-signing certificate) |
| T9 | Fuite de secrets dans les logs | **MOYEN** | Filtre pino (pas de passwordHash, tokens, numéros de carte) |
| T10 | XSS via données utilisateur affichées | **MOYEN** | Pas de dangerouslySetInnerHTML sans DOMPurify, React échappe par défaut |
| T11 | Upload de fichier malveillant (logos) | **FAIBLE** | Validation type MIME + magic bytes + taille max |
| T12 | CSRF sur Server Actions | **FAIBLE** | Next.js 15 inclut la protection CSRF nativement |

### Headers HTTP (configurés Phase 1 dans `next.config.ts`)

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://api.stripe.com
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

---

## 10. Risques Techniques + Mitigation

| Risque | Probabilité | Impact | Mitigation |
|--------|-------------|--------|------------|
| Dépassement Neon free tier (stockage) | Moyen | Faible | Monitorer, migration Neon paid = 19$/mois |
| Vercel Hobby limits (timeout 10s) | Moyen | Moyen | Découper les exports lourds en jobs async |
| Prisma SQLite ≠ PostgreSQL en comportement | Faible | Élevé | Tests CI sur les deux providers pour la logique critique |
| Electron + Next.js standalone : perf démarrage | Moyen | Moyen | Next.js `output: 'standalone'`, lazy loading des pages |
| Séquence factures : race condition sous charge | Faible | Élevé | Transaction Prisma + `FOR UPDATE` sur InvoiceSequence |
| Stripe : webhooks hors ordre | Moyen | Élevé | Table ProcessedStripeEvent + état-machine robuste Subscription |
| Licence Desktop : hardware change (VM, SSD) | Moyen | Moyen | Tolérance à 1 composant changé sur 3 dans le machineId |
| Loi 09-08 Maroc : rétention 10 ans | Faible | Élevé | AuditLog en DB + politique de backup chiffrée documentée |

---

## 11. Architecture Decision Records (ADR)

### ADR-001 : Monorepo Turborepo

**Décision :** Turborepo avec npm workspaces.
**Alternatives considérées :** nx, Lerna, yarn workspaces.
**Raison :** Cache de build incrémental natif, pipeline CI simple, pas de lock-in, compatibilité npm.

### ADR-002 : Multi-tenancy Row-Level (pas schema-per-tenant)

**Décision :** `tenantId` sur chaque table + RLS PostgreSQL.
**Alternatives considérées :** Schema PostgreSQL par tenant.
**Raison :** 1 seule base de données = compatible Neon free tier. Schema-per-tenant = N migrations à exécuter simultanément. La complexité est gérée par le middleware Prisma.

### ADR-003 : Un seul schéma Prisma (adapté PostgreSQL/SQLite)

**Décision :** Deux fichiers `schema.prisma` (un par provider) avec modèles identiques, divergences limitées au bloc `datasource` et aux modèles Cloud/Desktop-only. CI vérifie la cohérence.
**Alternatives considérées :** Schéma unique avec provider env var (non supporté par Prisma).
**Raison :** Zéro duplication de la logique métier. Les types partagés sont dans `packages/core/types/`.

### ADR-004 : Money = Int (centimes) partout

**Décision :** Tous les montants sont stockés en centimes `Int`. `99,00 DH = 9900`.
**Alternatives considérées :** `Decimal` Prisma (non supporté SQLite), `Float` (imprécis).
**Raison :** Compatibilité PostgreSQL ET SQLite. Zéro erreur d'arrondi sur les calculs TVA.

### ADR-005 : Desktop = Electron + Next.js standalone

**Décision :** Le main process Electron démarre un serveur Next.js standalone en local.
**Alternatives considérées :** Tauri (Rust, binaire léger), Next.js export statique (sans API routes).
**Raison :** Expérience équipe sur Electron (FactuPro, MediCab). Next.js standalone = serveur API local = mêmes Server Actions que le Cloud.

### ADR-006 : Desktop 100% offline, pas de sync

**Décision :** Produits indépendants sans synchronisation.
**Alternatives considérées :** Sync bidirectionnelle Cloud ↔ Desktop, Desktop comme client lourd du Cloud.
**Raison :** La sync est un projet en soi (conflits, CRDT, résolution). Les clients PME qui veulent du Desktop veulent de l'indépendance réseau totale. La complexité n'est pas justifiée.

### ADR-007 : Freemium permanent (pas de trial)

**Décision :** Plan Gratuit = 100 produits / 1 utilisateur à vie.
**Raison :** Virality en PME marocaine. Les upgrades sont déclenchés par les limites fonctionnelles, pas par une expiration.

### ADR-008 : Auth Cloud = NextAuth.js v5 (credentials + Google)

**Décision :** NextAuth.js v5 avec bcryptjs pour les mots de passe.
**Alternatives considérées :** Clerk (payant), Auth0 (payant), Lucia auth.
**Raison :** NextAuth v5 est natif Next.js App Router. bcryptjs = pure JS, pas de recompilation native (important pour Electron aussi).

### ADR-009 : Emails = Resend

**Décision :** Resend avec React Email templates.
**Alternatives considérées :** SendGrid, Mailgun, Nodemailer.
**Raison :** Free tier 100 emails/jour (suffisant phase test), SDK TypeScript natif, templates en JSX (réutilise React).

### ADR-010 : Logs structurés = Pino (pas console.log)

**Décision :** Pino avec filtre des champs sensibles (passwordHash, tokens, stripeKey).
**Raison :** Obligation légale (pas de secrets dans les logs), performances (Pino = le logger Node.js le plus rapide), structuré = requêtable dans Sentry/Axiom.
