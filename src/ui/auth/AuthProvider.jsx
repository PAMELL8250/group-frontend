import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { clearAuth, loadAuth, saveAuth } from './authStorage'
import { http } from '../api/http'

export const AuthContext = createContext(null)

function mergeSessionUser(prev, next) {
  if (!next || typeof next !== 'object') return prev
  return { ...(prev || {}), ...next }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => loadAuth())

  useEffect(() => {
    saveAuth(state)
  }, [state])

  useEffect(() => {
    const { token } = state
    if (!token) return
    let cancelled = false
    ;(async () => {
      try {
        const res = await http.get('/auth/me')
        const nextUser = res.data?.data?.user ?? res.data?.user
        if (cancelled || !nextUser) return
        setState((prev) => ({
          ...prev,
          user: mergeSessionUser(prev.user, nextUser),
        }))
      } catch {
        // stale token or offline
      }
    })()
    return () => {
      cancelled = true
    }
  }, [state.token])

  const setSession = useCallback((args) => {
    setState({ token: args.token, user: args.user })
  }, [])

  const logout = useCallback(() => {
    setState({ token: null, user: null })
    clearAuth()
  }, [])

  const value = useMemo(() => ({ ...state, setSession, logout }), [state, setSession, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

