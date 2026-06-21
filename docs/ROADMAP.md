# StockProV2 — Roadmap de Livraison

**Version :** 1.0.0
**Date :** 2026-06-21
**Statut :** Phase 0 validée

> Chaque phase se termine par un **build testable**. La phase suivante ne démarre
> qu'après **validation explicite** ("go" ou équivalent).

---

## Phase 1 — Foundation

**Objectif :** Monorepo opérationnel, auth fonctionnelle, DB migrée, sécurité de base en place.
Un utilisateur peut s'inscrire, se connecter, et voir un dashboard vide. Rien de plus.

### Livrables

- [ ] Monorepo Turborepo (`packages/core`, `packages/db`, `packages/ui`, `packages/config`)
- [ ] Next.js 15 App Router configuré (`apps/web`)
- [ ] TypeScript strict sur tous les packages
- [ ] Validation Zod des env vars au démarrage (`packages/config/env.cloud.ts`)
- [ ] Prisma schema initial + migration `0001_init` (toutes les tables)
- [ ] NextAuth.js v5 : credentials (email/password bcryptjs) + Google OAuth
- [ ] Tenant créé automatiquement au premier signup (slug unique)
- [ ] Middleware Next.js : redirect /login si non authentifié
- [ ] Layout dashboard avec sidebar (shadcn/ui, Tailwind)
- [ ] Headers HTTP sécurité (CSP, HSTS, X-Frame-Options, etc.) dans `next.config.ts`
- [ ] Logs structurés Pino (filtre PII)
- [ ] Emails Phase 1 : confirmation inscription, reset password, bienvenue (Resend)
- [ ] `.env.example` complet et documenté
- [ ] `README.md` : setup local en < 10 min (clone → npm install → migrate → dev)

### Commandes de test

```bash
# Setup complet
git clone ... && cd stockprov2
npm install
cp .env.example .env.local  # remplir les vars
npm run db:migrate
npm run db:seed
npm run dev  # http://localhost:3000

# Tests
npm run test              # Vitest (packages/core + packages/db)
npm run test:isolation    # Test cross-tenant obligatoire
npm run typecheck         # tsc --noEmit sur tous les packages
npm run lint              # ESLint
npm audit --audit-level=high  # Zéro vulnérabilité High/Critical
```

### Non inclus en Phase 1

- Aucune fonctionnalité métier (produits, stock, factures)
- Pas de Stripe, pas de plans
- Pas de 2FA
- Pas de rate limiting (Phase 6 avec Upstash)

---

## Phase 2 — Core Métier (Produits, Catégories, Fournisseurs)

**Objectif :** Un gestionnaire de stock peut créer son catalogue, ses catégories, ses fournisseurs.
Le plan Free est limité à 100 produits (gating actif dès cette phase).

### Livrables

- [ ] CRUD Catégorie (avec tenantId scopé)
- [ ] CRUD Fournisseur (soft-delete, mentions ICE)
- [ ] CRUD Produit (nom, SKU, code-barres, description, prix unitaire, coût, TVA, seuil alerte)
- [ ] Upload image produit (Vercel Blob ou stockage local Desktop)
- [ ] Tableau produits avec filtres (catégorie, fournisseur, stock) + pagination
- [ ] Page détail produit
- [ ] Composants partagés : `<DataTable>`, `<CurrencyInput>`, `<TvaBadge>`
- [ ] Feature gating : limite 100 produits plan FREE (vérifié côté serveur)
- [ ] Zod schemas dans `packages/core/validations/` pour tous les inputs
- [ ] Tests Vitest : logique gating (limite produits, canUseFeature)
- [ ] `CHANGELOG.md` mis à jour

### Commandes de test

```bash
npm run test
# Scénarios manuels :
# - Créer 100 produits en plan FREE → le 101ème est refusé (message clair)
# - Tenter de créer un produit pour un autre tenant → 403
# - SKU dupliqué → erreur claire
```

### Non inclus en Phase 2

