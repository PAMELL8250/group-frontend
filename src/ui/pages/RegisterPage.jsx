import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { http } from '../api/http'

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('buyer')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await http.post('/auth/register', {
        name,
        email,
        phone,
        password,
        role,
      })
      const msg = res.data?.message || 'Registration successful.'
      window.alert(`${msg} Please log in with your email and password.`)
      nav('/login', { replace: true, state: { fromRegister: true, registeredEmail: email } })
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={card}>
      <h2 style={{ marginTop: 0 }}>Create account</h2>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <label style={label}>
          Full name
          <input value={name} onChange={(e) => setName(e.target.value)} style={input} />
        </label>
        <label style={label}>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} style={input} />
        </label>
        <label style={label}>
          Phone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} style={input} />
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
        <label style={label}>
          Account type
          <select value={role} onChange={(e) => setRole(e.target.value)} style={input}>
            <option value="buyer">Customer (buyer)</option>
            <option value="seller">Saler (seller)</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        {error ? <div style={{ color: '#fca5a5' }}>{error}</div> : null}
        <button disabled={loading} style={buttonPrimary} type="submit">
          {loading ? 'Creating…' : 'Register'}
        </button>
      </form>

      <p style={{ marginBottom: 0, opacity: 0.9 }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  )
}

const card = {
  maxWidth: 520,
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

