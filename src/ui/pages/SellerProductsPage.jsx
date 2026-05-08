import { useQuery } from '@tanstack/react-query'
import { http } from '../api/http'
import { ProductStockControls } from '../components/ProductStockControls'

export function SellerProductsPage() {
  const productsQ = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await http.get('/products')
      return res.data.data
    },
  })

  const list = productsQ.data ?? []

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <h2 style={{ margin: 0 }}>My Products — stock</h2>
      <div style={card}>
        <p style={{ marginTop: 0, opacity: 0.9, fontSize: 14 }}>
          You can <strong>add units</strong> to existing catalog stock (restock). Pricing and new products are managed by{' '}
          <strong>admin</strong>. Use a negative amount to reduce stock (cannot go below zero).
        </p>
        {productsQ.isLoading ? <div>Loading…</div> : null}
        {productsQ.isError ? <div>Failed to load products.</div> : null}
        {list.length === 0 && !productsQ.isLoading ? <div style={{ opacity: 0.85 }}>No products yet.</div> : null}
        <div style={{ display: 'grid', gap: 12 }}>
          {list.map((p) => (
            <div key={p.id} style={row}>
              <div style={{ flex: '1 1 180px' }}>
                <div style={{ fontWeight: 800 }}>{p.name}</div>
                <div style={{ opacity: 0.9, fontSize: 13 }}>
                  {p.price} RWF · stock {p.quantity} {p.unit || ''}
                </div>
              </div>
              <ProductStockControls productId={p.id} unit={p.unit} />
            </div>
          ))}
        </div>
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

const row = {
  padding: 12,
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(0,0,0,0.12)',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
}