- Pas de stock (pas encore de mouvements)
- Pas d'import bulk (Phase 4)
- Pas de scan code-barres (Phase 3)

---

## Phase 3 — Mouvements de Stock + Factures

**Objectif :** Entrées, sorties, ajustements de stock. Facturation avec calcul TVA automatique
et numérotation séquentielle conforme loi marocaine.

### Livrables

**Stock :**
- [ ] Stock initial lors de la création produit (quantité optionnelle)
- [ ] Entrée de stock (IN) : quantité, coût unitaire, référence BC, fournisseur, magasin
- [ ] Sortie de stock (OUT) : quantité, référence, motif, magasin
- [ ] Ajustement d'inventaire (ADJUSTMENT) : corriger la quantité réelle
- [ ] `StockLevel` mis à jour atomiquement avec chaque mouvement (transaction Prisma)
- [ ] Détection alerte stock (< `stockMin`) → création Alert + badge visuel
- [ ] Historique mouvements par produit (filtrable par date, type, magasin)
- [ ] Scan code-barres (via caméra navigateur, `@zxing/browser`)

**Facturation :**
- [ ] Création facture : sélection client, lignes produits, quantités
- [ ] Calcul HT/TVA/TTC automatique (taux par produit, snapshot au moment de la facture)
- [ ] Numérotation séquentielle `FAC-{YYYY}-{00000}` par tenant (transaction + `InvoiceSequence`)
- [ ] Statuts : DRAFT → ISSUED → PAID / CANCELLED
- [ ] Facturation déclenche automatiquement une sortie de stock (type OUT)
- [ ] Avoir comptable : ligne à quantité négative
- [ ] PDF facture avec mentions légales marocaines (ICE, RC, IF, CNSS, Patente, adresse)
- [ ] Tests Vitest : calcul TVA multi-taux, numérotation sans trou, stock atomique

### Commandes de test

```bash
npm run test
# Scénarios manuels :
# - Entrée 50 unités → stock passe à 50
# - Créer facture 10 unités → stock passe à 40, mouvement OUT créé
# - Séquence factures : FAC-2026-00001, FAC-2026-00002 (jamais de trou)
# - Stock sous stockMin → alerte créée
```

### Non inclus en Phase 3

- Pas de transferts inter-magasins (Phase 7)
- Pas d'export PDF/Excel des rapports (Phase 4)
- Pas d'emails automatiques sur stock critique (Phase 6)

---

## Phase 4 — Dashboard + Exports

**Objectif :** Tableau de bord opérationnel avec KPIs et graphiques. Export PDF/Excel
sur tous les rapports (feature Pro+).

### Livrables

**Dashboard :**
- [ ] KPIs en temps réel : valeur totale stock, nb produits, nb mouvements (7j), alertes actives
- [ ] Graphique : évolution stock (30 derniers jours, Recharts)
- [ ] Graphique : top 10 produits par mouvement
- [ ] Graphique : répartition stock par catégorie (pie chart)
- [ ] Liste alertes stock (Low / Out) avec action rapide
- [ ] Filtres par magasin (si plan Entreprise)

**Exports (plan Pro+, gating actif) :**
- [ ] Export Excel : liste produits, historique mouvements, état stock (XLSX)
- [ ] Export PDF : rapport stock, rapport mouvements (jsPDF ou react-pdf)
- [ ] Export Excel factures
- [ ] Audit log : toute action EXPORT enregistrée dans AuditLog

### Commandes de test

```bash
npm run test
# Scénarios manuels :
# - Plan FREE tente export → bouton désactivé + message upgrade
# - Plan PRO exporte 500 mouvements en Excel → fichier correct
# - Dashboard KPIs cohérents avec les données en DB
```

### Non inclus en Phase 4

- Pas de rapports avancés (Phase 8)
- Pas d'envoi de facture par email (Phase 5 ou 6)

---

## Phase 5 — Multi-utilisateurs + Rôles

**Objectif :** Un admin peut inviter des collaborateurs, leur assigner des rôles.
Plan Pro+ uniquement.

