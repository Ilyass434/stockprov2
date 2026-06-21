import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary: [
    'bg-indigo-600 text-white',
    'hover:bg-indigo-700 active:bg-indigo-800',
    'disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed',
    'dark:disabled:bg-slate-700 dark:disabled:text-slate-500',
  ].join(' '),

  secondary: [
    'bg-transparent text-slate-700 border border-slate-300',
    'hover:bg-slate-100 active:bg-slate-200',
    'disabled:border-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed',
    'dark:text-slate-200 dark:border-slate-700',
    'dark:hover:bg-slate-800 dark:active:bg-slate-700',
    'dark:disabled:border-slate-800 dark:disabled:text-slate-600',
  ].join(' '),

  destructive: [
    'bg-red-500 text-white',
    'hover:bg-red-600 active:bg-red-700',
    'disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed',
  ].join(' '),

  ghost: [
    'bg-transparent text-slate-600',
    'hover:bg-slate-100 active:bg-slate-200',
    'disabled:text-slate-400 disabled:cursor-not-allowed',
    'dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
    'dark:active:bg-slate-700',
  ].join(' '),
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-md gap-2',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-md',
          'transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1',
          'select-none whitespace-nowrap',
          variants[variant],
          sizes[size],
          className,
        )}
        disabled={disabled ?? isLoading}
        aria-disabled={disabled ?? isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin h-3.5 w-3.5 flex-shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
