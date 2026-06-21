'use client'

import { useState, useTransition } from 'react'
import { Plus, Pencil, Trash2, Tag, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  type CategoryRow,
} from './actions'

export default function CategoriesClient({ initialCategories }: { initialCategories: CategoryRow[] }) {
  const [categories, setCategories] = useState(initialCategories)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function showError(msg: string) {
    setError(msg)
    setTimeout(() => setError(null), 4000)
  }

  function startEdit(cat: CategoryRow) {
    setEditingId(cat.id)
    setEditValue(cat.name)
  }

  function confirmEdit() {
    if (!editValue.trim() || !editingId) return
    const id = editingId
    const name = editValue.trim()
    startTransition(async () => {
      const result = await updateCategoryAction(id, name)
      if ('error' in result) { showError(result.error as string); return }
      setCategories((prev) => prev.map((c) => (c.id === id ? result.data : c)))
      setEditingId(null)
    })
  }

  function confirmNew() {
    if (!newName.trim()) return
    const name = newName.trim()
    startTransition(async () => {
      const result = await createCategoryAction(name)
      if ('error' in result) { showError(result.error as string); return }
      setCategories((prev) => [...prev, result.data].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
      setShowNew(false)
    })
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const result = await deleteCategoryAction(id)
      if ('error' in result) { showError(result.error as string); return }
      setCategories((prev) => prev.filter((c) => c.id !== id))
    })
  }

  return (
    <div className="space-y-5 max-w-[640px]">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">
            Catégories
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {categories.length} catégorie{categories.length !== 1 ? 's' : ''} ·{' '}
            {categories.reduce((s, c) => s + c._count.products, 0)} produits classés
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowNew(true)}>
          <Plus className="w-3.5 h-3.5" />
          Nouvelle catégorie
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 px-4 py-2.5 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </div>
      )}

      <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
        {showNew && (
          <div className="flex items-center gap-2 px-4 py-3 border-b border-indigo-100 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/20">
            <Tag className="w-4 h-4 text-indigo-400 flex-shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmNew()
                if (e.key === 'Escape') { setShowNew(false); setNewName('') }
              }}
              placeholder="Nom de la catégorie"
              autoFocus
              disabled={isPending}
              className="flex-1 text-sm bg-transparent outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={confirmNew}
              disabled={!newName.trim() || isPending}
              className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Confirmer"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => { setShowNew(false); setNewName('') }}
              className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Annuler"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {categories.length === 0 && !showNew ? (
          <div className="py-16 flex flex-col items-center gap-2">
            <Tag className="w-8 h-8 text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <p className="text-sm text-slate-400 dark:text-slate-600">Aucune catégorie</p>
            <Button variant="secondary" size="sm" onClick={() => setShowNew(true)} className="mt-1">
              Créer la première catégorie
            </Button>
          </div>
        ) : (
          <ul role="list" aria-label="Liste des catégories">
            {categories.map((cat, i) => (
              <li
                key={cat.id}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800',
                  'group hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors duration-100',
                  i % 2 === 1 && 'bg-slate-50/40 dark:bg-slate-800/10',
                )}
              >
                <Tag className="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" aria-hidden="true" />

                {editingId === cat.id ? (
                  <>
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') confirmEdit()
                        if (e.key === 'Escape') { setEditingId(null); setEditValue('') }
                      }}
                      autoFocus
                      disabled={isPending}
                      className="flex-1 text-sm bg-transparent outline-none border-b border-indigo-400 text-slate-700 dark:text-slate-200 disabled:opacity-50"
                    />
                    <button type="button" onClick={confirmEdit} disabled={!editValue.trim() || isPending}
                      className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-40 transition-colors" aria-label="Confirmer">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => { setEditingId(null); setEditValue('') }}
                      className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Annuler">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {cat.name}
                    </span>
                    <Badge variant={cat._count.products === 0 ? 'outline' : 'default'} className="tabular-nums">
                      {cat._count.products} produit{cat._count.products !== 1 ? 's' : ''}
                    </Badge>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-100">
                      <button type="button" onClick={() => startEdit(cat)} disabled={isPending}
                        className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 disabled:opacity-40 transition-colors"
                        aria-label={`Renommer ${cat.name}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => handleDelete(cat.id)} disabled={cat._count.products > 0 || isPending}
                        title={cat._count.products > 0 ? 'Catégorie non vide' : 'Supprimer'}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        aria-label={`Supprimer ${cat.name}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-xs text-slate-400 dark:text-slate-600">
        Une catégorie avec des produits associés ne peut pas être supprimée.
      </p>
    </div>
  )
}
