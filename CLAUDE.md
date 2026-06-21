# CLAUDE.md — StockProv2 Rules

## Code Standards
- TypeScript strict, Zod partout
- Server Actions pour mutations
- Auth vérifié à chaque Server Action
- Multi-tenancy : filtre tenantId JAMAIS oublié
- Tests Vitest sur logique critique
- Pas de console.log, logs structurés (pino)

## UI/UX Directives

### Philosophie
StockPro cible PME/TPE marocaines. Interface :
- Professionnelle mais accessible (pas de jargon)
- Rapide à maîtriser (< 2 clics pour trouver un produit)
- Design intemporel, minimaliste
- Données denses, zéro clutter

### Inspirations
Stripe Dashboard, Linear App, Figma.

### Couleurs
- **Primaire** : indigo-600 (#4F46E5)
- **Secondaire** : emerald-500 (#10B981)
- **Erreur** : red-500 (#EF4444)
- **Warning** : amber-500 (#F59E0B)
- **Neutres** : Tailwind slate scale
- **Background** : blanc (light), slate-950 (dark)

**Pas de** : multicolore, gradients, glassmorphism.

### Typo
- Inter ou Geist (headings + body)
- Fira Code / JetBrains Mono (monospace, chiffres)
- 12/14/16/20/32px

### Layout
- Sidebar fixed left (250px, dark slate-900)
- Main content max-width 1200px, padding 24px
- Tables : dense, striping subtil
- Forms : labels clairs, validation inline (Zod errors en rouge)
- Cards : border 1px, shadow-sm, padding 16px
- Spacing : multiples de 4px

### Sensibilité Marocaine
- ❌ Pas de symboles religieux
- Format date : jj/mm/aaaa
- Devise : "1 234,56 DH" (espace avant DH)
- ❌ Drapeaux (codes de langue FR/AR ou texte)
- Images : assets neutres, pas de visages

### À NE PAS faire
❌ Glassmorphism, ombres complexes, animations scroll
❌ Emojis partout
❌ Gradients multicolores
❌ Border-radius excessif (max 8px)
❌ Typo géante, whitespace excessif
❌ Onboarding modals longs
❌ Animations > 1sec

### Accessibilité & Performance
- Contrast ratio 4.5:1 (WCAG AA)
- Dark mode inclus Phase 1 (toggle settings)
- Mobile-first, breakpoints Tailwind standard
- Suspense + Skeleton loading sur listes lourdes
- Toast notifications : discrets, auto-close 3sec

### Pattern Page Standard
1. **Header** : titre + actions principales (New, Import, Export)
2. **Filters** : inputs horizontaux (pas de side panel)
3. **Table/List** : données principales, dense
4. **Footer** : pagination + stats

### Workflow UI par Phase
Tu listes les nouvelles pages/composants, tu me les montres en JSX statique,
j'approuve ou demande ajustements, tu avances. Pas de surprise designs.

## Documentation
- `/docs/CHANGELOG.md` — ce qui a été fait
- `/docs/TODO.md` — ce qui reste
- `/docs/ROADMAP.md` — phases
- `.env.example` — toujours à jour

## Avant chaque commit
- `npm run lint` et `npm run type-check` passent
- Tests critiques passent
- Pas de `any`, pas de `//TODO` sans entrée TODO.md