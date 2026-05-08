/** Normalize API / stored role for comparisons (spacing, casing). */
export function normalizeRole(role) {
  return String(role ?? '').trim().toLowerCase()
}

export function isBuyerRole(role) {
  return normalizeRole(role) === 'buyer'
}

export function isBuyerUser(user) {
  return Boolean(user && isBuyerRole(user.role))
}
