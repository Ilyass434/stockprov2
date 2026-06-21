'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Package, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CurrencyInput } from '@/components/ui/currency-input'
import { Card, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { createProductAction } from '../actions'

const TVA_RATES = [
  { value: '0', label: '0 %' },
  { value: '7', label: '7 %' },
  { value: '10', label: '10 %' },
  { value: '14', label: '14 %' },
  { value: '20', label: '20 %' },
]

export interface NouveauProduitFormProps {
  categories: { id: string; name: string }[]
  suppliers: { id: string; name: string }[]
  productCount: number
}

export function NouveauProduitForm({ categories, suppliers, productCount }: NouveauProduitFormProps) {
  const router = useRouter()
  const [tva, setTva] = useState('20')
  const [prixHT, setPrixHT] = useState(0)
  const [cout, setCout] = useState(0)
  const [hasImage, setHasImage] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const margeBrute =
    prixHT > 0 && cout > 0
      ? (((prixHT - cout) / prixHT) * 100).toFixed(1)
      : null

  const prixTTC = Math.round(prixHT * (1 + Number(tva) / 100))
  const isAtLimit = productCount >= 100

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)
    fd.set('unitPrice', String(prixHT))
    fd.set('purchasePrice', String(cout))
    fd.set('tvaRate', tva)

    startTransition(async () => {
      const result = await createProductAction(fd)
      if ('error' in result) { setError(result.error as string); return }
      router.push('/produits')
      router.refresh()
    })
  }

  return (
    <div className="space-y-5 max-w-[900px]">
      <div className="flex items-center gap-3">
        <Link href="/produits"
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors duration-150"
          aria-label="Retour aux produits">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">
            Nouveau produit
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            Plan Gratuit —{' '}
            <span className={productCount >= 80 ? 'text-amber-500 font-medium' : ''}>
              {productCount} / 100
            </span>{' '}
            produits utilisés
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 px-4 py-2.5 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </div>
      )}

      {isAtLimit && (
        <div className="rounded-md border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-950/20 px-4 py-3">
          <p className="text-sm text-red-700 dark:text-red-400 font-medium">
            Limite atteinte — 100 produits maximum en plan Gratuit.{' '}
            <Link href="/billing" className="underline">Passer en Pro</Link> pour un catalogue illimité.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader title="Informations générales" />
              <div className="space-y-4">
                <Input name="name" label="Nom du produit" placeholder="ex : Ciment Portland CEM II" required disabled={isAtLimit} />
                <div className="grid grid-cols-2 gap-3">
                  <Input name="sku" label="SKU" placeholder="ex : CIM-001" hint="Référence interne unique" required disabled={isAtLimit} />
                  <Input name="barcode" label="Code-barres" placeholder="EAN-13 ou EAN-8" hint="Optionnel" disabled={isAtLimit} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                  <textarea name="description" rows={3} placeholder="Description courte (optionnel)"
                    disabled={isAtLimit}
                    className={cn(
                      'w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900',
                      'text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400',
                      'px-3 py-2 resize-none',
                      'focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600',
                      'disabled:bg-slate-100 disabled:cursor-not-allowed transition-all duration-150',
                    )} />
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Classification" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Catégorie</label>
                  <select name="categoryId" disabled={isAtLimit} className={selectClass}>
                    <option value="">Sélectionner…</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Fournisseur</label>
                  <select name="supplierId" disabled={isAtLimit} className={selectClass}>
                    <option value="">Sélectionner…</option>
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Prix & TVA" />
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <CurrencyInput label="Prix de vente HT" value={prixHT} onChange={setPrixHT}
                    hint="Prix facturé au client, hors TVA" disabled={isAtLimit} />
                  <CurrencyInput label="Coût d'achat HT" value={cout} onChange={setCout}
                    hint="Prix payé au fournisseur" disabled={isAtLimit} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Taux de TVA</label>
                  <div className="flex gap-2 flex-wrap">
                    {TVA_RATES.map((rate) => (
                      <button key={rate.value} type="button" onClick={() => setTva(rate.value)} disabled={isAtLimit}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-sm font-medium border transition-colors duration-150',
                          'disabled:opacity-40 disabled:cursor-not-allowed',
                          tva === rate.value
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 bg-white dark:bg-slate-900',
                        )}>
                        {rate.label}
                      </button>
                    ))}
                  </div>
                </div>
                {prixHT > 0 && (
                  <div className="rounded-md bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-3 flex items-center gap-6 text-sm">
                    <div>
                      <p className="text-xs text-slate-400 uppercase tracking-wide">Prix TTC</p>
                      <p className="font-mono font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                        {formatDH(prixTTC)}
                      </p>
                    </div>
                    {margeBrute !== null && (
                      <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wide">Marge brute</p>
                        <p className={cn('font-mono font-semibold mt-0.5',
                          parseFloat(margeBrute) >= 20 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500')}>
                          {margeBrute} %
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Stock initial" />
              <div className="grid grid-cols-2 gap-3">
                <Input name="initialStock" label="Quantité initiale" type="number" min="0" defaultValue="0"
                  hint="Quantité en stock au démarrage" disabled={isAtLimit} />
                <Input name="minStock" label="Seuil d'alerte (stock min)" type="number" min="0" defaultValue="0"
                  hint="Alerte en dessous de ce seuil" disabled={isAtLimit} />
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader title="Image produit" />
              {hasImage ? (
                <div className="relative">
                  <div className="aspect-square rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    <Package className="w-12 h-12 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                  </div>
                  <button type="button" onClick={() => setHasImage(false)}
                    className="absolute top-2 right-2 p-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-500 transition-colors"
                    aria-label="Supprimer l'image">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setHasImage(true)} disabled={isAtLimit}
                  className={cn(
                    'w-full aspect-square rounded-md border-2 border-dashed border-slate-200 dark:border-slate-700',
                    'flex flex-col items-center justify-center gap-2',
                    'text-slate-400 hover:text-indigo-600 hover:border-indigo-300 dark:hover:border-indigo-600',
                    'disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150',
                  )}>
                  <Upload className="w-6 h-6" aria-hidden="true" />
                  <span className="text-xs text-center leading-snug px-4">Cliquer pour uploader<br />JPG, PNG · max 2 Mo</span>
                </button>
              )}
            </Card>

            {productCount >= 80 && productCount < 100 && (
              <div className="rounded-md border border-amber-200 dark:border-amber-900/40 bg-amber-50 dark:bg-amber-950/20 p-3">
                <div className="flex items-center gap-2 mb-1"><Badge variant="warning">Plan Gratuit</Badge></div>
                <p className="text-xs text-amber-700 dark:text-amber-400 leading-snug">
                  {productCount} / 100 produits.{' '}
                  <Link href="/billing" className="underline font-medium">Passer en Pro</Link>{' '}
                  pour un catalogue illimité.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Button type="submit" variant="primary" size="md" className="w-full" isLoading={isPending} disabled={isAtLimit}>
                Enregistrer le produit
              </Button>
              <Button type="button" variant="secondary" size="md" className="w-full" onClick={() => router.back()} disabled={isPending}>
                Annuler
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

const selectClass = cn(
  'w-full h-10 px-3 rounded-md border border-slate-300 dark:border-slate-700',
  'bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200',
  'focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600',
  'disabled:bg-slate-100 disabled:cursor-not-allowed transition-all duration-150',
)

function formatDH(centimes: number): string {
  return (
    new Intl.NumberFormat('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(centimes / 100) + ' DH'
  )
}
