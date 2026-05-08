import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '../api/http'

/** Add units to current stock (PATCH /products/:id/stock with { add }). */
export function ProductStockControls({ productId, unit }) {
  const qc = useQueryClient()
  const [addValue, setAddValue] = useState('')

  const stockMutation = useMutation({
    mutationFn: async () => {
      const a = Number(addValue)
      if (!Number.isFinite(a) || a === 0) {
        throw new Error('Enter a non-zero number to add or remove')
      }
      const res = await http.patch(`/products/${productId}/stock`, { add: Math.trunc(a) })
      return res.data.data
    },
    onSuccess: async () => {
      setAddValue('')
      await qc.invalidateQueries({ queryKey: ['products'] })
      await qc.invalidateQueries({ queryKey: ['adminStats'] })
      await qc.invalidateQueries({ queryKey: ['product', Number(productId)] })
    },
  })

  const errMsg =
    stockMutation.isError &&
    (stockMutation.error?.response?.data?.message ||
      stockMutation.error?.message ||
      'Update failed')

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        gap: 8,
        fontSize: 12,
      }}
    >
      <label style={{ ...miniLabel, margin: 0 }}>
        Add to stock ({unit || 'units'})
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <input
            type="number"
            value={addValue}
            onChange={(e) => setAddValue(e.target.value)}
            placeholder="e.g. 50"
            style={{ ...miniInput, width: 88 }}
          />
          <button
            type="button"
            disabled={stockMutation.isPending}
            onClick={() => stockMutation.mutate()}
            style={miniBtn}
          >
            Apply
          </button>
        </div>
      </label>
      {stockMutation.isError ? <span style={{ color: '#fca5a5', alignSelf: 'center' }}>{errMsg}</span> : null}
    </div>
  )
}

const miniLabel = { display: 'block', opacity: 0.85 }
const miniInput = {
  padding: '6px 8px',
  borderRadius: 8,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(0,0,0,0.2)',
  color: '#e5e7eb',
  fontSize: 13,
}
const miniBtn = {
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid rgba(34,197,94,0.35)',
  background: 'rgba(34,197,94,0.12)',
  color: '#e5e7eb',
  cursor: 'pointer',
  fontSize: 12,
}
