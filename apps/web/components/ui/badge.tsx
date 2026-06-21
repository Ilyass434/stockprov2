import { cn } from '@/lib/utils'

export type BadgeVariant = 'default' | 'success' | 'error' | 'warning' | 'info' | 'outline'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
  error: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
  info: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400',
  outline:
    'bg-transparent border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5',
        'text-xs font-medium leading-none',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}

interface StockBadgeProps {
  quantity: number
  min: number
}

export function StockBadge({ quantity, min }: StockBadgeProps) {
  if (quantity === 0) return <Badge variant="error">Rupture</Badge>
  if (quantity <= min) return <Badge variant="warning">{quantity} ⚠</Badge>
  return (
    <span className="text-sm font-medium text-slate-700 dark:text-slate-200 nums">
      {quantity}
    </span>
  )
}
