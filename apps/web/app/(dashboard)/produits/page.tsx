import { createScopedClient } from '@stockprov2/db'
import { requireAuth } from '@/lib/require-auth'
import ProduitsClient from './produits-client'

async function getData(tenantId: string) {
  const db = createScopedClient(tenantId)
  const [products, categories, suppliers] = await Promise.all([
    db.product.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
      select: {
        id: true, name: true, sku: true, tvaRate: true,
        unitPrice: true, purchasePrice: true, isActive: true,
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
        stockLevels: { select: { quantity: true, minStock: true } },
      },
    }),
    db.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    db.supplier.findMany({ where: { deletedAt: null }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ])
  return { products, categories, suppliers }
}

export default async function ProduitsPage() {
  const user = await requireAuth()
  const { products, categories, suppliers } = await getData(user.tenantId)
  return <ProduitsClient initialProducts={products} categories={categories} suppliers={suppliers} />
}
