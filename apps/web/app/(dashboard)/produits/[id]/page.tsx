import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Pencil, Trash2, ArrowUpCircle, ArrowDownCircle, Settings2 } from 'lucide-react'
import { createScopedClient } from '@stockprov2/db'
import { requireAuth } from '@/lib/require-auth'
import { Card, CardHeader } from '@/components/ui/card'
import { Badge, StockBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'

async function getProduct(tenantId: string, id: string) {
  const db = createScopedClient(tenantId)
  return db.product.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true, name: true, sku: true, barcode: true, description: true,
      unitPrice: true, purchasePrice: true, tvaRate: true, unit: true,
      isActive: true, createdAt: true, updatedAt: true,
      category: { select: { id: true, name: true } },
      supplier: { select: { id: true, name: true } },
      stockLevels: { select: { quantity: true, minStock: true, store: { select: { name: true } } } },
      movements: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true, type: true, quantity: true, reference: true, notes: true, createdAt: true,
          user: { select: { name: true } },
        },
      },
    },
  })
}

export default async function ProduitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireAuth()
  const product = await getProduct(user.tenantId, id)
  if (!product) notFound()

  const totalQty = product.stockLevels.reduce((s, sl) => s + sl.quantity, 0)
  const totalMin = product.stockLevels.reduce((s, sl) => s + sl.minStock, 0)
  const prixTTC = Math.round(product.unitPrice * (1 + Number(product.tvaRate) / 100))
  const margeBrute =
    product.unitPrice > 0 && product.purchasePrice > 0
      ? (((product.unitPrice - product.purchasePrice) / product.unitPrice) * 100).toFixed(1)
      : null

  return (
    <div className="space-y-5 max-w-[960px]">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link href="/produits"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
            aria-label="Retour aux produits">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">
                {product.name}
              </h1>
              <StockBadge quantity={totalQty} min={totalMin} />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-mono text-xs text-slate-400 dark:text-slate-500">{product.sku}</span>
              {product.category && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <Badge variant="default">{product.category.name}</Badge>
                </>
              )}
              <Badge variant={product.tvaRate === '20' ? 'default' : 'info'}>TVA {product.tvaRate} %</Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/produits/${id}/modifier`}>
            <Button variant="secondary" size="sm"><Pencil className="w-3.5 h-3.5" />Modifier</Button>
          </Link>
          <form action={`/api/products/${id}/archive`} method="POST">
            <Button variant="secondary" size="sm" type="button"
              className="text-red-500 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/30">
              <Trash2 className="w-3.5 h-3.5" />Archiver
            </Button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          {/* Movements */}
          <Card>
            <CardHeader
              title="Historique des mouvements"
              description={`${product.movements.length} derniers mouvements`}
              actions={
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm">
                    <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-500" />Entrée
                  </Button>
                  <Button variant="secondary" size="sm">
                    <ArrowDownCircle className="w-3.5 h-3.5 text-red-400" />Sortie
                  </Button>
                  <Button variant="secondary" size="sm">
                    <Settings2 className="w-3.5 h-3.5 text-slate-400" />Ajustement
                  </Button>
                </div>
              }
            />
            {product.movements.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-600 py-8 text-center">
                Aucun mouvement enregistré
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Historique des mouvements">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      {['Type', 'Qté', 'Référence', 'Opérateur', 'Date', 'Note'].map((h) => (
                        <th key={h} className="text-left text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide pb-2 pr-4 last:pr-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                    {product.movements.map((mv, i) => (
                      <tr key={mv.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${i % 2 === 1 ? 'bg-slate-50/40 dark:bg-slate-800/10' : ''}`}>
                        <td className="py-2.5 pr-4"><MovementBadge type={mv.type} /></td>
                        <td className="py-2.5 pr-4">
                          <span className={`font-mono font-semibold text-sm nums ${
                            mv.type === 'ENTRY' ? 'text-emerald-600 dark:text-emerald-400'
                            : mv.type === 'EXIT' ? 'text-red-500 dark:text-red-400'
                            : 'text-slate-500'}`}>
                            {mv.type === 'ENTRY' ? '+' : mv.type === 'EXIT' ? '−' : '±'}{Math.abs(mv.quantity)}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-slate-400 dark:text-slate-500">{mv.reference ?? '—'}</td>
                        <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400">{mv.user.name}</td>
                        <td className="py-2.5 pr-4 text-xs text-slate-400 dark:text-slate-500 nums">{formatDate(mv.createdAt)}</td>
                        <td className="py-2.5 text-xs text-slate-400 dark:text-slate-500 truncate max-w-[140px]">{mv.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {product.description && (
            <Card>
              <CardHeader title="Description" />
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{product.description}</p>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {/* Stock */}
          <Card>
            <CardHeader title="Stock" />
            <div className="space-y-3">
              <Row label="Quantité totale" value={<StockBadge quantity={totalQty} min={totalMin} />} />
              <Row label="Seuil d'alerte" value={<span className="text-sm font-medium text-slate-700 dark:text-slate-200 nums">{totalMin}</span>} />
              {product.stockLevels.length > 0 && (
                <div className="mt-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${totalQty === 0 ? 'bg-red-500' : totalQty <= totalMin ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: totalMin > 0 ? `${Math.min((totalQty / (totalMin * 2)) * 100, 100)}%` : '100%' }}
                    />
                  </div>
                  {totalQty <= totalMin && (
                    <p className={`text-[10px] mt-1 font-medium ${totalQty === 0 ? 'text-red-500' : 'text-amber-500'}`}>
                      {totalQty === 0 ? 'Rupture de stock' : 'Stock faible — réapprovisionner'}
                    </p>
                  )}
                </div>
              )}
              {product.stockLevels.map((sl, i) => (
                <div key={i} className="flex justify-between text-xs text-slate-400 dark:text-slate-500">
                  <span>{sl.store.name}</span>
                  <span className="font-mono nums">{sl.quantity} {product.unit}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader title="Tarification" />
            <div className="space-y-2.5">
              <InfoRow label="Prix HT" value={formatCurrency(product.unitPrice)} mono />
              <InfoRow label="TVA" value={`${product.tvaRate} %`} />
              <InfoRow label="Prix TTC" value={formatCurrency(prixTTC)} mono bold />
              <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 mt-2.5">
                <InfoRow label="Coût d'achat" value={formatCurrency(product.purchasePrice)} mono />
                {margeBrute !== null && (
                  <InfoRow
                    label="Marge brute"
                    value={`${margeBrute} %`}
                    bold
                    valueClass={parseFloat(margeBrute) >= 20 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}
                  />
                )}
              </div>
            </div>
          </Card>

          {/* Info */}
          <Card>
            <CardHeader title="Informations" />
            <div className="space-y-2.5">
              {product.supplier && <InfoRow label="Fournisseur" value={product.supplier.name} />}
              {product.barcode && <InfoRow label="Code-barres" value={product.barcode} mono />}
              <InfoRow label="Unité" value={product.unit} />
              <InfoRow label="Créé le" value={formatDate(product.createdAt)} />
              <InfoRow label="Modifié le" value={formatDate(product.updatedAt)} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function MovementBadge({ type }: { type: string }) {
  if (type === 'ENTRY') return <Badge variant="success">Entrée</Badge>
  if (type === 'EXIT') return <Badge variant="error">Sortie</Badge>
  if (type === 'TRANSFER') return <Badge variant="info">Transfert</Badge>
  if (type === 'LOSS') return <Badge variant="warning">Perte</Badge>
  return <Badge variant="default">Ajust.</Badge>
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      {value}
    </div>
  )
}

function InfoRow({ label, value, mono, bold, valueClass }: {
  label: string; value: string; mono?: boolean; bold?: boolean; valueClass?: string
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <span className={`text-sm ${mono ? 'font-mono' : ''} ${bold ? 'font-semibold' : ''} text-slate-700 dark:text-slate-200 ${valueClass ?? ''}`}>
        {value}
      </span>
    </div>
  )
}
