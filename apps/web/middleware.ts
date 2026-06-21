import NextAuth from 'next-auth'
import { authConfig } from '@/lib/auth.config'

// Middleware léger (Edge runtime) : uniquement validation JWT, aucun appel DB.
// Prisma et bcryptjs ne sont PAS importés ici — ils ne fonctionnent pas en Edge.
export const { auth: middleware } = NextAuth(authConfig)

export const config = {
  matcher: [
    // Exclure les fichiers statiques et les routes internes Next.js
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
