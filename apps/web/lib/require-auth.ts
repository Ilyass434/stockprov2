import { redirect } from 'next/navigation'
import { auth } from './auth'

export interface AuthUser {
  id: string
  tenantId: string
  role: string
  name: string
  email: string
}

export async function requireAuth(): Promise<AuthUser> {
  const session = await auth()
  const user = session?.user
  if (!user?.id || !(user as AuthUser).tenantId) redirect('/login')
  return user as unknown as AuthUser
}
