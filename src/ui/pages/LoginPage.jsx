import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { http } from '../api/http'
import { useAuth } from '../auth/useAuth'

export function LoginPage() {
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { setSession } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    const regEmail = loc.state?.registeredEmail
    if (typeof regEmail === 'string' && regEmail.trim()) {
      setEmail(regEmail.trim())
    }
  }, [loc.state])

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await http.post('/auth/login', { email, password })
      const { user, token } = res.data.data
      setSession({ user, token })
      nav(loc.state?.from || '/products', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={card}>
      <h2 style={{ marginTop: 0 }}>Login</h2>
      {loc.state?.fromRegister ? (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            border: '1px solid rgba(34,197,94,0.35)',
            background: 'rgba(34,197,94,0.10)',
            fontSize: 14,
            marginBottom: 4,
          }}
        >
          Account created. Sign in below with the password you chose.
        </div>
      ) : null}
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <label style={label}>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} style={input} />
        </label>
        <label style={label}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={input}
          />
        </label>
        {error ? <div style={{ color: '#fca5a5' }}>{error}</div> : null}
        <button disabled={loading} style={buttonPrimary} type="submit">
          {loading ? 'Signing in…' : 'Login'}
        </button>
      </form>
      <p style={{ marginBottom: 0, opacity: 0.9 }}>
        No account? <Link to="/register">Create one</Link>
      </p>
    </div>
  )
}

const card = {
  maxWidth: 420,
  margin: '0 auto',
  padding: 18,
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: 16,
  background: 'rgba(255,255,255,0.04)',
}

const label = { display: 'grid', gap: 6, fontSize: 13, opacity: 0.95 }

const input = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(0,0,0,0.2)',
  color: '#e5e7eb',
}

const buttonPrimary = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(34,197,94,0.35)',
  background: 'rgba(34,197,94,0.12)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

