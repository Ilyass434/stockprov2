# StockProV2 — Changelog

## [Phase 0] — 2026-06-21

### Added
- `docs/ARCHITECTURE.md` : architecture monorepo complète, schéma Prisma, multi-tenancy, licensing Desktop, threat model, 10 ADRs
- `docs/ROADMAP.md` : plan de livraison phasé (Phase 1→10) avec livrables et commandes de test
- `docs/CHANGELOG.md` : ce fichier
- `docs/TODO.md` : liste des éléments à ne pas oublier

### Decisions
- Stack validée : Next.js 15 + Turborepo + PostgreSQL (Cloud) + SQLite (Desktop) + Electron
- Multi-tenancy : row-level + RLS PostgreSQL + middleware Prisma
- Desktop : 100% offline, pas de sync (Scénario A)
- Money : Int (centimes MAD) pour compatibilité SQLite
- Freemium permanent (pas de trial)
- Desktop = Entreprise features sauf API publique et support prioritaire
- i18n arabe RTL : Phase 10

---

## [Phase 1] — 2026-06-21

### Added

#### Infrastructure
- `packages/config/` : validation Zod des variables d'environnement au démarrage, plans & features (`PLAN_LIMITS`, `canUseFeature`, `isWithinLimit`), tarifs en centimes MAD
- `packages/core/` : `Result<T,E>`, erreurs domaine (`AppError`, `NotFoundError`, `UnauthorizedError`, `ForbiddenError`, `ValidationError`, `PlanLimitError`, `ConflictError`), schémas Zod partagés (`registerSchema`, `loginSchema`, `forgotPasswordSchema`, `productSchema`, `paginationSchema`)
- `packages/db/` : schéma Prisma PostgreSQL complet (14 modèles : Tenant, Subscription, User, PasswordReset, Store, Category, Supplier, Product, StockLevel, StockMovement, InvoiceSequence, Invoice, InvoiceLine, Alert, AuditLog, ProcessedStripeEvent, License), client singleton, `createScopedClient(tenantId)` avec filtrage automatique par tenant
- `packages/db/prisma/seed.ts` : données de test marocaines (1 tenant PME, 2 users, 6 catégories, 1 fournisseur, 12 produits construction, niveaux de stock, alertes)

#### Auth (NextAuth v5)
- `apps/web/lib/auth.config.ts` : config légère pour middleware Edge (sans Prisma)
- `apps/web/lib/auth.ts` : config complète (Credentials + Google OAuth), anti-timing attack sur bcrypt, création automatique Tenant+Store+Subscription au premier login Google, `lastLoginAt` mis à jour
- `apps/web/middleware.ts` : protection des routes via JWT (Edge runtime, aucun appel DB)
- `apps/web/app/api/auth/[...nextauth]/route.ts` : handlers NextAuth
- `apps/web/types/next-auth.d.ts` : augmentation de Session/JWT avec `tenantId` et `role`

#### Pages & Actions
- `apps/web/app/(auth)/actions.ts` : Server Actions `loginAction`, `registerAction` (création Tenant+User+Store+AuditLog en transaction), `forgotPasswordAction` — toutes anti-énumération email
- `apps/web/app/(auth)/login/` : page Server Component + `LoginForm` client (`useActionState` React 19), bandeaux d'erreur/succès accessibles
- `apps/web/app/(auth)/register/` : page + `RegisterForm` (4 champs : nom, entreprise, email, mot de passe)

#### Infrastructure transverse
- `apps/web/lib/logger.ts` : Pino structuré, transport pino-pretty en dev, redaction automatique des secrets, champ `service` dans tous les logs
- `apps/web/lib/email.ts` : client Resend avec graceful degradation (log console si pas de clé), templates `sendWelcomeEmail` + `sendPasswordResetEmail`
- `apps/web/package.json` : ajout `next-auth`, `bcryptjs`, `pino`, `resend`, `zod`, `@stockprov2/db|config|core`
- `README.md` : guide setup < 10 min, comptes de test, scripts

### Security
- Credentials : dummy bcrypt hash si user inexistant (anti-timing attack)
- Anti-énumération : même réponse pour email existant ou non (register/forgot-password)
- Transaction atomique création compte : si une étape échoue, tout rollback
- AuditLog créé à l'inscription
- Middleware Edge : validation JWT sans DB (zero latency overhead)
- Schéma Prisma : index sur `deletedAt`, `tenantId`, colonnes de recherche fréquentes

### Decisions
- NextAuth v5 JWT strategy (pas d'adaptateur Prisma) : contrôle total sur tenantId/role dans le token
- `authConfig` séparé en deux fichiers : config légère (Edge) vs config complète (Node.js)
- `createScopedClient` : `@ts-expect-error` ciblés (5 lignes) pour l'API Prisma `$extends $allModels` — justifiés par la sécurité runtime garantie par `TENANTED_MODELS`
- Logger Pino avec transport worker thread (pas de top-level await, compatible CJS Next.js)
