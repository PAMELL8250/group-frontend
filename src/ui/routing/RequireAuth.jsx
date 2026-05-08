import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function RequireAuth({
  children,
  roles,
}) {
  const { user } = useAuth()
  const loc = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  if (roles && roles.length > 0) {
    const userRole = String(user.role || '').trim().toLowerCase()
    const allowed = roles.some((r) => String(r).toLowerCase() === userRole)
    if (!allowed) return <Navigate to="/products" replace />
  }

  return children
}

