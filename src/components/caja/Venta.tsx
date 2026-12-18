import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { enter, pop, tweenNumber } from '../../lib/motion'
import { uid } from '../../state/catalog'
import { includesText, isCustomized, lineConsumption, lineDetail, lineUnitPrice, money, productTitle } from '../../state/pos'
import { usePos } from '../../state/store'
import type { CartLine, Method, Product } from '../../state/types'
import { Icon, Kbd, Stepper } from '../ui/ui'
import { CajaHeader } from './CajaHeader'
import { CustomizeModal } from './CustomizeModal'
import { DoneModal } from './DoneModal'

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const METHODS: [Method, string][] = [['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta'], ['transferencia', 'Transfer.']]

export function Venta({ onAdmin }: { onAdmin: () => void }) {
  const { state, dispatch } = usePos()
  const { products, stock } = state
  const [cart, setCart] = useState<CartLine[]>([])
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState<Method>('efectivo')
  const [received, setReceived] = useState<number | 'exact'>('exact')
  const [custom, setCustom] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [doneId, setDoneId] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const visible = products.filter((p) => p.active)
  const q = norm(search.trim())
  const match = (p: Product) => !q || norm(productTitle(p)).includes(q) || (p.number !== undefined && String(p.number) === q)
  const packages = visible.filter((p) => p.kind === 'paquete' && match(p)).sort((a, b) => (a.number ?? 99) - (b.number ?? 99))
  const sides = visible.filter((p) => p.kind !== 'paquete' && match(p))

  // Inventario que ya ocupa el pedido, para no vender lo que no hay.
  const used = useMemo(() => {
    const u: Record<string, number> = {}
    for (const l of cart) for (const [k, v] of Object.entries(lineConsumption(l, products))) u[k] = (u[k] ?? 0) + v * l.qty
    return u
  }, [cart, products])
  const available = useCallback(
    (p: Product) => {
      const one = lineConsumption({ lineId: '', productId: p.id, qty: 1, removed: [], swaps: [], extras: [], note: '' }, products)
      let n = Infinity
      for (const [id, per] of Object.entries(one)) {
        const it = stock.find((s) => s.id === id)
        if (it && per > 0) n = Math.min(n, Math.floor((it.qty - (used[id] ?? 0)) / per + 1e-9))
      }
      return n
    },
    [products, stock, used],
  )

  const qtyInCart = (id: string) => cart.filter((l) => l.productId === id).reduce((a, l) => a + l.qty, 0)

  const add = useCallback(
    (p: Product) => {
      if (available(p) < 1) return
      setCart((c) => {
        const i = c.findIndex((l) => l.productId === p.id && !isCustomized(l))
        if (i >= 0) return c.map((l, j) => (j === i ? { ...l, qty: l.qty + 1 } : l))
        return [...c, { lineId: uid(), productId: p.id, qty: 1, removed: [], swaps: [], extras: [], note: '' }]
      })
      pop(cardRefs.current[p.id])
    },
    [available],
  )

  const changeQty = (lineId: string, d: number) => {
    const line = cart.find((l) => l.lineId === lineId)
    if (!line) return
    if (d > 0) {
      const p = products.find((x) => x.id === line.productId)
      if (p && available(p) < 1) return
    }
    setCart((c) => c.map((l) => (l.lineId === lineId ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0))
  }

  const total = cart.reduce((a, l) => a + lineUnitPrice(l, products) * l.qty, 0)
  const items = cart.reduce((a, l) => a + l.qty, 0)
  const customNum = Number(custom) || 0
  const recv = method !== 'efectivo' ? total : custom ? customNum : received === 'exact' ? total : received
  const change = method === 'efectivo' ? recv - total : 0
  const short = method === 'efectivo' && recv < total
  const canCharge = total > 0 && !short

  const resetSale = useCallback(() => {
    setCart([])
    setMethod('efectivo')
    setReceived('exact')
    setCustom('')
    setDoneId(null)
    setSearch('')
  }, [])

  const charge = useCallback(() => {
    if (!canCharge) return
    const saleId = uid()
    dispatch({ type: 'completeSale', lines: cart, method, received: recv, saleId })
    setDoneId(saleId)
  }, [canCharge, cart, method, recv, dispatch])

  // Atajos de teclado del cajero.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editing || doneId || document.querySelector('[role="dialog"]')) return
      const inInput = e.target instanceof HTMLInputElement
      if (e.key === 'F2' || (e.key === '/' && !inInput)) {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }
      if (inInput) return
      if (/^[1-9]$/.test(e.key)) {
        const p = visible.find((x) => x.kind === 'paquete' && x.number === Number(e.key))
        if (p) add(p)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        charge()
      } else if (e.key === 'Delete') {
        setCart([])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing, doneId, visible, add, charge])

  // Total con conteo animado.
  const [shown, setShown] = useState(total)
  const last = useRef(total)
  useEffect(() => {
    const stop = tweenNumber(last.current, total, (n) => setShown(n))
    last.current = total
    return stop
  }, [total])

  const linesRef = useRef<HTMLDivElement>(null)
  const prevIds = useRef<string[]>([])
  useGSAP(() => {
    const ids = cart.map((l) => l.lineId)
    const fresh = ids.filter((id) => !prevIds.current.includes(id))
    prevIds.current = ids
    const els = fresh.map((id) => linesRef.current?.querySelector(`[data-line="${id}"]`)).filter(Boolean) as Element[]
    if (els.length) enter(els, { x: 12, y: 0 })
  }, [cart.length])

  const editingLine = cart.find((l) => l.lineId === editing)
  const doneSale = state.sales.find((s) => s.id === doneId)

  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearch('')
      e.currentTarget.blur()
    }
    if (e.key === 'Enter') {
      const list = [...packages, ...sides]
      if (list.length >= 1) {
        add(list[0])
        setSearch('')
        e.currentTarget.blur()
      }
    }
  }

  return (
    <div className="flex h-dvh flex-col">
      <CajaHeader onAdmin={onAdmin}>
        <label className="flex h-10 min-w-0 max-w-[420px] flex-1 items-center gap-2.5 rounded-[10px] bg-ink-2 px-3 text-sand focus-within:ring-2 focus-within:ring-yolk">
          <Icon name="search" size={16} />
          <input ref={searchRef} type="search" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={onSearchKey} placeholder="Buscar producto" aria-label="Buscar producto"
            className="min-w-0 flex-1 bg-transparent text-[14px] text-paper outline-none placeholder:text-sand" />
          <kbd className="hidden rounded-[5px] border border-ink-3 px-1.5 py-0.5 text-[11px] font-bold sm:inline">F2</kbd>
        </label>
        <span className="flex-1" />
      </CajaHeader>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <main className="flex flex-col gap-3.5 px-[18px] py-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="font-display text-[26px]" style={{ fontStretch: '75%' }}>Paquetes</h1>
            <span className="hidden text-[12px] text-muted sm:inline">Clic o tecla del número para agregar</span>
          </div>
          {packages.length === 0 && <p className="text-[14px] text-muted">Ningún paquete coincide con “{search}”.</p>}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">
            {packages.map((p) => {
              const n = qtyInCart(p.id)
              const left = available(p)
              const out = left < 1
              const tag = p.proteinKey?.startsWith('carne') ? 'bg-carne text-carne' : 'bg-kiro text-kiro'
              return (
                <button key={p.id} ref={(el) => { cardRefs.current[p.id] = el }} type="button" disabled={out} onClick={() => add(p)}
                  className={`relative flex min-h-[136px] flex-col gap-1.5 rounded-[14px] border-[1.5px] p-3 text-left transition-colors ${n ? 'border-ink bg-picked' : 'border-line bg-card hover:border-ink'} disabled:opacity-50 disabled:hover:border-line`}>
                  <span className={`flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[.06em] ${tag.split(' ')[1]}`}>
                    <kbd className={`grid h-5 min-w-5 place-items-center rounded-[5px] text-[11px] text-white ${tag.split(' ')[0]}`}>{p.number}</kbd>
                    Paquete {p.number}
                  </span>
                  <span className="font-display text-[22px] leading-none">{p.name}</span>
                  <span className="text-[12px] leading-snug text-body">{includesText(p, products)}</span>
                  <span className="mt-auto flex items-center gap-2">
                    <span className="rounded-full bg-yolk px-[11px] pb-1 pt-[3px] text-[19px] font-black" style={{ fontStretch: '85%' }}>{money(p.price)}</span>
                    {out ? <span className="text-[11px] font-extrabold text-kiro-dark">Agotado</span> : left <= 5 && <span className="text-[11px] font-bold text-warn">Quedan {left}</span>}
                  </span>
                  {n > 0 && <span className="absolute -right-2 -top-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-paper bg-ink px-2 text-[13px] font-extrabold text-white">{n}</span>}
                </button>
              )
            })}
          </div>

          {sides.length > 0 && <h2 className="font-display mt-1 text-[20px]" style={{ fontStretch: '75%' }}>Complementos y tortillas</h2>}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(124px,1fr))] gap-2">
            {sides.map((p) => {
              const n = qtyInCart(p.id)
              const out = available(p) < 1
              return (
                <button key={p.id} ref={(el) => { cardRefs.current[p.id] = el }} type="button" disabled={out} onClick={() => add(p)}
                  className={`relative flex h-[46px] items-center gap-1.5 rounded-[10px] border-[1.5px] px-2.5 text-left transition-colors ${n ? 'border-ink bg-picked' : 'border-line bg-card hover:border-ink'} disabled:opacity-50`}>
                  <span className="min-w-0 flex-1 text-[13px] font-bold leading-tight">{p.name}</span>
                  <span className="text-[13px] font-extrabold text-body">{out ? 'Agotado' : money(p.price)}</span>
                  {n > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] font-extrabold text-white">{n}</span>}
                </button>
              )
            })}
          </div>
        </main>

        <aside aria-label="Pedido actual" className="flex shrink-0 flex-col border-t border-line bg-card lg:min-h-0 lg:w-[340px] lg:border-l lg:border-t-0 xl:w-[380px]">
          <div className="flex items-center justify-between px-4 pb-2.5 pt-3.5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[.08em] text-muted">Orden #{state.nextFolio}</div>
              <div className="font-display text-[21px]">Pedido actual</div>
            </div>
            <button type="button" onClick={() => setCart([])} disabled={!cart.length} className="h-[34px] rounded-lg border border-line px-2.5 text-[12px] font-bold text-body disabled:opacity-40">
              Vaciar <span className="text-faint">Supr</span>
            </button>
          </div>

          <div ref={linesRef} className="flex min-h-[140px] flex-col gap-1.5 overflow-y-auto px-2.5 lg:min-h-0 lg:flex-1">
            {cart.length === 0 && (
              <div className="mx-1.5 my-6 rounded-[14px] border-[1.5px] border-dashed border-[#ddd2c0] px-4 py-6 text-center text-[13px] leading-relaxed text-muted">
                Elige un paquete o presiona su número (1 a 8)
              </div>
            )}
            {cart.map((l) => {
              const p = products.find((x) => x.id === l.productId)!
              return (
                <div key={l.lineId} data-line={l.lineId} className="flex items-center gap-2.5 rounded-xl bg-soft px-2.5 py-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[14px] font-extrabold leading-tight">{productTitle(p)}</span>
                    <span className="text-[11px] leading-snug text-muted">{lineDetail(l, products)}</span>
                    <span className="mt-0.5 flex items-center gap-2.5">
                      <span className="text-[14px] font-extrabold">{money(lineUnitPrice(l, products) * l.qty)}</span>
                      {p.kind === 'paquete' && (
                        <button type="button" onClick={() => setEditing(l.lineId)} className="text-[12px] font-bold text-kiro underline underline-offset-2 hover:text-kiro-dark">
                          {isCustomized(l) ? 'Editar cambios' : 'Personalizar'}
                        </button>
                      )}
                    </span>
                  </div>
                  <Stepper size="sm" value={l.qty} onInc={() => changeQty(l.lineId, 1)} onDec={() => changeQty(l.lineId, -1)} />
                </div>
              )
            })}
          </div>

          <div className="flex flex-col gap-2.5 border-t border-line px-4 pb-3.5 pt-3">
            <div role="radiogroup" aria-label="Método de pago" className="grid grid-cols-3 gap-1.5">
              {METHODS.map(([m, label]) => (
                <button key={m} type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)}
                  className={`h-10 rounded-[10px] border-[1.5px] text-[13px] font-bold ${method === m ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{label}</button>
              ))}
            </div>
            {method === 'efectivo' && (
              <div className="grid grid-cols-5 gap-1.5">
                {(['exact', 200, 500, 1000] as const).map((v) => {
                  const on = !custom && received === v
                  const low = v !== 'exact' && v < total
                  return (
                    <button key={v} type="button" onClick={() => { setReceived(v); setCustom('') }}
                      className={`h-9 rounded-lg border-[1.5px] text-[13px] font-bold ${on ? 'border-[#e0a000] bg-yolk-soft' : 'border-line hover:border-ink'} ${low ? 'text-faint line-through' : ''}`}>
                      {v === 'exact' ? 'Exacto' : money(v)}
                    </button>
                  )
                })}
                <input type="number" inputMode="numeric" min={0} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Otro" aria-label="Otro monto recibido"
                  className={`h-9 min-w-0 rounded-lg border-[1.5px] px-2 text-center text-[13px] font-bold outline-none placeholder:font-semibold placeholder:text-faint ${custom ? 'border-[#e0a000] bg-yolk-soft' : 'border-line focus:border-ink'}`} />
              </div>
            )}
            <div className="flex items-end justify-between">
              <div className="flex flex-col gap-0.5 text-[12px] text-body">
                <span>{items} {items === 1 ? 'producto' : 'productos'}</span>
                {method === 'efectivo' && total > 0 && (short
                  ? <span className="text-[14px] font-extrabold text-kiro">Faltan {money(total - recv)}</span>
                  : change > 0 && <span className="text-[14px] font-extrabold text-ok">Cambio {money(change)}</span>)}
              </div>
              <span className="font-display text-[38px] leading-none tabular-nums" style={{ fontStretch: '80%' }}>{money(shown)}</span>
            </div>
            <button type="button" onClick={charge} disabled={!canCharge}
              className="flex h-[54px] items-center justify-center gap-2.5 rounded-xl bg-kiro text-[18px] font-extrabold text-white transition-colors hover:bg-kiro-dark active:scale-[.99] disabled:bg-[#d9cfc0] disabled:text-white">
              {total > 0 ? `Cobrar ${money(total)}` : 'Cobrar'} <Kbd dark>Enter</Kbd>
            </button>
          </div>
        </aside>
      </div>

      {editingLine && (
        <CustomizeModal line={editingLine} products={products} onClose={() => setEditing(null)}
          onSave={(l) => { setCart((c) => c.map((x) => (x.lineId === l.lineId ? l : x))); setEditing(null) }} />
      )}
      {doneSale && <DoneModal sale={doneSale} onNew={resetSale} />}
    </div>
  )
}
