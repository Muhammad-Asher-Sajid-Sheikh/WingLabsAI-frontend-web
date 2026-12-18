import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { auth as authApi, profile as profileApi } from '../api/api'
import { getToken, setToken, setUnauthorizedHandler } from '../api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  const logout = useCallback(() => { setToken(null); setUser(null) }, [])

  const refresh = useCallback(async () => {
    const me = await profileApi.get()
    setUser(me)
    return me
  }, [])

  useEffect(() => { setUnauthorizedHandler(logout) }, [logout])

  useEffect(() => {
    if (!getToken()) return
    refresh().catch(() => setToken(null)).finally(() => setLoading(false))
  }, [refresh])

  const signIn = useCallback(async (fn, data) => {
    const { access_token } = await fn(data)
    setToken(access_token)
    return refresh()
  }, [refresh])

  const value = useMemo(() => ({
    user, loading, refresh, logout,
    login: (d) => signIn(authApi.login, d),
    register: (d) => signIn(authApi.register, d),
    loginWithGoogle: (credential) => signIn(authApi.googleLogin, credential),
  }), [user, loading, refresh, logout, signIn])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
