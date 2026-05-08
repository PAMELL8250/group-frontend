import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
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

export function CartPage() {
  const qc = useQueryClient()
  const { items, setQuantity, removeItem, empty } = useCart()
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('mobile_money')

  // get latest product data to validate stock/price
  const productsQ = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await http.get('/products')
      return res.data.data
    },
  })

  const byId = useMemo(() => {
    const map = new Map()
    for (const p of productsQ.data || []) map.set(Number(p.id), p)
    return map
  }, [productsQ.data])

  const normalized = useMemo(() => {
    return items.map((it) => {
      const p = byId.get(Number(it.productId))
      const snapshot = it.productSnapshot || {}
      return {
        productId: Number(it.productId),
        quantity: Math.max(1, Number(it.quantity) || 1),
        product: p || snapshot,
        live: Boolean(p),
      }
    })
  }, [items, byId])

  const totals = useMemo(() => {
    const subtotal = normalized.reduce((sum, it) => sum + (Number(it.product?.price) || 0) * it.quantity, 0)
    return { subtotal }
  }, [normalized])

  const issues = useMemo(() => {
    const errs = []
    for (const it of normalized) {
      const stock = Number(it.product?.quantity)
      if (!Number.isFinite(stock)) continue
      if (it.quantity > stock) errs.push(`"${it.product?.name || it.productId}" has only ${stock} in stock.`)
    }
    return errs
  }, [normalized])

  const canCheckout = normalized.length > 0 && issues.length === 0 && !productsQ.isLoading

  const checkout = useMutation({
    mutationFn: async () => {
      const res = await http.post('/orders', {
        items: normalized.map((it) => ({ productId: it.productId, quantity: it.quantity })),
        deliveryAddress: deliveryAddress.trim() || undefined,
        paymentMethod,
      })
      return res.data.data
    },
    onSuccess: async () => {
      empty()
      await qc.invalidateQueries({ queryKey: ['products'] })
      await qc.invalidateQueries({ queryKey: ['myOrders'] })
    },
  })

  return (
    <div style={{ display: 'grid', gap: 14, maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>Cart</h2>
        <div style={{ opacity: 0.85 }}>Subtotal: {totals.subtotal} RWF</div>
      </div>

      {normalized.length === 0 ? (
        <div style={card}>
          <div style={{ opacity: 0.9 }}>Your cart is empty.</div>
          <div style={{ marginTop: 10 }}>
            <Link to="/products" style={{ color: '#86efac' }}>
              Browse products
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gap: 10 }}>
            {normalized.map((it) => (
              <div key={it.productId} style={row}>
                <div style={{ display: 'grid', gap: 4 }}>
                  <div style={{ fontWeight: 900 }}>{it.product?.name || `Product ${it.productId}`}</div>
                  <div style={{ opacity: 0.85, fontSize: 13 }}>
                    {Number(it.product?.price) || 0} RWF · stock: {it.product?.quantity ?? '—'} {it.product?.unit || ''}
                    {!it.live ? ' (not loaded)' : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) => setQuantity(it.productId, e.target.value)}
                    style={{ ...input, width: 110 }}
                  />
                  <button onClick={() => removeItem(it.productId)} style={buttonDanger} type="button">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>Confirm order</h3>

            {productsQ.isLoading ? <div>Loading latest stock…</div> : null}

            {issues.length > 0 ? (
              <div style={{ color: '#fca5a5', display: 'grid', gap: 6, marginBottom: 10 }}>
                {issues.map((x) => (
                  <div key={x}>{x}</div>
                ))}
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!canCheckout) return
                checkout.mutate()
              }}
              style={{ display: 'grid', gap: 12 }}
            >
              <label style={label}>
                Delivery address
                <input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} style={input} />
              </label>
              <label style={label}>
                Payment method
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={input}>
                  <option value="mobile_money">Mobile money</option>
                  <option value="cash">Cash</option>
                </select>
              </label>

              {checkout.isError ? <div style={{ color: '#fca5a5' }}>{orderErrorMessage(checkout.error)}</div> : null}

              <button disabled={!canCheckout || checkout.isPending} style={buttonPrimary} type="submit">
                {checkout.isPending ? 'Placing order…' : 'Confirm order'}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}

const card = {
  padding: 18,
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: 16,
  background: 'rgba(255,255,255,0.04)',
}

const row = {
  padding: 14,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(0,0,0,0.12)',
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
  alignItems: 'center',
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

const buttonDanger = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(248,113,113,0.35)',
  background: 'rgba(248,113,113,0.10)',
  color: '#e5e7eb',
  cursor: 'pointer',
}

