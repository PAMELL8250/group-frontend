import { Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { isBuyerUser } from '../auth/roleUtils'
import { CartAside } from './CartAside'
import { Navbar } from './Navbar'

export function Layout() {
  const { user } = useAuth()
  const showCartChrome = !user || isBuyerUser(user)

  return (
    <div style={{ minHeight: '100vh', background: '#0b1220', color: '#e5e7eb' }}>
      <Navbar />
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'center',
          gap: 0,
          maxWidth: showCartChrome ? 1420 : 1100,
          margin: '0 auto',
          padding: '24px 0 24px 16px',
          boxSizing: 'border-box',
        }}
      >
        <main style={{ flex: '1 1 480px', minWidth: 0, maxWidth: 1100, paddingRight: showCartChrome ? 8 : 16 }}>
          <Outlet />
        </main>
        {showCartChrome ? <CartAside /> : null}
      </div>
    </div>
  )
}

