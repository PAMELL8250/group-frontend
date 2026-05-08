const KEY = 'agri_market_cart_v1'

export function loadCart() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCart(items) {
  localStorage.setItem(KEY, JSON.stringify(Array.isArray(items) ? items : []))
}

export function clearCart() {
  localStorage.removeItem(KEY)
}

