'use client'

import { useState } from 'react'
import { Plus, Upload, Download, Search, Pencil, Trash2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge, StockBadge } from '@/components/ui/badge'
import { DataTable, type Column } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'

interface Product {
  id: string
  name: string
  sku: string
  category: string
  supplier: string
  stock: number
  stockMin: number
  price: number
  tva: number
}

const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Ciment Portland CEM II', sku: 'CIM-001', category: 'Liants', supplier: 'Ciment du Maroc', stock: 2, stockMin: 10, price: 7500, tva: 20 },
  { id: '2', name: 'Sable fin tamisé 0/3', sku: 'SBL-003', category: 'Granulats', supplier: 'Granulats Atlas', stock: 0, stockMin: 50, price: 2200, tva: 20 },
  { id: '3', name: 'Gravier concassé 8/16', sku: 'GRV-816', category: 'Granulats', supplier: 'Granulats Atlas', stock: 850, stockMin: 100, price: 1800, tva: 20 },
  { id: '4', name: 'Fer à béton ∅10mm', sku: 'FER-010', category: 'Ferraillage', supplier: 'Acier Maroc', stock: 5, stockMin: 20, price: 12500, tva: 20 },
  { id: '5', name: 'Brique creuse 8 trous', sku: 'BRQ-008', category: 'Maçonnerie', supplier: 'Briqueterie Sud', stock: 3200, stockMin: 500, price: 180, tva: 14 },
  { id: '6', name: 'Hourdis 16x25x20', sku: 'HRD-162', category: 'Planchers', supplier: 'Béton Préfab SA', stock: 420, stockMin: 200, price: 320, tva: 20 },
  { id: '7', name: 'Plâtre bâtiment sac 25kg', sku: 'PLT-025', category: 'Plâtrerie', supplier: 'Knauf Maroc', stock: 45, stockMin: 30, price: 6800, tva: 20 },
  { id: '8', name: 'Enduit façade 25kg', sku: 'END-FAC', category: 'Enduits', supplier: 'Mapei Maroc', stock: 12, stockMin: 15, price: 9500, tva: 20 },
  { id: '9', name: 'Colle carrelage C1 25kg', sku: 'COL-C1', category: 'Colles', supplier: 'Mapei Maroc', stock: 88, stockMin: 40, price: 7200, tva: 14 },
  { id: '10', name: 'Parpaing creux 15x20x40', sku: 'PAR-150', category: 'Maçonnerie', supplier: 'Briqueterie Sud', stock: 1800, stockMin: 500, price: 220, tva: 14 },
  { id: '11', name: 'Mortier-colle flex C2', sku: 'MRT-C2F', category: 'Colles', supplier: 'Mapei Maroc', stock: 64, stockMin: 20, price: 14500, tva: 20 },
  { id: '12', name: 'Tube PVC ∅40mm', sku: 'PVC-040', category: 'Plomberie', supplier: 'Maroc Tubes', stock: 220, stockMin: 100, price: 800, tva: 20 },
]

const columns: Column<Product>[] = [
  {
    id: 'name',
    header: 'Produit',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0"
          aria-hidden="true"
        >
          <Package className="w-3.5 h-3.5 text-slate-400" />
        </div>
        <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[200px]">
          {row.name}
        </span>
      </div>
    ),
  },
  {
    id: 'sku',
    header: 'SKU',
    render: (row) => (
      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{row.sku}</span>
    ),
  },
  {
    id: 'category',
    header: 'Catégorie',
    sortable: true,
    render: (row) => <span className="text-slate-600 dark:text-slate-300">{row.category}</span>,
  },
  {
    id: 'stock',
    header: 'Stock',
    sortable: true,
    align: 'right',
    render: (row) => <StockBadge quantity={row.stock} min={row.stockMin} />,
  },
  {
    id: 'price',
    header: 'Prix HT',
    sortable: true,
    align: 'right',
    render: (row) => (
      <span className="font-mono text-sm text-slate-700 dark:text-slate-200 nums">
        {formatCurrency(row.price)}
      </span>
    ),
  },
  {
    id: 'tva',
    header: 'TVA',
    align: 'center',
    render: (row) => (
      <Badge variant={row.tva === 20 ? 'default' : 'info'}>{row.tva} %</Badge>
    ),
  },
  {
    id: 'actions',
    header: '',
    width: '100px',
    render: () => (
      <div className="flex items-center gap-1 justify-end">
        <button
          type="button"
          className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors duration-150"
          aria-label="Modifier"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors duration-150"
          aria-label="Supprimer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    ),
  },
]

const PAGE_SIZE = 10

export default function ProduitsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const filtered = MOCK_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  )

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">
            Produits
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {MOCK_PRODUCTS.length} produits · plan Gratuit (
            <span className="text-amber-500 font-medium">{MOCK_PRODUCTS.length}/100</span>)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <Upload className="w-3.5 h-3.5" />
            Importer
          </Button>
          <Button variant="secondary" size="sm">
            <Download className="w-3.5 h-3.5" />
            Exporter
          </Button>
          <Button variant="primary" size="sm">
            <Plus className="w-3.5 h-3.5" />
            Nouveau produit
          </Button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 max-w-[320px]">
          <Input
            placeholder="Rechercher par nom, SKU, catégorie…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <select
          className="h-10 px-3 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          aria-label="Filtrer par catégorie"
        >
          <option value="">Toutes les catégories</option>
          <option>Granulats</option>
          <option>Liants</option>
          <option>Maçonnerie</option>
          <option>Ferraillage</option>
          <option>Planchers</option>
          <option>Plomberie</option>
          <option>Colles</option>
          <option>Plâtrerie</option>
          <option>Enduits</option>
        </select>
        <select
          className="h-10 px-3 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          aria-label="Filtrer par statut de stock"
        >
          <option value="">Tout le stock</option>
          <option>Stock OK</option>
          <option>Stock faible</option>
          <option>Rupture</option>
        </select>
      </div>

      {/* Table */}
      <DataTable
        data={paginated}
        columns={columns}
        emptyText="Aucun produit trouvé"
        emptyIcon={<Package className="w-8 h-8" />}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: filtered.length,
          onPageChange: setPage,
        }}
      />
    </div>
  )
}
