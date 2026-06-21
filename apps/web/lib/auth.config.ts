import type { NextAuthConfig } from 'next-auth'

// Configuration légère utilisée uniquement dans le middleware (Edge runtime).
// PAS d'import Prisma ici — le middleware Edge ne supporte pas Node.js modules.
// La config complète (avec providers Credentials/Google et appels DB) est dans auth.ts.

export const authConfig: NextAuthConfig = {
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 heures — expire même si le navigateur reste ouvert
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: 'lax' as const,
        path: '/',
        secure: process.env['NODE_ENV'] === 'production',
        // Pas de maxAge → cookie de session : supprimé à la fermeture du navigateur
      },
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user

      const isAuthPage =
        nextUrl.pathname.startsWith('/login') ||
        nextUrl.pathname.startsWith('/register') ||
        nextUrl.pathname.startsWith('/forgot-password') ||
        nextUrl.pathname.startsWith('/reset-password')

      // Pages publiques (hors auth)
      const isPublicPage =
        nextUrl.pathname === '/' ||
        nextUrl.pathname.startsWith('/api/auth')

      if (isPublicPage) return true

      // Redirige l'utilisateur connecté hors des pages auth
      if (isAuthPage && isLoggedIn) {
        return Response.redirect(new URL('/dashboard', nextUrl))
      }

      // Bloque les pages protégées pour les non-connectés
      if (!isAuthPage && !isLoggedIn) {
        return false // NextAuth redirige vers pages.signIn = '/login'
      }

      return true
    },
  },
}
