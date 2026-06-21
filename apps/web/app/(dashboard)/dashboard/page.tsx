import {
  Package,
  ArrowLeftRight,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

const kpiStats = [
  {
    label: 'Valeur du stock',
    value: formatCurrency(4820000),
    change: '+12 %',
    trend: 'up' as const,
    sub: 'vs mois dernier',
    icon: Package,
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    label: 'Produits actifs',
    value: '127',
    change: '+3',
    trend: 'up' as const,
    sub: 'ce mois',
    icon: Package,
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    label: 'Mouvements (30j)',
    value: '284',
    change: '-8 %',
    trend: 'down' as const,
    sub: 'vs mois dernier',
    icon: ArrowLeftRight,
    iconBg: 'bg-slate-100 dark:bg-slate-800',
    iconColor: 'text-slate-500 dark:text-slate-400',
  },
  {
    label: 'Alertes actives',
    value: '3',
    change: '',
    trend: 'warning' as const,
    sub: 'produits critiques',
    icon: AlertTriangle,
    iconBg: 'bg-amber-50 dark:bg-amber-950/50',
    iconColor: 'text-amber-500',
  },
]

const stockAlerts = [
  {
    id: '1',
    product: 'Ciment Portland CEM II',
    sku: 'CIM-001',
    current: 2,
    min: 10,
    type: 'LOW_STOCK' as const,
  },
  {
    id: '2',
    product: 'Sable fin tamisé 0/3',
    sku: 'SBL-003',
    current: 0,
    min: 50,
    type: 'OUT_OF_STOCK' as const,
  },
  {
    id: '3',
    product: 'Fer à béton ∅10mm',
    sku: 'FER-010',
    current: 5,
    min: 20,
    type: 'LOW_STOCK' as const,
  },
]

const recentMovements = [
  {
    id: '1',
    product: 'Gravier concassé 8/16',
    type: 'IN' as const,
    qty: 200,
    user: 'Ahmed B.',
    date: '21/06/2026 14:32',
    ref: 'BC-2026-0089',
  },
  {
    id: '2',
    product: 'Brique creuse 8 trous',
    type: 'OUT' as const,
    qty: 500,
    user: 'Karim M.',
    date: '21/06/2026 11:15',
    ref: 'FAC-2026-00045',
  },
  {
    id: '3',
    product: 'Hourdis 16x25x20',
    type: 'OUT' as const,
    qty: 150,
    user: 'Karim M.',
    date: '20/06/2026 17:42',
    ref: 'FAC-2026-00044',
  },
  {
    id: '4',
    product: 'Plâtre bâtiment 25kg',
    type: 'IN' as const,
    qty: 80,
    user: 'Ahmed B.',
    date: '20/06/2026 09:05',
    ref: 'BC-2026-0088',
  },
  {
    id: '5',
    product: 'Enduit façade 25kg',
    type: 'ADJUSTMENT' as const,
    qty: 12,
    user: 'Sara A.',
    date: '19/06/2026 16:30',
    ref: 'INV-2026-003',
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-100 tracking-tight">
          Tableau de bord
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          Samedi 21 juin 2026 — Dépôt Principal
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiStats.map((stat) => (
          <KpiCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Chart + Alerts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart placeholder */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Évolution du stock"
            description="30 derniers jours — toutes catégories"
            actions={
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm">7j</Button>
                <Button variant="secondary" size="sm">30j</Button>
                <Button variant="ghost" size="sm">90j</Button>
              </div>
            }
          />
          <div className="h-[200px] bg-slate-50 dark:bg-slate-800/30 rounded-md border border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2">
            <BarChart3 className="w-8 h-8 text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <p className="text-xs text-slate-400 dark:text-slate-600">
              Graphique disponible en Phase 4
            </p>
          </div>
        </Card>

        {/* Stock alerts */}
        <Card>
          <CardHeader
            title="Alertes stock"
            actions={<Badge variant="warning">{stockAlerts.length}</Badge>}
          />
          <ul className="space-y-2" role="list" aria-label="Alertes de stock">
            {stockAlerts.map((alert) => (
              <li
                key={alert.id}
                className="flex items-start gap-3 p-3 rounded-md bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
              >
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    alert.type === 'OUT_OF_STOCK' ? 'bg-red-500' : 'bg-amber-500'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                    {alert.product}
                  </p>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-500">
                    {alert.sku}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Stock :{' '}
                    <span
                      className={`font-semibold ${
                        alert.current === 0 ? 'text-red-500' : 'text-amber-500'
                      }`}
                    >
                      {alert.current}
                    </span>{' '}
                    / min {alert.min}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Button variant="ghost" size="sm" className="w-full mt-3 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700">
            Voir toutes les alertes →
          </Button>
        </Card>
      </div>

      {/* Recent movements */}
      <Card>
        <CardHeader
          title="Derniers mouvements"
          actions={
            <Button variant="ghost" size="sm" className="text-indigo-600 dark:text-indigo-400">
              Voir l&apos;historique →
            </Button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Derniers mouvements de stock">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {['Produit', 'Type', 'Qté', 'Référence', 'Opérateur', 'Date'].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide pb-2 pr-4 last:pr-0"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {recentMovements.map((mv, i) => (
                <tr
                  key={mv.id}
                  className={`hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${
                    i % 2 === 1 ? 'bg-slate-50/40 dark:bg-slate-800/10' : ''
                  }`}
                >
                  <td className="py-2.5 pr-4 font-medium text-slate-700 dark:text-slate-200">
                    {mv.product}
                  </td>
                  <td className="py-2.5 pr-4">
                    <MovementBadge type={mv.type} />
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-600 dark:text-slate-300 nums">
                    {mv.qty}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-400 dark:text-slate-500">
                    {mv.ref}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400">{mv.user}</td>
                  <td className="py-2.5 text-xs text-slate-400 dark:text-slate-500 nums">
                    {mv.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function KpiCard({
  label,
  value,
  change,
  trend,
  sub,
  icon: Icon,
  iconBg,
  iconColor,
}: (typeof kpiStats)[number]) {
  return (
    <Card className="hover:border-slate-300 dark:hover:border-slate-700 transition-colors duration-150">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide">
            {label}
          </p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1.5 nums">
            {value}
          </p>
          {trend !== 'warning' && change ? (
            <div className="flex items-center gap-1 mt-1">
              {trend === 'up' ? (
                <TrendingUp className="w-3 h-3 text-emerald-500 flex-shrink-0" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3 h-3 text-red-400 flex-shrink-0" aria-hidden="true" />
              )}
              <span
                className={`text-xs font-semibold ${
                  trend === 'up'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-500 dark:text-red-400'
                }`}
              >
                {change}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">{sub}</span>
            </div>
          ) : (
            <p className="text-xs text-amber-500 dark:text-amber-400 mt-1">{sub}</p>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0 ml-3`}
          aria-hidden="true"
        >
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
    </Card>
  )
}

function MovementBadge({ type }: { type: 'IN' | 'OUT' | 'ADJUSTMENT' }) {
  if (type === 'IN') return <Badge variant="success">Entrée</Badge>
  if (type === 'OUT') return <Badge variant="error">Sortie</Badge>
  return <Badge variant="default">Ajust.</Badge>
}
