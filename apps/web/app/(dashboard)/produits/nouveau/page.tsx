import { createScopedClient } from '@stockprov2/db'
import { requireAuth } from '@/lib/require-auth'
import { NouveauProduitForm } from './nouveau-form'

export default async function NouveauProduitPage() {
  const user = await requireAuth()
  const db = createScopedClient(user.tenantId)
  const [categories, suppliers, productCount] = await Promise.all([
    db.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    db.supplier.findMany({ where: { deletedAt: null }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    db.product.count({ where: { deletedAt: null } }),
  ])
  return <NouveauProduitForm categories={categories} suppliers={suppliers} productCount={productCount} />
}
