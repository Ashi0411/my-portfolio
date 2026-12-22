import { createContext, useContext } from 'react'

export const AdminAuthContext = createContext({
  status: 'checking', // 'checking' | 'authenticated' | 'unauthenticated'
  user: null,
  role: null,
  isAdmin: false,
  error: null,
  signIn: async () => ({ ok: false }),
  signOut: async () => {},
  reverify: async () => {},
})

export function useAdminAuth() {
  return useContext(AdminAuthContext)
}
