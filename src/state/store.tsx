import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'
import { seedState, uid } from './catalog'
import { lineConsumption, lineDetail, lineUnitPrice, productTitle, shiftSummary } from './pos'
import type { CartLine, Method, PosState, Product, Sale } from './types'

const KEY = 'mrkiro-pos-v1'

export type Action =
  | { type: 'openShift'; openingCash: number }
  | { type: 'addWithdrawal'; amount: number; reason: string }
  | { type: 'closeShift'; countedCash: number }
  | { type: 'completeSale'; lines: CartLine[]; method: Method; received: number; saleId: string }
  | { type: 'upsertProduct'; product: Product }
  | { type: 'deleteProduct'; id: string }
  | { type: 'toggleProduct'; id: string }
  | { type: 'adjustStock'; id: string; delta: number }
  | { type: 'setStock'; id: string; qty?: number; min?: number }
  | { type: 'reset' }

function reducer(s: PosState, a: Action): PosState {
  switch (a.type) {
    case 'openShift': {
      if (s.currentShiftId) return s
      const shift = { id: uid(), cashier: s.cashier, openedAt: Date.now(), openingCash: a.openingCash, withdrawals: [] }
      return { ...s, shifts: [...s.shifts, shift], currentShiftId: shift.id }
    }
    case 'addWithdrawal':
      return {
        ...s,
        shifts: s.shifts.map((sh) => (sh.id === s.currentShiftId ? { ...sh, withdrawals: [...sh.withdrawals, { id: uid(), amount: a.amount, reason: a.reason, at: Date.now() }] } : sh)),
      }
    case 'closeShift': {
      const shift = s.shifts.find((x) => x.id === s.currentShiftId)
      if (!shift) return s
      const sum = shiftSummary(shift, s.sales)
      return {
        ...s,
        currentShiftId: null,
        shifts: s.shifts.map((sh) => (sh.id === shift.id ? { ...sh, closedAt: Date.now(), expectedCash: sum.expectedCash, countedCash: a.countedCash } : sh)),
      }
    }
    case 'completeSale': {
      if (!s.currentShiftId || a.lines.length === 0) return s
      const lines = a.lines.map((l) => {
        const p = s.products.find((x) => x.id === l.productId)!
        const unit = lineUnitPrice(l, s.products)
        return { productId: l.productId, name: productTitle(p), detail: lineDetail(l, s.products), qty: l.qty, unitPrice: unit, total: unit * l.qty }
      })
      const total = lines.reduce((x, l) => x + l.total, 0)
      const received = a.method === 'efectivo' ? Math.max(a.received, total) : total
      const sale: Sale = { id: a.saleId, folio: s.nextFolio, at: Date.now(), shiftId: s.currentShiftId, lines, total, method: a.method, received, change: received - total }
      const used: Record<string, number> = {}
      for (const l of a.lines) for (const [k, v] of Object.entries(lineConsumption(l, s.products))) used[k] = (used[k] ?? 0) + v * l.qty
      const stock = s.stock.map((it) => (used[it.id] ? { ...it, qty: Math.max(0, Math.round((it.qty - used[it.id]) * 100) / 100) } : it))
      return { ...s, sales: [...s.sales, sale], stock, nextFolio: s.nextFolio + 1 }
    }
    case 'upsertProduct': {
      const exists = s.products.some((p) => p.id === a.product.id)
      return { ...s, products: exists ? s.products.map((p) => (p.id === a.product.id ? a.product : p)) : [...s.products, a.product] }
    }
    case 'deleteProduct':
      return { ...s, products: s.products.filter((p) => p.id !== a.id) }
    case 'toggleProduct':
      return { ...s, products: s.products.map((p) => (p.id === a.id ? { ...p, active: !p.active } : p)) }
    case 'adjustStock':
      return { ...s, stock: s.stock.map((it) => (it.id === a.id ? { ...it, qty: Math.max(0, Math.round((it.qty + a.delta) * 100) / 100) } : it)) }
    case 'setStock':
      return { ...s, stock: s.stock.map((it) => (it.id === a.id ? { ...it, qty: a.qty ?? it.qty, min: a.min ?? it.min } : it)) }
    case 'reset':
      return seedState()
  }
}

function load(): PosState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PosState
      if (parsed.version === 1) return parsed
    }
  } catch {
    /* almacenamiento no disponible: se usa el demo en memoria */
  }
  return seedState()
}

const Ctx = createContext<{ state: PosState; dispatch: Dispatch<Action> } | null>(null)

export function PosProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* sin almacenamiento: el demo sigue funcionando en memoria */
    }
  }, [state])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export function usePos() {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePos fuera de PosProvider')
  return v
}

export const currentShift = (s: PosState) => s.shifts.find((x) => x.id === s.currentShiftId) ?? null
