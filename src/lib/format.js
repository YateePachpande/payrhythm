export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
export const inrSigned = (n) => (n < 0 ? '-' : '') + inr(Math.abs(n))
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

export function addDays(date, n) {
  const d = new Date(date)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + n)
  return d
}
export const fmtDate = (d, opts = { day: 'numeric', month: 'short' }) => new Date(d).toLocaleDateString('en-IN', opts)
export const fmtLong = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
export const todayNoon = () => {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  return d
}
export const uid = () => Math.random().toString(36).slice(2, 9)

// Not secure. Demo only: a tiny hash so a typed password is not stored as plain text.
export function weakHash(s) {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return String(h)
}
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
export const validMobile = (v) => /^[6-9]\d{9}$/.test(v)
