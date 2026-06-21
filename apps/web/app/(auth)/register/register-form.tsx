'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { registerAction } from '../actions'
import { cn } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

export default function RegisterForm() {
  const [state, action, isPending] = useActionState(registerAction, null)

  return (
    <>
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
          label="Nom complet"
          type="text"
          id="name"
          name="name"
          placeholder="Ahmed Benali"
          autoComplete="name"
          required
          disabled={isPending}
        />

        <Input
          label="Nom de l'entreprise"
          type="text"
          id="companyName"
          name="companyName"
          placeholder="Matériaux Construct SARL"
          autoComplete="organization"
          required
          disabled={isPending}
        />

        <Input
          label="Adresse email professionnelle"
          type="email"
          id="email"
          name="email"
          placeholder="ahmed@entreprise.ma"
          autoComplete="email"
          required
          disabled={isPending}
        />

        <Input
          label="Mot de passe"
          type="password"
          id="password"
          name="password"
          placeholder="••••••••"
          autoComplete="new-password"
          hint="8 caractères minimum, 1 majuscule, 1 chiffre"
          required
          disabled={isPending}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full"
          isLoading={isPending}
        >
          Créer mon compte gratuitement
        </Button>
      </form>

      <p className="text-center text-xs text-slate-400 mt-4">
        En créant un compte vous acceptez nos{' '}
        <span className="text-slate-500">Conditions d&apos;utilisation</span> et notre{' '}
        <span className="text-slate-500">Politique de confidentialité</span>.
      </p>
    </>
  )
}
