'use server'

import { createScopedClient } from '@stockprov2/db'
import { supplierSchema } from '@stockprov2/core'
import { requireAuth } from '@/lib/require-auth'

export type SupplierRow = {
  id: string
  name: string
  email: string | null
  phone: string | null
  city: string | null
  ice: string | null
  deletedAt: Date | null
  _count: { products: number }
}

export async function getSuppliersAction(): Promise<SupplierRow[]> {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)
  return db.supplier.findMany({
    where: { deletedAt: null },
    orderBy: { name: 'asc' },
    select: {
      id: true, name: true, email: true, phone: true,
      city: true, ice: true, deletedAt: true,
      _count: { select: { products: true } },
    },
  })
}

export async function createSupplierAction(formData: FormData): Promise<{ error: string } | { ok: true; data: SupplierRow }> {
  const user = await requireAuth()
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string || undefined,
    phone: formData.get('phone') as string || undefined,
    address: formData.get('address') as string || undefined,
    city: formData.get('city') as string || undefined,
    ice: formData.get('ice') as string || undefined,
    notes: formData.get('notes') as string || undefined,
  }

  const parsed = supplierSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0]?.message ?? 'Données invalides' }

  const db = createScopedClient(user.tenantId)
  const supplier = await db.supplier.create({
    data: {
      tenantId: user.tenantId,
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      ice: parsed.data.ice || null,
      notes: parsed.data.notes || null,
    },
    select: {
      id: true, name: true, email: true, phone: true,
      city: true, ice: true, deletedAt: true,
      _count: { select: { products: true } },
    },
  })
  return { ok: true as const, data: supplier as unknown as SupplierRow }
}

export async function updateSupplierAction(id: string, formData: FormData): Promise<{ error: string } | { ok: true; data: SupplierRow }> {
  const user = await requireAuth()
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string || undefined,
    phone: formData.get('phone') as string || undefined,
    address: formData.get('address') as string || undefined,
    city: formData.get('city') as string || undefined,
    ice: formData.get('ice') as string || undefined,
    notes: formData.get('notes') as string || undefined,
  }

  const parsed = supplierSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0]?.message ?? 'Données invalides' }

  const db = createScopedClient(user.tenantId)
  const existing = await db.supplier.findFirst({ where: { id } })
  if (!existing) return { error: 'Fournisseur introuvable' }

  const updated = await db.supplier.update({
    where: { id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      ice: parsed.data.ice || null,
      notes: parsed.data.notes || null,
    },
    select: {
      id: true, name: true, email: true, phone: true,
      city: true, ice: true, deletedAt: true,
      _count: { select: { products: true } },
    },
  })
  return { ok: true as const, data: updated as unknown as SupplierRow }
}

export async function deleteSupplierAction(id: string) {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)

  const supplier = await db.supplier.findFirst({
    where: { id },
    select: { _count: { select: { products: true } } },
  })
  if (!supplier) return { error: 'Fournisseur introuvable' }
  if (supplier._count.products > 0)
    return { error: `Impossible : ${supplier._count.products} produit(s) associé(s)` }

  await db.supplier.update({ where: { id }, data: { deletedAt: new Date() } })
  return { ok: true as const }
}
