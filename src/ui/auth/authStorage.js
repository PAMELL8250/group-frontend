const KEY = 'agri_market_auth_v1'

export function loadAuth() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { token: null, user: null }
    const parsed = JSON.parse(raw)
    return {
      token: typeof parsed.token === 'string' ? parsed.token : null,
      user: parsed.user ?? null,
    }
  } catch {
    return { token: null, user: null }
  }
}

export function saveAuth(state) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function clearAuth() {
  localStorage.removeItem(KEY)
}

