'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { loginAction } from '../actions'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

interface Props {
  registered?: boolean
}

export default function LoginForm({ registered }: Props) {
  const [state, action, isPending] = useActionState(loginAction, null)

  return (
    <>
      {registered && (
        <div
          role="alert"
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-2 mb-4',
            'text-sm text-emerald-700 dark:text-emerald-400',
            'bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800',
          )}
        >
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          Compte créé avec succès ! Connectez-vous.
        </div>
      )}

      {state?.error && (
        <div
          role="alert"
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-2 mb-4',
            'text-sm text-red-700 dark:text-red-400',
            'bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800',
          )}
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          {state.error}
        </div>
      )}

      <form action={action} className="space-y-4" noValidate>
        <Input
          label="Adresse email"
          type="email"
          id="email"
          name="email"
          placeholder="vous@entreprise.ma"
          autoComplete="email"
          required
          disabled={isPending}
        />
        <div className="space-y-1">
          <Input
            label="Mot de passe"
            type="password"
            id="password"
            name="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
            disabled={isPending}
          />
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              Mot de passe oublié ?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full"
          isLoading={isPending}
        >
          Se connecter
        </Button>
      </form>

      {/* Divider */}
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-slate-800" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white dark:bg-slate-900 px-3 text-xs text-slate-400">
            ou continuer avec
          </span>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="md"
        className="w-full"
        onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
      >
        <GoogleIcon />
        Continuer avec Google
      </Button>
    </>
  )
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}
