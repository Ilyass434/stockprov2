'use client'

import { useState, useTransition, useRef } from 'react'
import { Plus, Search, Pencil, Trash2, Truck, Phone, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { DataTable, type Column } from '@/components/ui/table'
import {
  createSupplierAction,
  updateSupplierAction,
  deleteSupplierAction,
  type SupplierRow,
} from './actions'

const PAGE_SIZE = 10

export default function FournisseursClient({ initialSuppliers }: { initialSuppliers: SupplierRow[] }) {
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SupplierRow | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [listError, setListError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function openCreate() { setEditing(null); setFormError(null); setModalOpen(true) }
  function openEdit(s: SupplierRow) { setEditing(s); setFormError(null); setModalOpen(true) }
  function closeModal() { setModalOpen(false); setEditing(null); setFormError(null) }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = editing
        ? await updateSupplierAction(editing.id, fd)
        : await createSupplierAction(fd)
      if ('error' in result) { setFormError(result.error as string); return }
      if (editing) {
        setSuppliers((prev) => prev.map((s) => s.id === editing.id ? result.data : s))
      } else {
        setSuppliers((prev) => [...prev, result.data].sort((a, b) => a.name.localeCompare(b.name)))
      }
      closeModal()
    })
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const result = await deleteSupplierAction(id)
      if ('error' in result) { setListError(result.error as string); setTimeout(() => setListError(null), 4000); return }
      setSuppliers((prev) => prev.filter((s) => s.id !== id))
    })
  }

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.city ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (s.ice ?? '').includes(search),
  )
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const columns: Column<SupplierRow>[] = [
    {
      id: 'name', header: 'Fournisseur', sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0" aria-hidden="true">
            <Truck className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[180px]">{row.name}</p>
            {row.ice && <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">ICE {row.ice}</p>}
          </div>
        </div>
      ),
    },
    {
      id: 'contact', header: 'Contact',
      render: (row) => (
        <div className="space-y-0.5">
          {row.phone && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Phone className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
              <span className="font-mono">{row.phone}</span>
            </div>
          )}
          {row.email && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Mail className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[160px]">{row.email}</span>
            </div>
          )}
          {!row.phone && !row.email && <span className="text-xs text-slate-300 dark:text-slate-600">—</span>}
        </div>
      ),
    },
    {
      id: 'city', header: 'Ville', sortable: true,
      render: (row) => <span className="text-sm text-slate-600 dark:text-slate-300">{row.city ?? '—'}</span>,
    },
    {
      id: 'products', header: 'Produits', align: 'center',
      render: (row) => (
        <Badge variant={row._count.products === 0 ? 'outline' : 'default'} className="tabular-nums">
          {row._count.products}
        </Badge>
      ),
    },
    {
      id: 'status', header: 'Statut', align: 'center',
      render: (row) => (
        <Badge variant={row.deletedAt ? 'default' : 'success'}>{row.deletedAt ? 'Inactif' : 'Actif'}</Badge>
      ),
    },
    {
      id: 'actions', header: '', width: '80px',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <button type="button" onClick={() => openEdit(row)} disabled={isPending}
            className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 disabled:opacity-40 transition-colors" aria-label="Modifier">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => handleDelete(row.id)} disabled={row._count.products > 0 || isPending}
            title={row._count.products > 0 ? 'Fournisseur avec produits actifs' : 'Archiver'}
            className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors" aria-label="Archiver">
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
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">Fournisseurs</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {suppliers.length} fournisseur{suppliers.length !== 1 ? 's' : ''} · {suppliers.filter((s) => !s.deletedAt).length} actifs
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="w-3.5 h-3.5" />
          Nouveau fournisseur
        </Button>
      </div>

      {listError && (
        <div className="rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 px-4 py-2.5 text-sm text-red-600 dark:text-red-400" role="alert">
          {listError}
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1 max-w-[320px]">
          <Input
            placeholder="Rechercher par nom, ville, ICE…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <DataTable
        data={paginated}
        columns={columns}
        emptyText="Aucun fournisseur trouvé"
        emptyIcon={<Truck className="w-8 h-8" />}
        pagination={{ page, pageSize: PAGE_SIZE, total: filtered.length, onPageChange: setPage }}
      />

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editing ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={closeModal} disabled={isPending}>Annuler</Button>
            <Button variant="primary" size="sm" isLoading={isPending} onClick={() => formRef.current?.requestSubmit()}>
              {editing ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 px-4 py-2.5 text-sm text-red-600 dark:text-red-400" role="alert">
              {formError}
            </div>
          )}
          <Input name="name" label="Raison sociale" required defaultValue={editing?.name ?? ''} placeholder="ex : Granulats Atlas" />
          <div className="grid grid-cols-2 gap-3">
            <Input name="phone" label="Téléphone" defaultValue={editing?.phone ?? ''} placeholder="ex : 0522 34 56 78" />
            <Input name="email" label="Email" type="email" defaultValue={editing?.email ?? ''} placeholder="contact@example.ma" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input name="city" label="Ville" defaultValue={editing?.city ?? ''} placeholder="ex : Casablanca" />
            <Input name="ice" label="ICE" defaultValue={editing?.ice ?? ''} placeholder="15 chiffres" hint="Identifiant Commun de l'Entreprise" />
          </div>
        </form>
      </Modal>
    </div>
  )
}
