import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { http } from '../api/http'

function displayOrderStatus(status) {
  if (status === 'confirmed' || status === 'served') return 'served'
  return status
}

export function SellerOrdersPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState('toServe')

  const queueQ = useQuery({
    queryKey: ['sellerOrders'],
    queryFn: async () => {
      const res = await http.get('/orders/seller-orders')
      return res.data.data
    },
  })

  const servedQ = useQuery({
    queryKey: ['sellerServedOrders'],
    queryFn: async () => {
      const res = await http.get('/orders/seller-orders/served')
      return res.data.data
    },
  })

  const updateStatus = useMutation({
    mutationFn: async ({ orderId, status }) => {
      const res = await http.put(`/orders/${orderId}/status`, { status })
      return res.data.data
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['sellerOrders'] })
      await qc.invalidateQueries({ queryKey: ['sellerServedOrders'] })
    },
  })

  const activeLoading = tab === 'toServe' ? queueQ.isLoading : servedQ.isLoading
  const activeError = tab === 'toServe' ? queueQ.error : servedQ.error
  const activeList = tab === 'toServe' ? queueQ.data ?? [] : servedQ.data ?? []

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <h2 style={{ margin: 0 }}>Orders</h2>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setTab('toServe')}
          style={tab === 'toServe' ? tabActive : tabIdle}
        >
          To serve
        </button>
        <button type="button" onClick={() => setTab('served')} style={tab === 'served' ? tabActive : tabIdle}>
          Served
        </button>
      </div>

      <div style={{ opacity: 0.85, fontSize: 13, maxWidth: 620, lineHeight: 1.5 }}>
        {tab === 'toServe' ? (
          <>
            Pending orders you can <strong>serve</strong> or <strong>reject</strong>. Served orders move to the
            Served tab.
          </>
        ) : (
          <>Orders marked as served (including older &quot;confirmed&quot; records).</>
        )}
      </div>

      {activeLoading ? <div>Loading…</div> : null}
      {activeError ? (
        <div style={{ color: '#fca5a5' }}>
          Failed to load.{' '}
          {(activeError?.response?.data?.message && `(${activeError.response.data.message})`) || ''}
        </div>
      ) : null}

      {updateStatus.isError ? (
        <div style={{ color: '#fca5a5' }}>
          Failed to update.{' '}
          {(updateStatus.error?.response?.data?.message && `(${updateStatus.error.response.data.message})`) || ''}
        </div>
      ) : null}

      {Array.isArray(activeList) && activeList.length === 0 && !activeLoading ? (
        <div style={{ opacity: 0.85 }}>
          {tab === 'toServe' ? 'Nothing waiting to be served.' : 'No served orders yet.'}
        </div>
      ) : null}

      <div style={{ display: 'grid', gap: 10 }}>
        {activeList.map((o) => (
          <div key={o.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ fontWeight: 900 }}>Order #{o.id}</div>
              <div style={{ opacity: 0.9 }}>
                {o.totalAmount} <span style={{ opacity: 0.8 }}>RWF</span> ·{' '}
                <span style={{ opacity: 0.85 }}>{displayOrderStatus(o.status)}</span>
              </div>
            </div>

            <div style={{ marginTop: 6, opacity: 0.85, fontSize: 13 }}>
              Buyer: {o.buyer?.name || '—'} {o.buyer?.email ? `· ${o.buyer.email}` : ''}
            </div>
            <div style={{ marginTop: 4, opacity: 0.8, fontSize: 13 }}>
              {o.createdAt ? new Date(o.createdAt).toLocaleString() : ''}
              {o.deliveryAddress ? ` · Delivery: ${o.deliveryAddress}` : ''}
            </div>

            <div style={{ marginTop: 10 }}>
              <Link to={`/seller/orders/${o.id}`} style={viewLink}>
                See order
              </Link>
            </div>

            {Array.isArray(o.OrderItems) && o.OrderItems.length > 0 ? (
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, opacity: 0.9 }}>
                {o.OrderItems.map((it) => (
                  <li key={it.id}>
                    {it.Product?.name || `Product ${it.productId}`} — {it.quantity} × {it.priceAtPurchase} RWF
                  </li>
                ))}
              </ul>
            ) : null}

            {tab === 'toServe' ? (
              <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={updateStatus.isPending || o.status !== 'pending'}
                  onClick={() => updateStatus.mutate({ orderId: o.id, status: 'served' })}
                  style={buttonServe}
                >
                  Serve
                </button>
                <button
                  type="button"
                  disabled={updateStatus.isPending || o.status !== 'pending'}
                  onClick={() => updateStatus.mutate({ orderId: o.id, status: 'cancelled' })}
                  style={buttonReject}
                >
                  Reject
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

const tabActive = {
  padding: '8px 14px',
  borderRadius: 12,
  border: '1px solid rgba(34,197,94,0.4)',
  background: 'rgba(34,197,94,0.15)',
  color: '#e5e7eb',
  cursor: 'pointer',
  fontWeight: 700,
}

const tabIdle = {
  padding: '8px 14px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(0,0,0,0.15)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

const card = {
  padding: 14,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
}

const buttonServe = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(34,197,94,0.35)',
  background: 'rgba(34,197,94,0.12)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

const buttonReject = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(248,113,113,0.35)',
  background: 'rgba(248,113,113,0.10)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

const viewLink = {
  display: 'inline-block',
  fontSize: 13,
  fontWeight: 700,
  color: '#86efac',
  textDecoration: 'none',
}
