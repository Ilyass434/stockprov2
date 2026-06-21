'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Truck,
  FileText,
  BarChart3,
  Store,
  Users,
  Settings,
  Bell,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  icon: React.ElementType
  label: string
  badge?: string
}

interface NavSection {
  label: string | null
  items: NavItem[]
}

const navSections: NavSection[] = [
  {
    label: null,
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
      { href: '/produits', icon: Package, label: 'Produits' },
      { href: '/stock', icon: ArrowLeftRight, label: 'Mouvements' },
      { href: '/fournisseurs', icon: Truck, label: 'Fournisseurs' },
      { href: '/factures', icon: FileText, label: 'Factures' },
    ],
  },
  {
    label: 'Analyse',
    items: [
      { href: '/rapports', icon: BarChart3, label: 'Rapports' },
      { href: '/alertes', icon: Bell, label: 'Alertes', badge: '3' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { href: '/magasins', icon: Store, label: 'Magasins' },
      { href: '/utilisateurs', icon: Users, label: 'Utilisateurs' },
    ],
  },
]

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm',
        'transition-colors duration-150',
        isActive
          ? 'bg-indigo-600 text-white font-medium'
          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800',
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      <item.icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span
          className={cn(
            'text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none',
            isActive ? 'bg-white/20 text-white' : 'bg-amber-500/20 text-amber-400',
          )}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  function isActive(href: string) {
    return pathname === href || (href !== '/dashboard' && pathname.startsWith(href + '/'))
  }

  return (
    <aside
      className="fixed left-0 top-0 h-full w-[250px] bg-slate-900 border-r border-slate-800 flex flex-col z-30"
      aria-label="Navigation principale"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-[52px] border-b border-slate-800 flex-shrink-0">
        <div
          className="w-7 h-7 bg-indigo-600 rounded-md flex items-center justify-center flex-shrink-0"
          aria-hidden="true"
        >
          <Package className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-50 leading-tight">StockPro</p>
          <p className="text-[10px] text-slate-500 font-mono leading-tight tracking-wide">
            V2 · BÊTA
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" aria-label="Menu principal">
        {navSections.map((section, si) => (
          <div
            key={si}
            className={cn(
              'mb-1',
              si > 0 && 'border-t border-slate-800 pt-3 mt-3',
            )}
          >
            {section.label && (
              <p className="px-3 mb-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider select-none">
                {section.label}
              </p>
            )}
            <ul className="space-y-0.5" role="list">
              {section.items.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} isActive={isActive(item.href)} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom: Settings + User */}
      <div className="flex-shrink-0 border-t border-slate-800 p-2">
        <Link
          href="/parametres"
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm mb-1',
            'transition-colors duration-150',
            pathname === '/parametres'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800',
          )}
        >
          <Settings className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>Paramètres</span>
        </Link>

        {/* User area */}
        <button
          type="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-slate-800 transition-colors duration-150 text-left"
          aria-label="Menu utilisateur"
        >
          <div
            className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center flex-shrink-0 text-[11px] font-semibold text-white"
            aria-hidden="true"
          >
            AB
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-200 leading-tight truncate">
              Ahmed Benali
            </p>
            <p className="text-[10px] text-slate-500 leading-tight">Administrateur</p>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
