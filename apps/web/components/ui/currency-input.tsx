'use client'

import { forwardRef, useState, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label?: string
  error?: string
  hint?: string
  value?: number
  onChange?: (centimes: number) => void
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, label, error, hint, id, value = 0, onChange, ...props }, ref) => {
    const [focused, setFocused] = useState(false)
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    const displayValue = focused
      ? value === 0 ? '' : String(value / 100).replace('.', ',')
      : value === 0 ? '' : formatDH(value)

    const handleFocus = useCallback(() => setFocused(true), [])

    const handleBlur = useCallback(() => setFocused(false), [])

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(',', '.').replace(/[^\d.]/g, '')
        const float = parseFloat(raw)
        onChange?.(isNaN(float) ? 0 : Math.round(float * 100))
      },
      [onChange],
    )

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type="text"
            inputMode="decimal"
            value={displayValue}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            className={cn(
              'w-full rounded-md border bg-white dark:bg-slate-900',
              'text-sm text-slate-700 dark:text-slate-200 font-mono text-right',
              'placeholder:text-slate-400 dark:placeholder:text-slate-600',
              'transition-all duration-150',
              'focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600',
              'disabled:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400',
              'pl-3 pr-10 py-2',
              error
                ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                : 'border-slate-300 dark:border-slate-700',
              className,
            )}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          />
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none select-none"
            aria-hidden="true"
          >
            DH
          </span>
        </div>
        {error && (
          <p id={`${inputId}-error`} className="mt-1 text-xs text-red-500 font-medium" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        )}
      </div>
    )
  },
)
CurrencyInput.displayName = 'CurrencyInput'

function formatDH(centimes: number): string {
  return (
    new Intl.NumberFormat('fr-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(centimes / 100) + ' DH'
  )
}
