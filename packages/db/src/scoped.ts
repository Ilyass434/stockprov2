import { prisma } from './client'

// Modèles qui possèdent un champ tenantId.
// Les autres (ProcessedStripeEvent, License, PasswordReset) n'en ont pas
// et doivent être interrogés directement via `prisma` (non scopé).
const TENANTED_MODELS = new Set([
  'User',
  'Store',
  'Category',
  'Supplier',
  'Product',
  'StockLevel',
  'StockMovement',
  'Invoice',
  'InvoiceLine',
  'InvoiceSequence',
  'Alert',
  'AuditLog',
  'Subscription',
])

type PrismaQueryArgs = Record<string, unknown>

function injectTenant(args: PrismaQueryArgs, tenantId: string): PrismaQueryArgs {
  return { ...args, where: { ...(args['where'] as PrismaQueryArgs | undefined), tenantId } }
}

function injectTenantCreate(args: PrismaQueryArgs, tenantId: string): PrismaQueryArgs {
  const data = args['data']
  if (Array.isArray(data)) {
    return { ...args, data: data.map((d: PrismaQueryArgs) => ({ ...d, tenantId })) }
  }
  return { ...args, data: { ...(data as PrismaQueryArgs), tenantId } }
}

/**
 * Retourne un client Prisma étendu qui injecte automatiquement `tenantId`
 * dans tous les filtres WHERE et les données CREATE sur les modèles concernés.
 *
 * Utilisation :
 *   const db = createScopedClient(session.user.tenantId)
 *   const products = await db.product.findMany()  // automatiquement filtré
 *
 * Sécurité : la vérification `TENANTED_MODELS.has(model)` est un filet de
 * sécurité — les Server Actions doivent toujours recevoir tenantId depuis
 * auth() (jamais depuis le client).
 */
export function createScopedClient(tenantId: string) {
  return prisma.$extends({
    query: {
      $allModels: {
        // Lectures
        async findMany({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async findFirst({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async findUnique({ args, query }) {
          // findUnique : la clé unique inclut déjà tenantId (ex: @@unique([tenantId, sku]))
          return query(args)
        },
        async count({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async aggregate({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        // Écritures — filtre WHERE pour update/delete
        async update({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async updateMany({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async delete({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async deleteMany({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenant(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        // Création — injecte tenantId dans data
        async create({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenantCreate(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
        async createMany({ model, args, query }) {
          const a = TENANTED_MODELS.has(model)
            ? injectTenantCreate(args as PrismaQueryArgs, tenantId)
            : args
          return query(a as typeof args)
        },
      },
    },
  })
}

export type ScopedPrismaClient = ReturnType<typeof createScopedClient>