### Livrables

- [ ] Invitation par email (lien sécurisé + expiration 48h)
- [ ] Rôles : ADMIN, MANAGER, EMPLOYEE, DIRECTOR
- [ ] Table de permissions par rôle :

| Permission | ADMIN | MANAGER | EMPLOYEE | DIRECTOR |
|-----------|:-----:|:-------:|:--------:|:--------:|
| Voir produits | ✓ | ✓ | ✓ | ✓ |
| Créer/modifier produits | ✓ | ✓ | — | — |
| Entrées/Sorties stock | ✓ | ✓ | ✓ | — |
| Créer factures | ✓ | ✓ | — | — |
| Voir rapports | ✓ | ✓ | — | ✓ |
| Exporter | ✓ | ✓ | — | ✓ |
| Gérer utilisateurs | ✓ | — | — | — |
| Paramètres tenant | ✓ | — | — | — |

- [ ] Helper `checkPermission(user, action)` dans `packages/core/business/`
- [ ] Désactiver/réactiver utilisateur (soft-delete)
- [ ] Page "Mon équipe" : liste utilisateurs, rôles, statut
- [ ] Feature gating : multi-utilisateurs = Pro+ (vérifié à l'invitation)
- [ ] Tests Vitest : permissions par rôle (EMPLOYEE ne peut pas créer une facture)

### Commandes de test

```bash
npm run test
# Scénarios manuels :
# - Inviter un MANAGER → reçoit l'email, active son compte
# - EMPLOYEE tente d'accéder à /factures → 403
# - Plan FREE tente d'inviter un 2ème user → bloqué
```

### Non inclus en Phase 5

- Pas de 2FA (Phase 9 Desktop ou Phase 10)
- Pas de rôles custom (Entreprise, Phase 7)

---

## Phase 6 — Stripe + Plans + Feature Gating

**Objectif :** Monétisation fonctionnelle. Un utilisateur peut s'abonner, upgrader, downgrader.
La source de vérité du plan est toujours la DB, jamais le client.

### Livrables

- [ ] Page Billing : plan actuel, historique paiements, bouton upgrade/downgrade
- [ ] Stripe Checkout Session : création abonnement Pro / Entreprise (MAD)
- [ ] Customer Portal Stripe : gérer abonnement, annuler, télécharger factures Stripe
- [ ] Webhooks Stripe :
  - `checkout.session.completed` → activer plan
  - `invoice.paid` → renouveler période
  - `invoice.payment_failed` → passer en PAST_DUE
  - `customer.subscription.deleted` → revenir en FREE
- [ ] Idempotence : table `ProcessedStripeEvent` (ignorer les doublons)
- [ ] Downgrade gracieux : garde les données, bloque les features en excès
- [ ] Emails transactionnels : upgrade réussi, downgrade confirmé, paiement échoué
- [ ] Rate limiting : `/api/auth/**` via Upstash Redis (10 req/min)
- [ ] Tests Vitest : idempotence webhook, downgrade (pas de perte de données)

### Commandes de test

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
# Simuler : stripe trigger checkout.session.completed
npm run test
# Scénarios manuels :
# - Payer plan PRO → plan actif immédiatement
# - Rejouer le même webhook → ignoré (idempotent)
# - Annuler → FREE après fin de période
```

### Non inclus en Phase 6

- Pas de Stripe pour la version Desktop (achat = webhook côté serveur uniquement)
- Pas de proration automatique (simplification initiale)

---

## Phase 7 — Multi-Magasins (plan Entreprise)

**Objectif :** Un compte Entreprise peut gérer plusieurs magasins/dépôts physiques.
Même entité légale, plusieurs localisations.

### Livrables

- [ ] CRUD Magasin/Dépôt (nom, adresse, magasin par défaut)
- [ ] Stock isolé par magasin (StockLevel par productId + storeId)
- [ ] Transfert inter-magasins (TRANSFER_OUT + TRANSFER_IN dans 1 transaction)
- [ ] Filtres magasin dans produits, mouvements, dashboard
- [ ] Rapports par magasin
- [ ] Facture associée à un magasin (apparaît sur le PDF)
- [ ] Feature gating : multi-magasins = Entreprise uniquement
- [ ] Tests Vitest : transfert atomique (si TRANSFER_IN échoue, TRANSFER_OUT rollback)

### Commandes de test

```bash
npm run test
# Scénarios manuels :
# - Créer 3 magasins → stock indépendant par magasin
# - Transférer 10 unités A→B → stock A - 10, stock B + 10
# - Plan PRO tente de créer un 2ème magasin → bloqué
```

---

## Phase 8 — API Publique REST (plan Entreprise)

**Objectif :** Un développeur peut interroger son compte StockProV2 via API REST.
Clés API gérées par le tenant lui-même.

### Livrables

- [ ] Page "API Keys" : générer, nommer, révoquer des clés
- [ ] Clé stockée hashée en DB (SHA256, jamais en clair après génération)
- [ ] Endpoints v1 (lecture seule pour commencer) :
  - `GET /api/v1/products`
  - `GET /api/v1/products/:id`
  - `GET /api/v1/stock`
  - `GET /api/v1/movements`
  - `GET /api/v1/invoices`
- [ ] Rate limiting par clé API (100 req/min, Upstash)
- [ ] Authentification : `Authorization: Bearer <api_key>`
- [ ] Documentation OpenAPI (Swagger UI sur `/api/v1/docs`)
- [ ] AuditLog : chaque appel API enregistré (clé utilisée, endpoint, IP)
- [ ] Rotation de clé sans downtime (plusieurs clés actives simultanément)
- [ ] Feature gating : API = Entreprise uniquement

### Commandes de test

```bash
# Générer une clé dans l'UI → tester :
curl -H "Authorization: Bearer sk_xxx" https://localhost:3000/api/v1/products
# Tester rate limiting : 101 req/min → 429
# Tester avec clé révoquée → 401
```

---

## Phase 9 — Build Desktop (Electron + Licensing)

**Objectif :** Livrer une version Desktop installable (Windows), 100% offline,
avec système de licensing machine-bound.

### Livrables

**Application Desktop :**
- [ ] Setup `apps/desktop` : Electron 31 + Next.js standalone
- [ ] Main process démarre serveur Next.js local sur port aléatoire
- [ ] Preload IPC sécurisé (contextBridge, pas d'exposition node globals au renderer)
- [ ] Schéma Prisma SQLite Desktop + migration initiale
- [ ] Auth locale (bcryptjs, pas de NextAuth)
- [ ] Features Desktop : tout Entreprise sauf API publique et support prioritaire
- [ ] Script de divergence CI : vérifie que les modèles PG et SQLite sont cohérents

**Licensing :**
- [ ] Endpoint Cloud : `POST /api/licenses/activate` (vérifie clé, lie machineId, retourne JWT RS256)
- [ ] Endpoint Cloud : `POST /api/licenses/renew` (renouvelle JWT si machine non révoquée)
- [ ] Écran d'activation Desktop (première fois)
- [ ] Stockage JWT dans electron-store (chiffré AES-256)
- [ ] Vérification locale JWT à chaque lancement (clé publique embarquée)
- [ ] Grace period 30 jours si JWT expiré sans réseau
- [ ] Interface admin Cloud pour révoquer une licence

**Build & Distribution :**
- [ ] electron-builder + NSIS installer Windows (`.exe`)
- [ ] Auto-update signé (electron-updater + certificat code-signing)
- [ ] GitHub Actions `release-desktop.yml` : build → tag → GitHub Release
- [ ] Tests Vitest : calcul machineId, vérification JWT, grace period

### Commandes de test

```bash
# Build Desktop
cd apps/desktop && npm run build
# Lance l'installeur généré
# Scénarios :
# - Activation avec clé valide → app fonctionne offline
# - Démarrer sans réseau après activation → fonctionne (JWT local)
# - Révoquer clé côté Cloud → après 30j grace period, app bloquée
# - Mise à jour signée → téléchargement + installation automatique
```

### Non inclus en Phase 9

- Pas de build macOS/Linux (Windows d'abord, marché cible)
- Pas de SQLCipher (chiffrement DB SQLite) — YAGNI pour phase initiale
- Pas de sync Cloud (Scénario A définitif)

---

## Phase 10 — Polish, i18n FR/AR, Hardening, Observabilité

**Objectif :** Prêt pour les premiers clients payants réels. Sécurité auditée,
interface complète, monitoring en place.

### Livrables

**Internationalisation :**
- [ ] Interface arabe (RTL) avec Tailwind `dir="rtl"`
- [ ] Police Noto Sans Arabic
- [ ] next-intl pour FR/AR
- [ ] Composants shadcn/ui validés en RTL
- [ ] Format date marocain `jj/mm/aaaa` (fr-MA locale)

**Observabilité :**
- [ ] Sentry intégré (Cloud + Desktop — mode offline-safe)
- [ ] Dashboard Sentry : erreurs, performances
- [ ] Logs Pino → transport Axiom ou Logtail (optionnel)
- [ ] Alertes sur erreurs critiques (CRON Vercel ou Sentry alerts)

**Sécurité & Compliance :**
- [ ] Self-check OWASP Top 10 (checklist documentée dans `/docs/SECURITY_CHECKLIST.md`)
- [ ] `GET /.well-known/security.txt` (contact divulgation responsable)
- [ ] Page Politique de Confidentialité (RGPD + Loi 09-08 marocaine)
- [ ] Backup automatique Neon (vérifier config + test de restauration documenté)
- [ ] Rétention AuditLog : politique de purge après 10 ans
- [ ] `npm audit` bloquant en CI si High/Critical
- [ ] 2FA TOTP optionnel (plan Entreprise) via `otplib`

**Performance :**
- [ ] Bundle analysis (`@next/bundle-analyzer`)
- [ ] Lazy loading des pages lourdes (rapports, dashboard)
- [ ] Images optimisées (next/image partout)
- [ ] Core Web Vitals : LCP < 2.5s, CLS < 0.1

**Documentation finale :**
- [ ] `docs/DEPLOYMENT.md` : setup Vercel + Neon, migration vers domaine custom
- [ ] `docs/SECURITY_CHECKLIST.md`
- [ ] `README.md` final (dev setup, scripts, archi résumée)

### Commandes de test

```bash
npm run test
npm run test:e2e  # Playwright : inscription → produit → facture → export
npm audit --audit-level=high
npm run typecheck
# Lighthouse sur /dashboard → score > 90
```

---

## Résumé des Phases

| Phase | Nom | Durée estimée | Bloquant |
|-------|-----|---------------|---------|
| 0 | Discovery + Architecture | ✅ Terminé | Validation explicite |
| 1 | Foundation (monorepo, auth, DB) | ~3-4 jours | Validation explicite |
| 2 | Core Métier (produits, catégories, fournisseurs) | ~3-4 jours | Validation explicite |
| 3 | Mouvements de Stock + Facturation | ~4-5 jours | Validation explicite |
| 4 | Dashboard + Exports | ~3 jours | Validation explicite |
| 5 | Multi-utilisateurs + Rôles | ~3 jours | Validation explicite |
| 6 | Stripe + Plans + Gating | ~3-4 jours | Validation explicite |
| 7 | Multi-Magasins (Entreprise) | ~2-3 jours | Validation explicite |
| 8 | API Publique REST | ~3 jours | Validation explicite |
| 9 | Desktop Electron + Licensing | ~5-7 jours | Validation explicite |
| 10 | Polish, i18n AR, Hardening | ~4-5 jours | Prêt à livrer |

**Total estimé :** 33-43 jours de développement (hors révisions et ajouts de scope).

> Les estimations sont volontairement prudentes. La vraie vélocité se stabilise
> après la Phase 2 une fois le monorepo bien rodé.
