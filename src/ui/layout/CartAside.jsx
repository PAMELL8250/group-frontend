import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../auth/useAuth'
import { isBuyerUser } from '../auth/roleUtils'
import { http } from '../api/http'
import { useCart } from '../cart/useCart'

function orderErrorMessage(err) {
  if (!err) return 'Order failed'
  const msg = err.response?.data?.message
  if (msg) return msg
  if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
    return 'Cannot reach the server. Is the backend running (e.g. http://localhost:5000)?'
  }
  return err.message || 'Order failed'
}

export function CartAside() {
  const { user } = useAuth()
  const { items, setQuantity, removeItem, empty } = useCart()
  const isBuyer = isBuyerUser(user)
  const showCartForRole = !user || isBuyer
  const qc = useQueryClient()
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('mobile_money')
  const [success, setSuccess] = useState(null)

  if (!showCartForRole) return null

  const normalizedItems = useMemo(
    () =>
      (Array.isArray(items) ? items : []).map((it) => ({
        productId: Number(it.productId),
        quantity: Math.max(1, Number(it.quantity) || 1),
        snapshot: it.productSnapshot || {},
      })),
    [items],
  )

  const subtotal = normalizedItems.reduce((sum, it) => {
    const price = Number(it.snapshot?.price) || 0
    return sum + price * it.quantity
  }, 0)

  const canConfirm = normalizedItems.length > 0

  const confirmMutation = useMutation({
    mutationFn: async () => {
      const res = await http.post('/orders', {
        items: normalizedItems.map((it) => ({ productId: it.productId, quantity: it.quantity })),
        deliveryAddress: deliveryAddress.trim() || undefined,
        paymentMethod,
      })
      return res.data.data
    },
    onMutate: () => setSuccess(null),
    onSuccess: async (order) => {
      setSuccess(order)
      empty()
      await qc.invalidateQueries({ queryKey: ['products'] })
      await qc.invalidateQueries({ queryKey: ['myOrders'] })
    },
  })

  return (
    <aside id="cart-aside" style={aside}>
      <div style={asideInner}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Cart</h3>
        <p style={{ margin: '0 0 12px', opacity: 0.75, fontSize: 12 }}>
          Items you add appear here on the right.
        </p>

        {normalizedItems.length === 0 ? (
          <div style={{ opacity: 0.8, fontSize: 13 }}>No items yet. Use “Add to cart” on a product.</div>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
            {normalizedItems.map((it, index) => {
              const name = it.snapshot?.name || `Product #${it.productId}`
              const price = Number(it.snapshot?.price) || 0
              const qty = it.quantity
              const line = price * qty
              return (
                <li key={it.productId} style={itemRow}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 13 }}>
                      Item {index + 1}: {name}
                    </strong>
                    <span style={{ fontSize: 12, opacity: 0.85 }}>{line} RWF</span>
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <label style={{ fontSize: 12, opacity: 0.9, display: 'flex', alignItems: 'center', gap: 6 }}>
                      Qty
                      <input
                        type="number"
                        min={1}
                        value={qty}
                        onChange={(e) => setQuantity(it.productId, e.target.value)}
                        style={qtyInput}
                      />
                    </label>
                    <button type="button" onClick={() => removeItem(it.productId)} style={removeBtn}>
                      Remove
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {normalizedItems.length > 0 ? (
          <>
            <div
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: '1px solid rgba(255,255,255,0.10)',
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 700,
              }}
            >
              <span>Subtotal</span>
              <span>{subtotal} RWF</span>
            </div>

            <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
              <label style={miniLabel}>
                Location / delivery address
                <input
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. Kigali, Gasabo…"
                  style={miniInput}
                />
              </label>
              <label style={miniLabel}>
                Payment method
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={miniInput}>
                  <option value="mobile_money">Mobile money</option>
                  <option value="cash">Cash</option>
                </select>
              </label>

              {success ? (
                <div
                  style={{
                    padding: 10,
                    borderRadius: 12,
                    border: '1px solid rgba(34,197,94,0.35)',
                    background: 'rgba(34,197,94,0.12)',
                    fontSize: 13,
                  }}
                >
                  <strong>Order placed.</strong> #{success.id}
                  <div style={{ marginTop: 6 }}>
                    <Link to="/me/orders" style={{ color: '#86efac' }}>
                      View my orders
                    </Link>
                  </div>
                </div>
              ) : null}

              {confirmMutation.isError ? (
                <div style={{ color: '#fca5a5', fontSize: 13 }}>{orderErrorMessage(confirmMutation.error)}</div>
              ) : null}

              {isBuyer ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!canConfirm) return
                    confirmMutation.mutate()
                  }}
                  disabled={!canConfirm || confirmMutation.isPending}
                  style={confirmBtn}
                >
                  {confirmMutation.isPending ? 'Confirming…' : 'Confirm order'}
                </button>
              ) : (
                <div style={{ fontSize: 13, opacity: 0.9, lineHeight: 1.5 }}>
                  <Link to="/login" style={{ color: '#86efac', fontWeight: 700 }}>
                    Log in as a buyer
                  </Link>{' '}
                  to confirm this order.
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </aside>
  )
}

const aside = {
  flex: '0 0 300px',
  width: '100%',
  maxWidth: 320,
  alignSelf: 'flex-start',
  position: 'sticky',
  top: 72,
  maxHeight: 'calc(100vh - 88px)',
  overflow: 'auto',
}

const asideInner = {
  margin: '0 16px 24px 0',
  padding: 16,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
}

const itemRow = {
  padding: 12,
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(0,0,0,0.15)',
}

const qtyInput = {
  width: 64,
  padding: '6px 8px',
  borderRadius: 8,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(0,0,0,0.25)',
  color: '#e5e7eb',
  fontSize: 13,
}

const removeBtn = {
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid rgba(248,113,113,0.35)',
  background: 'rgba(248,113,113,0.10)',
  color: '#e5e7eb',
  cursor: 'pointer',
  fontSize: 12,
}

const miniLabel = { display: 'grid', gap: 6, fontSize: 12, opacity: 0.9 }

const miniInput = {
  padding: '9px 10px',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(0,0,0,0.25)',
  color: '#e5e7eb',
  fontSize: 13,
}

const confirmBtn = {
  display: 'block',
  textAlign: 'center',
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(34,197,94,0.35)',
  background: 'rgba(34,197,94,0.12)',
  color: '#e5e7eb',
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
}
