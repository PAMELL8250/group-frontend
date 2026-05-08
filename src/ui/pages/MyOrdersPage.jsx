import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../api/http'

function displayOrderStatus(status) {
  if (status === 'confirmed' || status === 'served') return 'served'
  return status
}

export function MyOrdersPage() {
  const qc = useQueryClient()

  const q = useQuery({
    queryKey: ['myOrders'],
    queryFn: async () => {
      const res = await http.get('/orders/my-orders')
      return res.data.data
    },
  })

  const del = useMutation({
    mutationFn: async (orderId) => {
      const res = await http.delete(`/orders/${orderId}`)
      return res.data.data
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['myOrders'] })
    },
  })

  if (q.isLoading) return <div>Loading your orders…</div>
  if (q.isError) return <div>Failed to load orders.</div>

  const orders = q.data ?? []

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <h2 style={{ margin: 0 }}>My Orders</h2>
      {orders.length === 0 ? <div style={{ opacity: 0.85 }}>No orders yet.</div> : null}

      {orders.map((o) => (
        <div key={o.id} style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 800 }}>Order #{o.id}</div>
            <div style={{ opacity: 0.9 }}>
              {o.totalAmount} <span style={{ opacity: 0.8 }}>RWF</span> ·{' '}
              <span style={{ opacity: 0.85 }}>{displayOrderStatus(o.status)}</span>
            </div>
          </div>
          <div style={{ marginTop: 6, opacity: 0.8, fontSize: 13 }}>
            {new Date(o.createdAt).toLocaleString()}
          </div>
          {o.deliveryAddress ? (
            <div style={{ marginTop: 6, opacity: 0.85, fontSize: 13 }}>Delivery: {o.deliveryAddress}</div>
          ) : null}
          {o.OrderItems && o.OrderItems.length > 0 ? (
            <ul style={{ margin: '10px 0 0', paddingLeft: 18, opacity: 0.9 }}>
              {o.OrderItems.map((it) => (
                <li key={it.id}>
                  {it.Product?.name || `Product ${it.Product?.id ?? ''}`} — {it.quantity} × {it.priceAtPurchase} RWF
                </li>
              ))}
            </ul>
          ) : null}

          {(o.status === 'pending' || o.status === 'cancelled') ? (
            <div style={{ marginTop: 12, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                style={buttonDanger}
                disabled={del.isPending}
                onClick={() => del.mutate(o.id)}
              >
                {del.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

const card = {
  padding: 14,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
}

const buttonDanger = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(248,113,113,0.35)',
  background: 'rgba(248,113,113,0.10)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

