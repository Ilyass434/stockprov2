import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Package } from 'lucide-react'
import { auth } from '@/lib/auth'
import LoginForm from './login-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Connexion — StockPro V2',
}

interface Props {
  searchParams: Promise<{ registered?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const [session, params] = await Promise.all([auth(), searchParams])

  if (session?.user) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-[400px]">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center"
            aria-hidden="true"
          >
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-tight">
              StockPro
            </p>
            <p className="text-xs text-slate-400 font-mono leading-tight">V2 · Gestion de stock</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-8 shadow-xs">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-0.5">
            Connexion
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Accédez à votre espace de gestion de stock
          </p>

          <LoginForm registered={params.registered === '1'} />
        </div>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
          Pas encore de compte ?{' '}
          <Link
            href="/register"
            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium"
          >
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  )
}
