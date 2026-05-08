import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../api/http'
import { useAuth } from '../auth/useAuth'
import { isBuyerUser } from '../auth/roleUtils'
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

export function ProductDetailsPage() {
  const { id } = useParams()
  const productId = Number(id)
  const { user } = useAuth()
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('mobile_money')
  const [orderSuccess, setOrderSuccess] = useState(null)
  const qc = useQueryClient()

  const isBuyer = isBuyerUser(user)
  const allowAddToCart = !user || isBuyer

  useEffect(() => {
    setOrderSuccess(null)
  }, [productId])

  const q = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const res = await http.get(`/products/${productId}`)
      return res.data.data
    },
    enabled: Number.isFinite(productId) && productId > 0,
  })

  const orderMutation = useMutation({
    mutationFn: async () => {
      const quantity = Math.max(1, Number(qty) || 1)
      const res = await http.post('/orders', {
        items: [{ productId, quantity }],
        deliveryAddress: deliveryAddress.trim() || undefined,
        paymentMethod,
      })
      return res.data.data
    },
    onMutate: () => {
      setOrderSuccess(null)
    },
    onSuccess: async (order) => {
      setOrderSuccess(order)
      await qc.invalidateQueries({ queryKey: ['product', productId] })
      await qc.invalidateQueries({ queryKey: ['products'] })
      await qc.invalidateQueries({ queryKey: ['myOrders'] })
    },
  })

  const product = q.data
  const stockCount = product != null ? Number(product.quantity) : NaN
  const inStock = Number.isFinite(stockCount) && stockCount > 0
  const qtyValid = Number(qty) >= 1 && Number.isFinite(Number(qty))
  const hasStock = Boolean(product && inStock)
  const canOrder = useMemo(
    () => isBuyer && product && qtyValid && hasStock && Number(qty) <= product.quantity,
    [isBuyer, product, qtyValid, hasStock, qty],
  )

  if (q.isLoading) return <div>Loading…</div>
  if (q.isError || !product) return <div>Product not found.</div>

  return (
    <div style={{ display: 'grid', gap: 14, maxWidth: 780 }}>
      <div style={card}>
        <h2 style={{ marginTop: 0 }}>{product.name}</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', opacity: 0.9 }}>
          <strong>
            {product.price} <span style={{ opacity: 0.8, fontWeight: 600 }}>RWF</span>
          </strong>
          <span style={{ opacity: 0.7 }}>·</span>
          <span>
            Stock: {product.quantity} {product.unit || ''}
            {!inStock ? <span style={{ color: '#fca5a5' }}> (out of stock)</span> : null}
          </span>
          {product.location ? (
            <>
              <span style={{ opacity: 0.7 }}>·</span>
              <span>{product.location}</span>
            </>
          ) : null}
        </div>
        {product.description ? <p style={{ opacity: 0.85 }}>{product.description}</p> : null}
        <div style={{ opacity: 0.75, fontSize: 13 }}>Sold by Agri Market</div>

        {allowAddToCart ? (
          <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => inStock && addItem(product, 1)}
              disabled={!inStock}
              title={inStock ? 'Add one to your cart' : 'Cannot add — no stock available'}
              style={inStock ? buttonPrimary : buttonDisabled}
            >
              {inStock ? 'Add to cart' : 'Out of stock'}
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('cart-aside')?.scrollIntoView({ behavior: 'smooth' })}
              style={{ ...buttonPrimary, cursor: 'pointer' }}
            >
              View cart
            </button>
            <span style={{ fontSize: 12, opacity: 0.75 }}>Cart is on the right on wide screens.</span>
          </div>
        ) : null}
      </div>

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Order</h3>
        {!user ? (
          <div style={{ opacity: 0.9, display: 'grid', gap: 10 }}>
            <div>
              You can <strong>add to cart</strong> above. Open the <strong>cart panel on the right</strong> (or tap
              “View cart” here), then log in as a <strong>buyer</strong> to confirm—or sign in below to place an order
              from this page.
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/login" style={{ ...buttonPrimary, textDecoration: 'none', display: 'inline-block' }}>
                Login
              </Link>
              <Link to="/register" style={{ ...buttonPrimary, textDecoration: 'none', display: 'inline-block' }}>
                Register as buyer
              </Link>
            </div>
          </div>
        ) : !isBuyer ? (
          <div style={{ opacity: 0.85 }}>
            Only accounts with role <strong>buyer</strong> can place orders. You are logged in as{' '}
            <strong>{user.role}</strong>. Use a buyer account or register a new one.
          </div>
        ) : !hasStock ? (
          <div style={{ opacity: 0.85 }}>This product is out of stock.</div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!canOrder) return
              orderMutation.mutate()
            }}
            style={{ display: 'grid', gap: 12 }}
          >
            {orderSuccess ? (
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  border: '1px solid rgba(34,197,94,0.35)',
                  background: 'rgba(34,197,94,0.12)',
                }}
              >
                <strong>Order placed.</strong> Order #{orderSuccess.id} — total {orderSuccess.totalAmount} RWF.
                <div style={{ marginTop: 8 }}>
                  <Link to="/me/orders" style={{ color: '#86efac' }}>
                    View my orders
                  </Link>
                </div>
              </div>
            ) : null}

            <label style={label}>
              Quantity
              <input
                type="number"
                min={1}
                max={product.quantity}
                value={qty}
                onChange={(e) => {
                  const v = e.target.value
                  setQty(v === '' ? '' : Number(v))
                }}
                style={input}
              />
            </label>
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

            {orderMutation.isError ? (
              <div style={{ color: '#fca5a5' }}>{orderErrorMessage(orderMutation.error)}</div>
            ) : null}

            {!canOrder && isBuyer && hasStock ? (
              <div style={{ opacity: 0.8, fontSize: 13 }}>
                Choose a quantity between 1 and {product.quantity}.
              </div>
            ) : null}

            <button disabled={!canOrder || orderMutation.isPending} style={buttonPrimary} type="submit">
              {orderMutation.isPending ? 'Placing order…' : 'Place order'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

const card = {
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

const buttonDisabled = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
  color: 'rgba(229,231,235,0.55)',
  cursor: 'not-allowed',
}

