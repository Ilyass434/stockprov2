'use server'

import { createScopedClient } from '@stockprov2/db'
import { categorySchema } from '@stockprov2/core'
import { requireAuth } from '@/lib/require-auth'

export type CategoryRow = {
  id: string
  name: string
  color: string | null
  _count: { products: number }
}

export async function getCategoriesAction(): Promise<CategoryRow[]> {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)
  return db.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, color: true, _count: { select: { products: true } } },
  })
}

export async function createCategoryAction(name: string): Promise<{ error: string } | { ok: true; data: CategoryRow }> {
  const user = await requireAuth()
  const parsed = categorySchema.safeParse({ name })
  if (!parsed.success) return { error: parsed.error.errors[0]?.message ?? 'Données invalides' }

  const db = createScopedClient(user.tenantId)
  const exists = await db.category.findFirst({ where: { name: parsed.data.name } })
  if (exists) return { error: 'Une catégorie avec ce nom existe déjà' }

  const category = await db.category.create({
    data: { name: parsed.data.name, tenantId: user.tenantId },
    select: { id: true, name: true, color: true, _count: { select: { products: true } } },
  })
  return { ok: true as const, data: category as unknown as CategoryRow }
}

export async function updateCategoryAction(id: string, name: string): Promise<{ error: string } | { ok: true; data: CategoryRow }> {
  const user = await requireAuth()
  const parsed = categorySchema.safeParse({ name })
  if (!parsed.success) return { error: parsed.error.errors[0]?.message ?? 'Données invalides' }

  const db = createScopedClient(user.tenantId)
  const exists = await db.category.findFirst({ where: { name: parsed.data.name } })
  if (exists && exists.id !== id) return { error: 'Une catégorie avec ce nom existe déjà' }

  const updated = await db.category.update({
    where: { id },
    data: { name: parsed.data.name },
    select: { id: true, name: true, color: true, _count: { select: { products: true } } },
  })
  return { ok: true as const, data: updated as unknown as CategoryRow }
}

export async function deleteCategoryAction(id: string) {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)

  const category = await db.category.findFirst({
    where: { id },
    select: { _count: { select: { products: true } } },
  })
  if (!category) return { error: 'Catégorie introuvable' }
  if (category._count.products > 0)
    return { error: `Impossible : ${category._count.products} produit(s) utilisent cette catégorie` }

  await db.category.delete({ where: { id } })
  return { ok: true as const }
}
