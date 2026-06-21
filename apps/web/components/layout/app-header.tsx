'use client'

import { useEffect, useState } from 'react'
import { Bell, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Tableau de bord',
  '/produits': 'Produits',
  '/stock': 'Mouvements',
  '/fournisseurs': 'Fournisseurs',
  '/factures': 'Factures',
  '/rapports': 'Rapports',
  '/alertes': 'Alertes',
  '/magasins': 'Magasins',
  '/utilisateurs': 'Utilisateurs',
  '/parametres': 'Paramètres',
}

export function AppHeader() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const pageLabel =
    PAGE_LABELS[pathname] ??
    Object.entries(PAGE_LABELS).find(([k]) => pathname.startsWith(k + '/'))?.[1] ??
    ''

  const isDark = mounted && theme === 'dark'

  return (
    <header className="h-[52px] flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-20 flex-shrink-0">
      {/* Breadcrumb */}
      <nav aria-label="Fil d'Ariane">
        <ol className="flex items-center gap-1.5 text-xs">
          <li>
            <span className="text-slate-400 dark:text-slate-600">StockPro V2</span>
          </li>
          <li aria-hidden="true">
            <span className="text-slate-300 dark:text-slate-700">/</span>
          </li>
          <li>
            <span className="text-slate-600 dark:text-slate-300 font-medium">{pageLabel}</span>
          </li>
        </ol>
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-0.5">
        {/* Theme toggle — icon/label resolved only after mount to avoid hydration mismatch */}
        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={cn(
            'w-8 h-8 rounded-md flex items-center justify-center',
            'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300',
            'hover:bg-slate-100 dark:hover:bg-slate-800',
            'transition-colors duration-150',
          )}
          aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
          suppressHydrationWarning
        >
          {isDark ? (
            <Sun className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {/* Notifications */}
        <button
          type="button"
          className={cn(
            'w-8 h-8 rounded-md flex items-center justify-center relative',
            'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300',
            'hover:bg-slate-100 dark:hover:bg-slate-800',
            'transition-colors duration-150',
          )}
          aria-label="Notifications (3 alertes)"
        >
          <Bell className="w-4 h-4" aria-hidden="true" />
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  )
}
