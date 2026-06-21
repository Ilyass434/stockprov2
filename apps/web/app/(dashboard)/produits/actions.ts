'use server'

import { prisma, createScopedClient } from '@stockprov2/db'
import { productSchema } from '@stockprov2/core'
import { isWithinLimit } from '@stockprov2/config'
import { requireAuth } from '@/lib/require-auth'
import { z } from 'zod'

export type ProductRow = {
  id: string
  name: string
  sku: string
  tvaRate: string
  unitPrice: number
  purchasePrice: number
  isActive: boolean
  category: { id: string; name: string } | null
  supplier: { id: string; name: string } | null
  stockLevels: { quantity: number; minStock: number }[]
}

export async function getProductsAction(): Promise<ProductRow[]> {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)
  return db.product.findMany({
    where: { deletedAt: null, isActive: true },
    orderBy: { name: 'asc' },
    select: {
      id: true, name: true, sku: true, tvaRate: true,
      unitPrice: true, purchasePrice: true, isActive: true,
      category: { select: { id: true, name: true } },
      supplier: { select: { id: true, name: true } },
      stockLevels: { select: { quantity: true, minStock: true } },
    },
  })
}

const createProductSchema = productSchema.omit({ storeId: true }).extend({
  initialStock: z.coerce.number().int().nonnegative().default(0),
  minStock: z.coerce.number().int().nonnegative().default(0),
})

export async function createProductAction(formData: FormData) {
  const user = await requireAuth()

  const raw = {
    name: formData.get('name'),
    sku: formData.get('sku'),
    description: formData.get('description') || undefined,
    categoryId: formData.get('categoryId') || undefined,
    supplierId: formData.get('supplierId') || undefined,
    barcode: formData.get('barcode') || undefined,
    unitPrice: Number(formData.get('unitPrice') ?? 0),
    purchasePrice: Number(formData.get('purchasePrice') ?? 0),
    tvaRate: formData.get('tvaRate') ?? '20',
    unit: formData.get('unit') || 'unité',
    initialStock: formData.get('initialStock') ?? 0,
    minStock: formData.get('minStock') ?? 0,
  }

  const parsed = createProductSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0]?.message ?? 'Données invalides' }

  // Plan limit check
  const db = createScopedClient(user.tenantId)
  const [currentCount, subscription] = await Promise.all([
    db.product.count({ where: { deletedAt: null } }),
    prisma.subscription.findUnique({ where: { tenantId: user.tenantId }, select: { plan: true } }),
  ])

  const plan = (subscription?.plan ?? 'FREE') as Parameters<typeof isWithinLimit>[0]
  if (!isWithinLimit(plan, 'maxProducts', currentCount)) {
    return { error: 'Limite du plan atteinte : 100 produits maximum en plan Gratuit. Passez en Pro pour un catalogue illimité.' }
  }

  // SKU uniqueness
  const skuExists = await db.product.findFirst({ where: { sku: parsed.data.sku, deletedAt: null } })
  if (skuExists) return { error: `Le SKU "${parsed.data.sku}" est déjà utilisé` }

  // Default store
  const defaultStore = await db.store.findFirst({ where: { isDefault: true } })
  if (!defaultStore) return { error: 'Dépôt par défaut introuvable' }

  const { initialStock, minStock, ...productData } = parsed.data

  const product = await prisma.$transaction(async (tx) => {
    const p = await tx.product.create({
      data: {
        ...productData,
        tenantId: user.tenantId,
        categoryId: productData.categoryId || null,
        supplierId: productData.supplierId || null,
        barcode: productData.barcode || null,
        description: productData.description || null,
      },
    })
    await tx.stockLevel.create({
      data: {
        tenantId: user.tenantId,
        productId: p.id,
        storeId: defaultStore.id,
        quantity: initialStock,
        minStock,
      },
    })
    return p
  })

  return { ok: true as const, data: product }
}

export async function updateProductAction(id: string, formData: FormData) {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)

  const existing = await db.product.findFirst({ where: { id, deletedAt: null } })
  if (!existing) return { error: 'Produit introuvable' }

  const raw = {
    name: formData.get('name'),
    sku: formData.get('sku'),
    description: formData.get('description') || undefined,
    categoryId: formData.get('categoryId') || undefined,
    supplierId: formData.get('supplierId') || undefined,
    barcode: formData.get('barcode') || undefined,
    unitPrice: Number(formData.get('unitPrice') ?? 0),
    purchasePrice: Number(formData.get('purchasePrice') ?? 0),
    tvaRate: formData.get('tvaRate') ?? '20',
    unit: formData.get('unit') || 'unité',
    storeId: 'placeholder', // not used in update
    minStock: 0,
  }

  const parsed = productSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0]?.message ?? 'Données invalides' }

  // SKU uniqueness (excluding self)
  const skuExists = await db.product.findFirst({ where: { sku: parsed.data.sku, deletedAt: null } })
  if (skuExists && skuExists.id !== id) return { error: `Le SKU "${parsed.data.sku}" est déjà utilisé` }

  const updated = await db.product.update({
    where: { id },
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku,
      description: parsed.data.description || null,
      categoryId: parsed.data.categoryId || null,
      supplierId: parsed.data.supplierId || null,
      barcode: parsed.data.barcode || null,
      unitPrice: parsed.data.unitPrice,
      purchasePrice: parsed.data.purchasePrice,
      tvaRate: parsed.data.tvaRate,
      unit: parsed.data.unit,
    },
    select: { id: true, name: true, sku: true },
  })
  return { ok: true as const, data: updated }
}

export async function deleteProductAction(id: string) {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)

  const product = await db.product.findFirst({ where: { id, deletedAt: null } })
  if (!product) return { error: 'Produit introuvable' }

  await db.product.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } })
  return { ok: true as const }
}
