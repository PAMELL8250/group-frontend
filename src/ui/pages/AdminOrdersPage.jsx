import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { http } from '../api/http'

function displayOrderStatus(status) {
  if (status === 'confirmed' || status === 'served') return 'served'
  return status
}

export function AdminOrdersPage() {
  const q = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const res = await http.get('/orders/admin/all')
      return res.data.data
    },
  })

  if (q.isLoading) return <div>Loading orders…</div>
  if (q.isError) return <div style={{ color: '#fca5a5' }}>Failed to load orders.</div>

  const orders = q.data ?? []

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <h2 style={{ margin: 0 }}>Buyer orders</h2>
      <p style={{ margin: 0, opacity: 0.85, fontSize: 14 }}>
        All orders placed by buyers. Click an order to see full details.
      </p>
      {orders.length === 0 ? <div style={{ opacity: 0.85 }}>No orders yet.</div> : null}
      <div style={{ display: 'grid', gap: 10 }}>
        {orders.map((o) => (
          <Link key={o.id} to={`/admin/orders/${o.id}`} style={rowLink}>
            <div>
              <div style={{ fontWeight: 800 }}>Order #{o.id}</div>
              <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>
                Buyer: {o.buyer?.name || `User #${o.buyerId}`} · {o.buyer?.email || ''}
              </div>
              <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>
                {o.createdAt ? new Date(o.createdAt).toLocaleString() : ''}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700 }}>{o.totalAmount} RWF</div>
              <div style={{ fontSize: 13, opacity: 0.9 }}>{displayOrderStatus(o.status)}</div>
              <div style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>View order →</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

const rowLink = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 16,
  alignItems: 'center',
  flexWrap: 'wrap',
  padding: 16,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
  color: '#e5e7eb',
  textDecoration: 'none',
}
