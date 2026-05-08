import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { clearCart, loadCart, saveCart } from './cartStorage'

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => loadCart())

  useEffect(() => {
    saveCart(items)
  }, [items])

  const addItem = useCallback((product, quantity = 1) => {
    const rawId = product?.id ?? product?.productId
    const productId = Number(rawId)
    if (!Number.isFinite(productId) || productId <= 0) return
    const qty = Math.max(1, Number(quantity) || 1)

    setItems((prev) => {
      const existing = prev.find((x) => Number(x.productId) === productId)
      if (existing) {
        return prev.map((x) =>
          Number(x.productId) === productId ? { ...x, quantity: Math.max(1, Number(x.quantity) + qty) } : x,
        )
      }
      return [
        ...prev,
        {
          productId,
          quantity: qty,
          productSnapshot: {
            id: productId,
            name: product.name,
            price: product.price,
            unit: product.unit,
          },
        },
      ]
    })
  }, [])

  const setQuantity = useCallback((productId, quantity) => {
    const pid = Number(productId)
    const qty = Math.max(1, Number(quantity) || 1)
    setItems((prev) => prev.map((x) => (Number(x.productId) === pid ? { ...x, quantity: qty } : x)))
  }, [])

  const removeItem = useCallback((productId) => {
    const pid = Number(productId)
    setItems((prev) => prev.filter((x) => Number(x.productId) !== pid))
  }, [])

  const empty = useCallback(() => {
    setItems([])
    clearCart()
  }, [])

  const value = useMemo(() => ({ items, addItem, setQuantity, removeItem, empty }), [
    items,
    addItem,
    setQuantity,
    removeItem,
    empty,
  ])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

