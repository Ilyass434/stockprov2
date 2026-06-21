import { z } from 'zod'

// ---------------------------------------------------------------------------
// Environment schema — validated once at startup, throws with a clear message
// ---------------------------------------------------------------------------

const schema = z.object({
  // Required
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  AUTH_SECRET: z
    .string()
    .min(32, 'AUTH_SECRET must be ≥32 chars. Generate: openssl rand -base64 32'),

  // Auth
  AUTH_URL: z.string().url().optional().default('http://localhost:3000'),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),

  // Stripe (Phase 6)
  STRIPE_SECRET_KEY: z.string().optional(),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // Email (Phase 1+)
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default('StockPro V2 <noreply@stockpro.ma>'),

  // Rate limiting (Phase 2+)
  UPSTASH_REDIS_REST_URL: z.string().url().or(z.literal('')).optional().transform(v => v || undefined),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

  // Observability (Phase 10)
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().or(z.literal('')).optional().transform(v => v || undefined),

  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
})

export type Env = z.infer<typeof schema>

export function parseEnv(raw: NodeJS.ProcessEnv = process.env): Env {
  const result = schema.safeParse(raw)
  if (!result.success) {
    const lines = result.error.errors
      .map((e) => `  ${e.path.join('.')}: ${e.message}`)
      .join('\n')
    throw new Error(
      `[StockPro] Variables d'environnement invalides :\n${lines}\n\nConsultez .env.example pour les variables requises.`,
    )
  }
  return result.data
}

export const env = parseEnv()

// ---------------------------------------------------------------------------
// Plans & features
// ---------------------------------------------------------------------------

export const PLANS = ['FREE', 'PRO', 'ENTERPRISE', 'DESKTOP'] as const
export type Plan = (typeof PLANS)[number]

export const FEATURES = [
  'multi_store',
  'multi_user',
  'purchase_orders',
  'advanced_reports',
  'api_access',
  'priority_support',
  'export_csv',
  'custom_categories',
  'barcode_scan',
  'audit_log',
] as const
export type Feature = (typeof FEATURES)[number]

export const USER_ROLES = ['ADMIN', 'MANAGER', 'EMPLOYEE', 'VIEWER'] as const
export type UserRole = (typeof USER_ROLES)[number]

export interface PlanLimits {
  maxProducts: number | null    // null = unlimited
  maxUsers: number | null
  maxStores: number | null
  features: Feature[]
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  FREE: {
    maxProducts: 100,
    maxUsers: 1,
    maxStores: 1,
    features: ['custom_categories', 'export_csv'],
  },
  PRO: {
    maxProducts: null,
    maxUsers: 5,
    maxStores: 3,
    features: [
      'custom_categories',
      'export_csv',
      'multi_store',
      'multi_user',
      'barcode_scan',
      'advanced_reports',
      'purchase_orders',
    ],
  },
  ENTERPRISE: {
    maxProducts: null,
    maxUsers: null,
    maxStores: null,
    features: [
      'custom_categories',
      'export_csv',
      'multi_store',
      'multi_user',
      'barcode_scan',
      'advanced_reports',
      'purchase_orders',
      'api_access',
      'priority_support',
      'audit_log',
    ],
  },
  DESKTOP: {
    maxProducts: null,
    maxUsers: null,
    maxStores: null,
    features: [
      'custom_categories',
      'export_csv',
      'multi_store',
      'multi_user',
      'barcode_scan',
      'advanced_reports',
      'purchase_orders',
      'audit_log',
      // Note: no api_access, no priority_support (desktop-only limitation)
    ],
  },
}

export function canUseFeature(plan: Plan, feature: Feature): boolean {
  return PLAN_LIMITS[plan].features.includes(feature)
}

export function isWithinLimit(
  plan: Plan,
  limit: 'maxProducts' | 'maxUsers' | 'maxStores',
  current: number,
): boolean {
  const max = PLAN_LIMITS[plan][limit]
  if (max === null) return true
  return current < max
}

// ---------------------------------------------------------------------------
// Pricing (centimes MAD)
// ---------------------------------------------------------------------------

export const PLAN_PRICES: Record<Plan, { monthly: number; yearly: number }> = {
  FREE: { monthly: 0, yearly: 0 },
  PRO: { monthly: 9900, yearly: 9900 * 10 },       // 99 DH/mois, 2 mois offerts
  ENTERPRISE: { monthly: 29900, yearly: 29900 * 10 },
  DESKTOP: { monthly: 0, yearly: 9900 },             // achat unique 299 DH + 99 DH/an optionnel
}

export const DESKTOP_PURCHASE_PRICE = 29900 // 299 DH en centimes
