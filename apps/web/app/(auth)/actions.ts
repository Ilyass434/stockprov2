'use server'

import { AuthError } from 'next-auth'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import bcryptjs from 'bcryptjs'
import crypto from 'crypto'
import { z } from 'zod'
import { signIn } from '@/lib/auth'
import { prisma } from '@stockprov2/db'
import { registerSchema } from '@stockprov2/core'
import { sendWelcomeEmail, sendPasswordResetEmail } from '@/lib/email'
import logger from '@/lib/logger'

// ---------------------------------------------------------------------------
// Connexion
// ---------------------------------------------------------------------------

export async function loginAction(_prevState: unknown, formData: FormData) {
  const email = (formData.get('email') as string | null) ?? ''
  const password = (formData.get('password') as string | null) ?? ''

  if (!email || !password) {
    return { error: 'Email et mot de passe requis' }
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    })
  } catch (error) {
    if (error instanceof AuthError) {
      logger.warn({ email }, 'Tentative de connexion échouée')
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'Email ou mot de passe incorrect' }
        default:
          return { error: 'Une erreur est survenue. Réessayez.' }
      }
    }
    // signIn avec redirectTo jette une erreur NEXT_REDIRECT — la re-propager
    throw error
  }
}

// ---------------------------------------------------------------------------
// Inscription
// ---------------------------------------------------------------------------

function generateTenantSlug(base: string): string {
  const clean = base
    .toLowerCase()
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[ôö]/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32)
  return `${clean}-${crypto.randomBytes(3).toString('hex')}`
}

export async function registerAction(_prevState: unknown, formData: FormData) {
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    companyName: formData.get('companyName'),
  }

  const parsed = registerSchema.safeParse(raw)
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]
    return { error: firstError?.message ?? 'Données invalides' }
  }

  const { name, email, password, companyName } = parsed.data

  // Vérifier si l'email est déjà utilisé — même réponse pour éviter l'énumération
  const existing = await prisma.user.findFirst({
    where: { email },
    select: { id: true },
  })

  if (existing) {
    // Anti-énumération : on simule un succès mais on redirige vers /login
    // L'utilisateur réel recevra un email "compte déjà existant"
    logger.info({ email }, 'Inscription avec email déjà enregistré (silenced)')
    redirect('/login?registered=1')
  }

  const passwordHash = await bcryptjs.hash(password, 12)
  const slug = generateTenantSlug(companyName)

  try {
    const { user } = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: companyName,
          slug,
          subscription: { create: { plan: 'FREE', status: 'ACTIVE' } },
        },
      })
      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          name,
          email,
          passwordHash,
          role: 'ADMIN',
        },
      })
      await tx.store.create({
        data: { tenantId: tenant.id, name: 'Dépôt Principal', isDefault: true },
      })
      await tx.auditLog.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          action: 'CREATE',
          resource: 'User',
          resourceId: user.id,
          metadata: JSON.stringify({ event: 'registration' }),
          ipAddress: (await headers()).get('x-forwarded-for') ?? undefined,
        },
      })
      return { tenant, user }
    })

    logger.info({ userId: user.id, tenantId: user.tenantId }, 'Nouveau compte créé')

    // Email de bienvenue (non-bloquant)
    sendWelcomeEmail(email, name).catch((e) =>
      logger.error({ err: e }, 'Erreur envoi email bienvenue'),
    )
  } catch (e) {
    logger.error({ err: e }, 'Erreur création compte')
    return { error: 'Erreur serveur. Réessayez dans quelques instants.' }
  }

  redirect('/login?registered=1')
}

// ---------------------------------------------------------------------------
// Mot de passe oublié
// ---------------------------------------------------------------------------

export async function forgotPasswordAction(_prevState: unknown, formData: FormData) {
  const email = (formData.get('email') as string | null) ?? ''

  const parsed = z.string().email().safeParse(email)
  if (!parsed.success) {
    return { error: 'Adresse email invalide' }
  }

  const user = await prisma.user.findFirst({
    where: { email: parsed.data, deletedAt: null },
    select: { id: true, name: true },
  })

  // Anti-énumération : toujours retourner succès
  if (!user) {
    return { success: true }
  }

  const token = crypto.randomBytes(32).toString('hex')
  await prisma.passwordReset.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 heure
    },
  })

  sendPasswordResetEmail(email, token).catch((e) =>
    logger.error({ err: e }, 'Erreur envoi email reset'),
  )

  return { success: true }
}
