import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { http } from '../api/http'

function displayOrderStatus(status) {
  if (status === 'confirmed' || status === 'served') return 'served'
  return status
}

export function StaffOrderDetailPage() {
  const { orderId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const isAdminRoute = location.pathname.startsWith('/admin')
  const listPath = isAdminRoute ? '/admin/orders' : '/seller/orders'

  const q = useQuery({
    queryKey: ['staffOrder', orderId],
    queryFn: async () => {
      const res = await http.get(`/orders/${orderId}`)
      return res.data.data
    },
    enabled: Boolean(orderId),
  })

  const updateStatus = useMutation({
    mutationFn: async ({ status }) => {
      const res = await http.put(`/orders/${orderId}/status`, { status })
      return res.data.data
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['staffOrder', orderId] })
      await qc.invalidateQueries({ queryKey: ['sellerOrders'] })
      await qc.invalidateQueries({ queryKey: ['sellerServedOrders'] })
      await qc.invalidateQueries({ queryKey: ['adminOrders'] })
    },
  })

  if (q.isLoading) return <div>Loading order…</div>
  if (q.isError || !q.data) {
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <button type="button" onClick={() => navigate(listPath)} style={btnGhost}>
          ← Back to orders
        </button>
        <div style={{ color: '#fca5a5' }}>Order not found or you cannot view it.</div>
      </div>
    )
  }

  const o = q.data
  const buyer = o.buyer

  return (
    <div style={{ display: 'grid', gap: 14, maxWidth: 720 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => navigate(listPath)} style={btnGhost}>
          ← Back to orders
        </button>
        <Link to={listPath} style={{ ...btnGhost, display: 'inline-block', textDecoration: 'none' }}>
          List
        </Link>
      </div>

      <div style={card}>
        <h2 style={{ marginTop: 0 }}>Order #{o.id}</h2>
        <div style={{ opacity: 0.9, fontSize: 14 }}>
          <strong>{o.totalAmount}</strong> RWF · <strong>{displayOrderStatus(o.status)}</strong>
        </div>
        <div style={{ marginTop: 8, opacity: 0.85, fontSize: 13 }}>
          {o.createdAt ? new Date(o.createdAt).toLocaleString() : ''}
        </div>
        {o.deliveryAddress ? (
          <div style={{ marginTop: 8, fontSize: 13 }}>Delivery: {o.deliveryAddress}</div>
        ) : null}
        {o.paymentMethod ? (
          <div style={{ marginTop: 4, fontSize: 13 }}>Payment: {o.paymentMethod}</div>
        ) : null}
      </div>

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Buyer</h3>
        {buyer ? (
          <div style={{ fontSize: 14, lineHeight: 1.6 }}>
            <div>
              <strong>{buyer.name}</strong>
            </div>
            <div style={{ opacity: 0.9 }}>{buyer.email}</div>
            <div style={{ opacity: 0.9 }}>{buyer.phone}</div>
            {buyer.location ? <div style={{ opacity: 0.9 }}>{buyer.location}</div> : null}
          </div>
        ) : (
          <div style={{ opacity: 0.8 }}>Buyer id: {o.buyerId}</div>
        )}
      </div>

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Items</h3>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
          {(o.OrderItems || []).map((it) => (
            <li key={it.id}>
              {it.Product?.name || `Product #${it.productId}`} — {it.quantity} × {it.priceAtPurchase} RWF
            </li>
          ))}
        </ul>
      </div>

      {o.status === 'pending' ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={updateStatus.isPending}
            onClick={() => updateStatus.mutate({ status: 'served' })}
            style={btnServe}
          >
            {updateStatus.isPending ? '…' : 'Mark as served'}
          </button>
          <button
            type="button"
            disabled={updateStatus.isPending}
            onClick={() => updateStatus.mutate({ status: 'cancelled' })}
            style={btnReject}
          >
            {updateStatus.isPending ? '…' : 'Reject order'}
          </button>
        </div>
      ) : null}

      {updateStatus.isError ? (
        <div style={{ color: '#fca5a5' }}>
          {updateStatus.error?.response?.data?.message || 'Could not update order'}
        </div>
      ) : null}
    </div>
  )
}

const card = {
  padding: 18,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
}

const btnGhost = {
  padding: '8px 12px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.18)',
  background: 'rgba(255,255,255,0.06)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

const btnServe = {
  padding: '10px 14px',
  borderRadius: 12,
  border: '1px solid rgba(34,197,94,0.35)',
  background: 'rgba(34,197,94,0.12)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

const btnReject = {
  padding: '10px 14px',
  borderRadius: 12,
  border: '1px solid rgba(248,113,113,0.35)',
  background: 'rgba(248,113,113,0.10)',
  color: '#e5e7eb',
  cursor: 'pointer',
}
