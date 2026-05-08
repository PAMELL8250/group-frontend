import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { http } from '../api/http'
import { useAuth } from '../auth/useAuth'
import { isBuyerUser } from '../auth/roleUtils'
import { useCart } from '../cart/useCart'

export function ProductsPage() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const allowAddToCart = !user || isBuyerUser(user)

  const q = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await http.get('/products')
      return res.data.data
    },
  })

  if (q.isLoading) return <div>Loading products…</div>
  if (q.isError) return <div>Failed to load products.</div>

  const products = q.data ?? []

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <h2 style={{ margin: 0 }}>Products</h2>
        <div style={{ opacity: 0.8, fontSize: 13 }} title="Number of products listed, not cart items">
          {products.length} product{products.length === 1 ? '' : 's'} in catalog
        </div>
      </div>

      <div style={grid}>
        {products.map((p) => {
          const stock = Number(p.quantity)
          const inStock = Number.isFinite(stock) && stock > 0
          return (
            <div key={p.id} style={card}>
              <Link to={`/products/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <div style={{ fontWeight: 800 }}>
                    {p.price} <span style={{ opacity: 0.8, fontWeight: 600 }}>RWF</span>
                  </div>
                </div>
                <div style={{ marginTop: 8, opacity: 0.85, fontSize: 13 }}>
                  Stock: {p.quantity} {p.unit || ''}
                  {!inStock ? (
                    <span style={{ marginLeft: 8, color: '#fca5a5', fontWeight: 600 }}>· Out of stock</span>
                  ) : null}
                </div>
                <div style={{ marginTop: 6, opacity: 0.75, fontSize: 12 }}>Agri Market catalog</div>
              </Link>

              {allowAddToCart ? (
                <div style={{ marginTop: 10, display: 'grid', gap: 6, position: 'relative', zIndex: 1 }}>
                  <button
                    type="button"
                    onClick={() => inStock && addItem(p, 1)}
                    disabled={!inStock}
                    title={inStock ? 'Add one to your cart' : 'Cannot add — no stock available'}
                    style={inStock ? buttonPrimary : buttonDisabled}
                  >
                    {inStock ? 'Add to cart' : 'Out of stock'}
                  </button>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
  gap: 12,
}

const card = {
  color: '#e5e7eb',
  padding: 14,
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.10)',
  background: 'rgba(255,255,255,0.04)',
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

