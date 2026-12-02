// Currency and date helpers. Indian rupee formatting (lakh/crore grouping) to match the original app.

const currencyFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const currencyFormatter2 = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(amount, { decimals = false } = {}) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return '₹0'
  const formatter = decimals ? currencyFormatter2 : currencyFormatter
  const abs = formatter.format(Math.abs(value))
  return value < 0 ? `-₹${abs}` : `₹${abs}`
}

export function formatCompactCurrency(amount) {
  const value = Number(amount) || 0
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(1)}Cr`
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`
  return formatCurrency(value)
}

export function formatPercent(ratio, decimals = 0) {
  if (!Number.isFinite(ratio)) return '0%'
  return `${(ratio * 100).toFixed(decimals)}%`
}

export function parseISODate(iso) {
  if (!iso) return new Date()
  const [year, month, day] = String(iso).split('-').map(Number)
  return new Date(year || 1970, (month || 1) - 1, day || 1)
}

export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function addDays(iso, days) {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function daysBetween(fromISO, toISO) {
  const from = parseISODate(fromISO)
  const to = parseISODate(toISO)
  return Math.round((to.getTime() - from.getTime()) / 86400000)
}

export function formatDate(iso, options) {
  return parseISODate(iso).toLocaleDateString('en-IN', options || { day: 'numeric', month: 'short' })
}

export function formatLongDate(iso) {
  return parseISODate(iso).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function relativeDay(iso, today = todayISO()) {
  const diff = daysBetween(iso, today)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff === -1) return 'Tomorrow'
  return formatDate(iso)
}

export function weekdayShort(iso) {
  return parseISODate(iso).toLocaleDateString('en-US', { weekday: 'short' })
}

export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
