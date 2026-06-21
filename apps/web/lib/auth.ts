import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import bcryptjs from 'bcryptjs'
import { z } from 'zod'
import { authConfig } from './auth.config'
import { prisma } from '@stockprov2/db'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

function generateSlug(base: string): string {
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
  return `${clean}-${Math.random().toString(36).slice(2, 7)}`
}

async function createTenantForNewUser(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  opts: { name: string; email: string; googleId?: string; avatar?: string },
) {
  const slug = generateSlug(opts.name || opts.email.split('@')[0]!)
  const tenant = await tx.tenant.create({
    data: {
      name: opts.name || opts.email.split('@')[1]!,
      slug,
      subscription: { create: { plan: 'FREE', status: 'ACTIVE' } },
    },
  })
  const user = await tx.user.create({
    data: {
      tenantId: tenant.id,
      name: opts.name,
      email: opts.email,
      role: 'ADMIN',
      googleId: opts.googleId,
      avatar: opts.avatar,
    },
  })
  await tx.store.create({
    data: { tenantId: tenant.id, name: 'Dépôt Principal', isDefault: true },
  })
  return { tenant, user }
}

// ---------------------------------------------------------------------------
// NextAuth — configuration complète (Node.js runtime uniquement)
// ---------------------------------------------------------------------------

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,

  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials)
        if (!parsed.success) return null

        const { email, password } = parsed.data

        // Protection anti-énumération : même temps de réponse si user inexistant
        const user = await prisma.user.findFirst({
          where: { email, deletedAt: null },
          select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            role: true,
            tenantId: true,
            isActive: true,
          },
        })

        // bcryptjs.compare retourne false si passwordHash est null — pas de crash
        const dummyHash = '$2b$12$dummyhashtopreventtimingleakageXXXXXXXXXXXXXXXXXX'
        const isValid = await bcryptjs.compare(
          password,
          user?.passwordHash ?? dummyHash,
        )

        if (!user || !isValid || !user.isActive) return null

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          tenantId: user.tenantId,
          role: user.role,
        }
      },
    }),

    // Google OAuth — ne s'active que si les env vars sont présentes
    ...(process.env['AUTH_GOOGLE_ID'] && process.env['AUTH_GOOGLE_SECRET']
      ? [
          Google({
            clientId: process.env['AUTH_GOOGLE_ID'],
            clientSecret: process.env['AUTH_GOOGLE_SECRET'],
          }),
        ]
      : []),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== 'google') return true

      // Google OAuth : créer ou récupérer le compte
      const existingUser = await prisma.user.findFirst({
        where: { email: user.email! },
      })

      if (!existingUser) {
        const { user: newUser } = await prisma.$transaction((tx) =>
          createTenantForNewUser(tx, {
            name: user.name ?? '',
            email: user.email!,
            googleId: account.providerAccountId,
            avatar: user.image ?? undefined,
          }),
        )
        // Les champs tenantId/role sont dans notre extension next-auth.d.ts (User)
        user.id = newUser.id
        user.tenantId = newUser.tenantId
        user.role = newUser.role
      } else {
        user.id = existingUser.id
        user.tenantId = existingUser.tenantId
        user.role = existingUser.role
        if (!existingUser.googleId) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { googleId: account.providerAccountId, lastLoginAt: new Date() },
          })
        }
      }

      return true
    },

    async jwt({ token, user }) {
      if (user) {
        // user.tenantId et user.role sont dans notre extension next-auth.d.ts
        token.id = user.id
        token.tenantId = (user as typeof user & { tenantId?: string }).tenantId
        token.role = (user as typeof user & { role?: string }).role
      }
      return token
    },

    async session({ session, token }) {
      // Dot notation — token.id est string|undefined via notre JWT extension
      if (token.id) session.user.id = token.id
      if (token.tenantId) session.user.tenantId = token.tenantId
      if (token.role) session.user.role = token.role
      return session
    },
  },
})
