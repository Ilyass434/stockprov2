'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Upload, Download, Search, Pencil, Trash2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge, StockBadge } from '@/components/ui/badge'
import { DataTable, type Column } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import { deleteProductAction, type ProductRow } from './actions'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

interface Props {
  initialProducts: ProductRow[]
  categories: { id: string; name: string }[]
  suppliers: { id: string; name: string }[]
}

export default function ProduitsClient({ initialProducts, categories, suppliers }: Props) {
  const router = useRouter()
  const [products, setProducts] = useState(initialProducts)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [supplierFilter, setSupplierFilter] = useState('')
  const [stockFilter, setStockFilter] = useState('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string, name: string) {
    if (!confirm(`Archiver "${name}" ?`)) return
    startTransition(async () => {
      const result = await deleteProductAction(id)
      if ('error' in result) { setError(result.error as string); setTimeout(() => setError(null), 4000); return }
      setProducts((prev) => prev.filter((p) => p.id !== id))
    })
  }

  const filtered = products.filter((p) => {
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.category?.name ?? '').toLowerCase().includes(search.toLowerCase())
    const matchCat = !categoryFilter || p.category?.id === categoryFilter
    const matchSup = !supplierFilter || p.supplier?.id === supplierFilter
    const totalQty = p.stockLevels.reduce((s, sl) => s + sl.quantity, 0)
    const minQty = p.stockLevels.reduce((s, sl) => s + sl.minStock, 0)
    const matchStock =
      !stockFilter ||
      (stockFilter === 'ok' && totalQty > minQty) ||
      (stockFilter === 'low' && totalQty > 0 && totalQty <= minQty) ||
      (stockFilter === 'out' && totalQty === 0)
    return matchSearch && matchCat && matchSup && matchStock
  })

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const columns: Column<ProductRow>[] = [
    {
      id: 'name', header: 'Produit', sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0" aria-hidden="true">
            <Package className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{row.name}</span>
        </div>
      ),
    },
    {
      id: 'sku', header: 'SKU',
      render: (row) => <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{row.sku}</span>,
    },
    {
      id: 'category', header: 'Catégorie', sortable: true,
      render: (row) => <span className="text-slate-600 dark:text-slate-300">{row.category?.name ?? '—'}</span>,
    },
    {
      id: 'stock', header: 'Stock', sortable: true, align: 'right',
      render: (row) => {
        const qty = row.stockLevels.reduce((s, sl) => s + sl.quantity, 0)
        const min = row.stockLevels.reduce((s, sl) => s + sl.minStock, 0)
        return <StockBadge quantity={qty} min={min} />
      },
    },
    {
      id: 'price', header: 'Prix HT', sortable: true, align: 'right',
      render: (row) => (
        <span className="font-mono text-sm text-slate-700 dark:text-slate-200 nums">
          {formatCurrency(row.unitPrice)}
        </span>
      ),
    },
    {
      id: 'tva', header: 'TVA', align: 'center',
      render: (row) => (
        <Badge variant={row.tvaRate === '20' ? 'default' : 'info'}>{row.tvaRate} %</Badge>
      ),
    },
    {
      id: 'actions', header: '', width: '100px',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <button type="button" onClick={() => router.push(`/produits/${row.id}`)}
            className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors" aria-label="Modifier">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => handleDelete(row.id, row.name)} disabled={isPending}
            className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 transition-colors" aria-label="Archiver">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">Produits</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {products.length} produit{products.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm"><Upload className="w-3.5 h-3.5" />Importer</Button>
          <Button variant="secondary" size="sm"><Download className="w-3.5 h-3.5" />Exporter</Button>
          <Button variant="primary" size="sm" onClick={() => router.push('/produits/nouveau')}>
            <Plus className="w-3.5 h-3.5" />Nouveau produit
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 px-4 py-2.5 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px] max-w-[320px]">
          <Input
            placeholder="Rechercher par nom, SKU, catégorie…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
          className={selectClass} aria-label="Filtrer par catégorie">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={supplierFilter} onChange={(e) => { setSupplierFilter(e.target.value); setPage(1) }}
          className={selectClass} aria-label="Filtrer par fournisseur">
          <option value="">Tous les fournisseurs</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={stockFilter} onChange={(e) => { setStockFilter(e.target.value); setPage(1) }}
          className={selectClass} aria-label="Filtrer par statut de stock">
          <option value="">Tout le stock</option>
          <option value="ok">Stock OK</option>
          <option value="low">Stock faible</option>
          <option value="out">Rupture</option>
        </select>
      </div>

      <DataTable
        data={paginated}
        columns={columns}
        emptyText="Aucun produit trouvé"
        emptyIcon={<Package className="w-8 h-8" />}
        pagination={{ page, pageSize: PAGE_SIZE, total: filtered.length, onPageChange: setPage }}
      />
    </div>
  )
}

const selectClass = cn(
  'h-10 px-3 rounded-md border border-slate-300 dark:border-slate-700',
  'bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200',
  'focus:outline-none focus:ring-2 focus:ring-indigo-600',
)
