import { useEffect, useState } from 'react'
import { lineUnitPrice, money, portionLabel } from '../../state/pos'
import type { CartLine, Product } from '../../state/types'
import { Icon, Kbd, Modal, Pill } from '../ui/ui'

export function CustomizeModal({ line, products, onClose, onSave }: { line: CartLine; products: Product[]; onClose: () => void; onSave: (l: CartLine) => void }) {
  const [draft, setDraft] = useState<CartLine>(line)
  const p = products.find((x) => x.id === line.productId)!
  const includes = p.includes ?? []
  const swapOptions = products.filter((x) => x.swappable && x.active && !includes.some((i) => i.id === x.id))
  const extraOptions = products.filter((x) => x.active && x.kind !== 'paquete' && x.id !== 'bolsa')

  const toggle = (key: 'removed' | 'swaps' | 'extras', id: string) =>
    setDraft((d) => {
      const has = d[key].includes(id)
      const next = { ...d, [key]: has ? d[key].filter((x) => x !== id) : [...d[key], id] }
      if (key === 'removed' && has) next.swaps = next.swaps.slice(0, next.removed.length)
      return next
    })

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault()
        onSave(draft)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [draft, onSave])

  const unit = lineUnitPrice(draft, products)
  const extrasTotal = unit - p.price

  return (
    <Modal onClose={onClose} label="Personalizar paquete" wide>
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 pb-3.5 pt-5">
        <div>
          <div className="text-[12px] font-extrabold uppercase tracking-[.08em] text-kiro">Paquete {p.number} · Personalizar</div>
          <div className="font-display text-[30px] leading-none">{p.name}</div>
          {line.qty > 1 && <div className="mt-1 text-[12px] text-muted">Los cambios aplican a las {line.qty} unidades de esta línea</div>}
        </div>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-10 place-items-center rounded-[10px] border border-line"><Icon name="x" size={18} /></button>
      </div>

      <div className="flex flex-col gap-[18px] overflow-y-auto px-6 py-[18px]">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-extrabold text-[#3b322c]">Incluye <span className="font-medium text-muted">· clic para quitar</span></span>
          <div className="flex flex-wrap gap-2">
            {includes.map((i) => {
              const off = draft.removed.includes(i.id)
              return (
                <button key={i.id + i.qty} type="button" aria-pressed={!off} onClick={() => toggle('removed', i.id)}
                  className={`h-[42px] rounded-full border-[1.5px] px-4 text-[14px] font-bold ${off ? 'border-line bg-transparent text-faint line-through' : 'border-ink bg-ink text-white'}`}>
                  {off ? 'Sin ' : ''}{portionLabel(i.id, i.qty, products)}
                </button>
              )
            })}
          </div>
        </div>

        {draft.removed.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-extrabold text-[#3b322c]">Cambiar por <span className="font-medium text-muted">· sin costo, {draft.swaps.length} de {draft.removed.length}</span></span>
            <div className="flex flex-wrap gap-2">
              {swapOptions.map((o) => {
                const on = draft.swaps.includes(o.id)
                return <Pill key={o.id} tone="yolk" on={on} disabled={!on && draft.swaps.length >= draft.removed.length} onClick={() => toggle('swaps', o.id)}>{o.name}</Pill>
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-extrabold text-[#3b322c]">Agregar extra</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {extraOptions.map((o) => {
              const on = draft.extras.includes(o.id)
              return (
                <button key={o.id} type="button" aria-pressed={on} onClick={() => toggle('extras', o.id)}
                  className={`flex h-[48px] flex-col items-start justify-center gap-0.5 rounded-[10px] border-[1.5px] px-2.5 text-left text-[13px] font-bold ${on ? 'border-ink bg-picked' : 'border-line hover:border-ink'}`}>
                  <span className="leading-tight">{o.name}</span><span className="font-extrabold text-body">+{money(o.price)}</span>
                </button>
              )
            })}
          </div>
        </div>

        <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Nota
          <input type="text" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} placeholder="Ej. pollo bien dorado, salsa aparte"
            className="h-11 rounded-[10px] border-[1.5px] border-line bg-white px-3 text-[14px] font-medium text-ink outline-none focus:border-ink" />
        </label>
      </div>

      <div className="flex items-center gap-3 border-t border-line bg-[#f8f4ec] px-6 pb-[18px] pt-3.5">
        <div className="flex flex-1 flex-col">
          <span className="text-[12px] text-body">{money(p.price)} paquete{extrasTotal ? ` + ${money(extrasTotal)} extras` : ''}</span>
          <span className="font-display text-[30px] leading-none" style={{ fontStretch: '80%' }}>{money(unit)}</span>
        </div>
        <button type="button" onClick={onClose} className="hidden h-12 items-center gap-2 rounded-xl border border-line px-[18px] text-[14px] font-bold sm:inline-flex">Cancelar <Kbd>Esc</Kbd></button>
        <button type="button" onClick={() => onSave(draft)} className="inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-[22px] text-[14px] font-extrabold text-white">Guardar <Kbd dark>Enter</Kbd></button>
      </div>
    </Modal>
  )
}
