import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { isBuyerRole } from '../auth/roleUtils'
import { useCart } from '../cart/useCart'

const linkStyle = {
  color: '#e5e7eb',
  textDecoration: 'none',
  padding: '8px 10px',
  borderRadius: 10,
}

const activeStyle = {
  ...linkStyle,
  background: 'rgba(255,255,255,0.08)',
}

export function Navbar() {
  const { user, logout } = useAuth()
  const { items } = useCart()
  const navigate = useNavigate()
  const userRole = user?.role != null ? String(user.role).trim().toLowerCase() : ''
  const cartCount = Array.isArray(items) ? items.reduce((sum, x) => sum + Math.max(0, Number(x.quantity) || 0), 0) : 0

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'rgba(11,18,32,0.9)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <Link to="/products" style={{ ...linkStyle, fontWeight: 800, letterSpacing: 0.2 }}>
          Agri Market
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <NavLink to="/products" style={({ isActive }) => (isActive ? activeStyle : linkStyle)}>
            Products
          </NavLink>

          {isBuyerRole(userRole) || !user ? (
            <span style={{ ...linkStyle, opacity: 0.9 }}>
              Cart{cartCount > 0 ? ` (${cartCount})` : ''}
            </span>
          ) : null}

          {isBuyerRole(userRole) ? (
            <NavLink
              to="/me/orders"
              style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
            >
              My Orders
            </NavLink>
          ) : null}

          {userRole === 'seller' ? (
            <>
              <NavLink
                to="/seller/products"
                style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
              >
                My Products
              </NavLink>
              <NavLink
                to="/seller/orders"
                style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
              >
                Orders
              </NavLink>
            </>
          ) : null}

          {userRole === 'admin' ? (
            <>
              <NavLink to="/admin/orders" style={({ isActive }) => (isActive ? activeStyle : linkStyle)}>
                Orders
              </NavLink>
              <NavLink to="/admin" style={({ isActive }) => (isActive ? activeStyle : linkStyle)}>
                Admin settings
              </NavLink>
            </>
          ) : null}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {user ? (
            <>
              <span style={{ opacity: 0.9, fontSize: 13 }}>
                {user.name} · <span style={{ opacity: 0.8 }}>{user.role}</span>
              </span>
              <button
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                style={buttonStyle}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={buttonLinkStyle}>
                Login
              </Link>
              <Link to="/register" style={buttonLinkStyleSecondary}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

const buttonStyle = {
  appearance: 'none',
  border: '1px solid rgba(255,255,255,0.18)',
  background: 'rgba(255,255,255,0.06)',
  color: '#e5e7eb',
  padding: '8px 12px',
  borderRadius: 12,
  cursor: 'pointer',
}

const buttonLinkStyle = {
  ...buttonStyle,
  textDecoration: 'none',
  display: 'inline-flex',
  alignItems: 'center',
}

const buttonLinkStyleSecondary = {
  ...buttonLinkStyle,
  background: 'rgba(34,197,94,0.12)',
  borderColor: 'rgba(34,197,94,0.35)',
}

