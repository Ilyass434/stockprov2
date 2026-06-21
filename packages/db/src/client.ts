import { PrismaClient } from '@prisma/client'

// PrismaClient est instancié une seule fois (singleton).
// En développement, Next.js hot-reload recrée les modules — sans singleton,
// chaque reload ouvre une nouvelle connexion jusqu'à saturation du pool.

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env['NODE_ENV'] === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
  })

if (process.env['NODE_ENV'] !== 'production') {
  globalForPrisma.prisma = prisma
}
