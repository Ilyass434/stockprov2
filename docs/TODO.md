# StockProV2 — TODO

> Éléments identifiés mais intentionnellement hors scope de la phase courante.
> Tout item doit être résolu avant Phase 10 ou explicitement abandonné.

## Sécurité & Compliance

- [ ] SQLCipher pour chiffrement DB SQLite Desktop (si demandé par client)
- [ ] 2FA TOTP pour plan Entreprise (Phase 10)
- [ ] Politique de purge AuditLog après 10 ans (conforme Loi 09-08)
- [ ] Page `/security.txt` (Phase 10)
- [ ] Self-check OWASP Top 10 documenté (Phase 10)
- [ ] Test de restauration backup Neon documenté (Phase 10)

## Fonctionnel

- [ ] Client exonéré de TVA (exportateurs, zones franches) — reporté post-Phase 4 si demandé
- [ ] Numérotation factures : gestion du changement d'année (séquence reset le 1er janvier)
- [ ] Import bulk produits via CSV/Excel — non planifié, à prioriser selon feedback
- [ ] Multi-devises (USD, EUR) — hors scope, StockPro = MAD uniquement
- [ ] Entités légales différentes par magasin — hors scope Phase 1
- [ ] Build macOS/Linux Desktop — post-Phase 9 si demandé
- [ ] Sync Cloud ↔ Desktop — décision architecturale : non (Scénario A définitif)

## Infrastructure

- [ ] Migration Vercel Hobby → Pro quand premier client payant (documenter dans DEPLOYMENT.md)
- [ ] Migration Neon free → Neon paid (15$/mois) quand nécessaire
- [ ] Domaine custom (.ma ou .com) → procédure dans DEPLOYMENT.md
- [ ] Stripe live mode → checklist dans DEPLOYMENT.md
- [ ] Dependabot ou Renovate à activer sur le repo GitHub
- [ ] Code-signing certificate Windows pour le build Desktop

## Performance

- [ ] Export lourd (> 1000 lignes) : passer en job async si Vercel timeout 10s atteint
- [ ] Pagination cursor-based si table > 100k lignes

## Documentation

- [ ] `docs/DEPLOYMENT.md` à compléter après Phase 1 (procédure Vercel + Neon)
- [ ] API publique : documentation OpenAPI Swagger (Phase 8)
