import { INCLUDE_OPTIONS, proteinOf } from './catalog'
import type { CartLine, Product, Sale, Shift, StockItem } from './types'

export const money = (n: number) => '$' + Math.round(n).toLocaleString('es-MX')

export const portionLabel = (id: string, qty: number, products: Product[]) => {
  const opt = INCLUDE_OPTIONS.find((o) => o.id === id && o.qty === qty)
  if (opt) return opt.label
  const p = products.find((x) => x.id === id)
  return (qty > 1 ? `${qty} ` : '') + (p?.name ?? id)
}

export const includesText = (p: Product, products: Product[]) =>
  (p.includes ?? []).map((i) => portionLabel(i.id, i.qty, products)).join(' · ')

export const productTitle = (p: Product) => (p.number ? `Paquete ${p.number} · ${p.name}` : p.name)

export function lineUnitPrice(line: CartLine, products: Product[]) {
  const p = products.find((x) => x.id === line.productId)
  if (!p) return 0
  const extras = line.extras.reduce((a, id) => a + (products.find((x) => x.id === id)?.price ?? 0), 0)
  return p.price + extras
}

export function lineDetail(line: CartLine, products: Product[]) {
  const p = products.find((x) => x.id === line.productId)
  if (!p) return ''
  const name = (id: string) => products.find((x) => x.id === id)?.name.toLowerCase() ?? id
  if (p.kind !== 'paquete') return `${money(p.price)} c/u`
  const kept = (p.includes ?? []).filter((i) => !line.removed.includes(i.id)).map((i) => portionLabel(i.id, i.qty, products))
  const parts = [kept.join(' · ')]
  if (line.removed.length) parts.push('Sin ' + line.removed.map(name).join(', '))
  if (line.swaps.length) parts.push('Cambio: ' + line.swaps.map(name).join(', '))
  if (line.extras.length) parts.push('Extra: ' + line.extras.map(name).join(', '))
  if (line.note.trim()) parts.push('Nota: ' + line.note.trim())
  return parts.filter(Boolean).join(' · ')
}

export const isCustomized = (l: CartLine) => l.removed.length + l.swaps.length + l.extras.length > 0 || l.note.trim() !== ''

/** Lo que una unidad de la línea descuenta del inventario: stockId → cantidad. */
export function lineConsumption(line: CartLine, products: Product[]): Record<string, number> {
  const out: Record<string, number> = {}
  const add = (stockId: string | undefined, qty: number) => {
    if (!stockId) return
    out[stockId] = (out[stockId] ?? 0) + qty
  }
  const p = products.find((x) => x.id === line.productId)
  if (!p) return out
  const addProduct = (id: string, n: number) => {
    const c = products.find((x) => x.id === id)
    if (c) add(c.stockId, (c.stockQty ?? 1) * n)
  }
  if (p.kind === 'paquete') {
    const pr = proteinOf(p)
    if (pr) add(pr.stockId, pr.qty)
    for (const i of p.includes ?? []) if (!line.removed.includes(i.id)) addProduct(i.id, i.qty)
    for (const s of line.swaps) addProduct(s, 1)
    for (const e of line.extras) addProduct(e, 1)
  } else {
    add(p.stockId, p.stockQty ?? 1)
  }
  return out
}

/** Cuántas unidades se pueden vender según la pieza principal (pollo, carne o el propio complemento). */
export function sellableUnits(p: Product, stock: StockItem[]): number {
  const pr = proteinOf(p)
  const stockId = pr ? pr.stockId : p.stockId
  const per = pr ? pr.qty : p.stockQty ?? 1
  const item = stock.find((s) => s.id === stockId)
  if (!item || per <= 0) return Infinity
  return Math.floor(item.qty / per + 1e-9)
}

export const stockLevel = (s: StockItem) => (s.qty <= s.min ? 'bajo' : s.qty <= s.min * 2 ? 'medio' : 'ok')

export function shiftSummary(shift: Shift, sales: Sale[]) {
  const mine = sales.filter((s) => s.shiftId === shift.id)
  const by = (m: string) => mine.filter((s) => s.method === m).reduce((a, s) => a + s.total, 0)
  const efectivo = by('efectivo')
  const tarjeta = by('tarjeta')
  const transferencia = by('transferencia')
  const withdrawals = shift.withdrawals.reduce((a, w) => a + w.amount, 0)
  return {
    count: mine.length,
    total: efectivo + tarjeta + transferencia,
    efectivo,
    tarjeta,
    transferencia,
    withdrawals,
    expectedCash: shift.openingCash + efectivo - withdrawals,
  }
}

export const isToday = (t: number) => new Date(t).toDateString() === new Date().toDateString()

export const timeText = (t: number) => new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })
