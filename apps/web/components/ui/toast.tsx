'use client'

import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: string
  type: ToastType
  title: string
  description?: string
}

interface ToastContextValue {
  toast: (options: Omit<Toast, 'id'>) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

const ToastIcons: Record<ToastType, React.ElementType> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const borderColors: Record<ToastType, string> = {
  success: 'border-l-emerald-500',
  error: 'border-l-red-500',
  warning: 'border-l-amber-500',
  info: 'border-l-indigo-500',
}

const iconColors: Record<ToastType, string> = {
  success: 'text-emerald-400',
  error: 'text-red-400',
  warning: 'text-amber-400',
  info: 'text-indigo-400',
}

const DISMISS_AFTER_MS = 3500

function ToastItem({ toast: t, onRemove }: { toast: Toast; onRemove: () => void }) {
  const Icon = ToastIcons[t.type]

  useEffect(() => {
    const timer = setTimeout(onRemove, DISMISS_AFTER_MS)
    return () => clearTimeout(timer)
  }, [onRemove])

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4',
        'bg-slate-900 dark:bg-slate-800',
        'border border-slate-700 dark:border-slate-700',
        'border-l-[3px]',
        'rounded-lg shadow-lg',
        'max-w-[360px] w-full',
        'animate-slide-in-right',
        borderColors[t.type],
      )}
      role="alert"
      aria-live="assertive"
    >
      <Icon className={cn('w-4 h-4 flex-shrink-0 mt-0.5', iconColors[t.type])} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-100 leading-snug">{t.title}</p>
        {t.description && (
          <p className="text-xs text-slate-400 mt-0.5 leading-snug">{t.description}</p>
        )}
      </div>
      <button
        onClick={onRemove}
        className="flex-shrink-0 text-slate-500 hover:text-slate-300 transition-colors ml-1"
        aria-label="Fermer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback((options: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev.slice(-4), { ...options, id }])
  }, [])

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={() => remove(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
