import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { createContext, use, useCallback } from 'react'

import { currentUserQueryKey } from '@/hooks/use-current-user'
import {
  login as authLogin,
  logout as authLogout,
  resetAuth,
} from '@/lib/auth-store'

export interface AuthContextValue {
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({
  children,
}: Readonly<{ children: React.ReactNode }>): React.ReactElement {
  const queryClient = useQueryClient()
  const router = useRouter()

  const login = useCallback(
    async (username: string, password: string) => {
      await authLogin(username, password)
      await queryClient.invalidateQueries({ queryKey: currentUserQueryKey })
    },
    [queryClient],
  )

  const logoutMutation = useMutation({
    mutationFn: () => authLogout(),
    meta: {
      successToast: 'auth.logoutSuccess',
      errorToast: 'auth.logoutFailed',
    },
    onSettled: async () => {
      resetAuth()

      await router.navigate({ to: '/login' })
      queryClient.clear()
    },
  })

  const logout = useCallback(() => {
    if (logoutMutation.isPending) return
    logoutMutation.mutate()
  }, [logoutMutation])

  return <AuthContext value={{ login, logout }}>{children}</AuthContext>
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
