import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../api/http'
import { ProductStockControls } from '../components/ProductStockControls'

export function AdminDashboardPage() {
  const qc = useQueryClient()

  const [name, setName] = useState('')
  const [price, setPrice] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [unit, setUnit] = useState('kg')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')

  const statsQ = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const res = await http.get('/admin/dashboard')
      return res.data.data
    },
  })

  const usersQ = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await http.get('/users')
      return res.data.data
    },
  })

  const productsQ = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await http.get('/products')
      return res.data.data
    },
  })

  const createProduct = useMutation({
    mutationFn: async () => {
      const res = await http.post('/products', {
        name,
        price,
        quantity,
        unit,
        category: category || undefined,
        location: location || undefined,
        description: description || undefined,
      })
      return res.data.data
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['products'] })
      await qc.invalidateQueries({ queryKey: ['adminStats'] })
      setName('')
      setPrice(0)
      setQuantity(1)
      setUnit('kg')
      setCategory('')
      setLocation('')
      setDescription('')
    },
  })

  const updatePrice = useMutation({
    mutationFn: async ({ id, price: p }) => {
      const res = await http.put(`/products/${id}`, { price: p })
      return res.data.data
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['products'] })
    },
  })

  const [editingPrice, setEditingPrice] = useState({})

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <h2 style={{ margin: 0 }}>Admin settings</h2>

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Dashboard</h3>
        {statsQ.isLoading ? <div>Loading…</div> : null}
        {statsQ.isError ? <div style={{ opacity: 0.85 }}>Failed to load dashboard stats.</div> : null}
        {statsQ.data ? (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Stat label="Total users" value={statsQ.data.totalUsers} />
            <Stat label="Total sellers" value={statsQ.data.totalSellers} />
            <Stat label="Total products" value={statsQ.data.totalProducts} />
            <Stat label="Pending orders" value={statsQ.data.pendingOrders} />
          </div>
        ) : null}
      </div>

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Products — create, price &amp; stock</h3>
        <p style={{ marginTop: 0, opacity: 0.85, fontSize: 13 }}>
          Register catalog items here. Admins can create products, change prices, and add stock to existing lines.
          Sellers can add stock from <strong>My Products</strong>.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            createProduct.mutate()
          }}
          style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
        >
          <label style={label}>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} style={input} required />
          </label>
          <label style={label}>
            Price (RWF)
            <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} style={input} />
          </label>
          <label style={label}>
            Quantity
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              style={input}
            />
          </label>
          <label style={label}>
            Unit
            <input value={unit} onChange={(e) => setUnit(e.target.value)} style={input} />
          </label>
          <label style={label}>
            Category
            <input value={category} onChange={(e) => setCategory(e.target.value)} style={input} />
          </label>
          <label style={label}>
            Location
            <input value={location} onChange={(e) => setLocation(e.target.value)} style={input} />
          </label>
          <label style={{ ...label, gridColumn: '1 / -1' }}>
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} style={textarea} rows={2} />
          </label>
          {createProduct.isError ? (
            <div style={{ gridColumn: '1 / -1', color: '#fca5a5' }}>
              {createProduct.error?.response?.data?.message || 'Failed to create product'}
            </div>
          ) : null}
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" disabled={createProduct.isPending} style={buttonPrimary}>
              {createProduct.isPending ? 'Creating…' : 'Create product'}
            </button>
          </div>
        </form>

        <h4 style={{ margin: '18px 0 10px' }}>All products — price &amp; stock</h4>
        {productsQ.isLoading ? <div>Loading products…</div> : null}
        {productsQ.isError ? <div>Failed to load products.</div> : null}
        <div style={{ display: 'grid', gap: 8 }}>
          {(productsQ.data || []).map((p) => {
            const val = editingPrice[p.id] !== undefined ? editingPrice[p.id] : p.price
            return (
              <div key={p.id} style={productAdminRow}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{p.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.8 }}>
                      Catalog · current stock {p.quantity} {p.unit || ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      type="number"
                      style={{ ...input, width: 100 }}
                      value={val}
                      onChange={(e) => setEditingPrice((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))}
                    />
                    <span style={{ fontSize: 12, opacity: 0.85 }}>RWF</span>
                    <button
                      type="button"
                      style={buttonPrimary}
                      disabled={updatePrice.isPending}
                      onClick={() => {
                        const next = editingPrice[p.id] !== undefined ? editingPrice[p.id] : p.price
                        updatePrice.mutate({ id: p.id, price: next })
                      }}
                    >
                      Save price
                    </button>
                  </div>
                </div>
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <ProductStockControls productId={p.id} unit={p.unit} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>Users</h3>
        {usersQ.isLoading ? <div>Loading…</div> : null}
        {usersQ.isError ? <div>Failed to load users.</div> : null}
        {usersQ.data ? (
          <div style={{ display: 'grid', gap: 10 }}>
            {usersQ.data.map((u) => (
              <div key={u.id} style={row}>
                <div style={{ fontWeight: 800 }}>{u.name}</div>
                <div style={{ opacity: 0.9, fontSize: 13 }}>
                  {u.email} · {u.phone} · {u.role} · verified: {String(!!u.isVerified)}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div style={stat}>
      <div style={{ opacity: 0.75, fontSize: 12 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 900 }}>{value}</div>
    </div>
  )
}

const card = {
  padding: 18,
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: 16,
  background: 'rgba(255,255,255,0.04)',
}

const productAdminRow = {
  padding: 12,
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(0,0,0,0.12)',
  display: 'flex',
  flexDirection: 'column',
  gap: 0,
}

const row = {
  padding: 12,
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(0,0,0,0.12)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
}

const stat = {
  padding: 12,
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(0,0,0,0.12)',
  minWidth: 160,
}

const label = { display: 'grid', gap: 6, fontSize: 13, opacity: 0.95 }

const input = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(0,0,0,0.2)',
  color: '#e5e7eb',
}

const textarea = {
  ...input,
  resize: 'vertical',
}

const buttonPrimary = {
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid rgba(34,197,94,0.35)',
  background: 'rgba(34,197,94,0.12)',
  color: '#e5e7eb',
  cursor: 'pointer',
}
