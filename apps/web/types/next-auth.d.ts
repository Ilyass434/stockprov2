import type { DefaultSession } from 'next-auth'
import type { JWT as DefaultJWT } from 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      tenantId: string
      role: string
    } & DefaultSession['user']
  }

  interface User {
    tenantId?: string
    role?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id?: string
    tenantId?: string
    role?: string
  }
}
