import { useState } from 'react'
import { toast } from '../../lib/toast'
import { stockLevel } from '../../state/pos'
import { usePos } from '../../state/store'
import type { StockItem } from '../../state/types'
import { Icon, Modal, Stepper } from '../ui/ui'
import { PageTitle } from './AdminShell'

const LEVEL = {
  bajo: ['Por acabarse', 'bg-bad-soft text-kiro-dark'],
  medio: ['Bajo', 'bg-yolk-soft text-warn'],
  ok: ['Suficiente', 'bg-ok-soft text-ok'],
} as const

export function Inventario() {
  const { state, dispatch } = usePos()
  const [entry, setEntry] = useState(false)
  const [edit, setEdit] = useState<StockItem | null>(null)
  const lowCount = state.stock.filter((s) => stockLevel(s) === 'bajo').length
  // El orden (lo más urgente primero) se fija al entrar, para que nada brinque mientras se edita.
  const [order] = useState(() => [...state.stock].sort((a, b) => a.qty / a.min - b.qty / b.min).map((s) => s.id))
  const rank = (id: string) => { const i = order.indexOf(id); return i < 0 ? order.length : i }
  const sorted = [...state.stock].sort((a, b) => rank(a.id) - rank(b.id))

  return (
    <>
      <PageTitle title="Inventario" sub={`Se descuenta solo con cada venta${lowCount ? ` · ${lowCount} por acabarse` : ''}`}
        action={<button type="button" onClick={() => setEntry(true)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-ok px-4 text-[15px] font-bold text-white hover:brightness-110"><Icon name="plus" size={18} />Entrada</button>} />

      <div className="grid gap-2 md:grid-cols-2 2xl:grid-cols-3">
        {sorted.map((s) => {
          const [label, cls] = LEVEL[stockLevel(s)]
          return (
            <div key={s.id} className="flex items-center gap-2.5 rounded-[14px] border border-line bg-card py-2.5 pl-3.5 pr-2.5">
              <button type="button" onClick={() => setEdit(s)} className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left">
                <span className="text-[15px] font-extrabold">{s.name}</span>
                <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-extrabold ${cls}`}>{label} · mín. {s.min}</span>
              </button>
              <Stepper value={<span className="flex flex-col leading-none"><span className="text-[18px] font-black">{s.qty}</span><span className="text-[10px] font-semibold text-muted">{s.unit}</span></span>}
                onInc={() => dispatch({ type: 'adjustStock', id: s.id, delta: 1 })} onDec={() => dispatch({ type: 'adjustStock', id: s.id, delta: -1 })} />
            </div>
          )
        })}
      </div>
      <p className="text-[13px] text-muted">Toca el nombre para escribir la cantidad exacta o cambiar el mínimo.</p>

      {entry && <EntryModal onClose={() => setEntry(false)} />}
      {edit && <EditStock item={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

function EntryModal({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = usePos()
  const [id, setId] = useState(state.stock[0].id)
  const [qty, setQty] = useState('')
  const item = state.stock.find((s) => s.id === id)!
  const save = () => {
    const n = Number(qty)
    if (n > 0) {
      dispatch({ type: 'adjustStock', id, delta: n })
      toast(`+${n} ${item.unit} de ${item.name}`)
      onClose()
    }
  }
  return (
    <Modal onClose={onClose} label="Registrar entrada">
      <div className="flex flex-col gap-4 p-6">
        <span className="font-display text-[24px]">Registrar entrada</span>
        <label className="flex flex-col gap-1.5 text-[13px] font-extrabold">Producto
          <select value={id} onChange={(e) => setId(e.target.value)} className="h-12 rounded-xl border-[1.5px] border-line bg-white px-3 text-[16px] font-semibold outline-none focus:border-ink">
            {state.stock.map((s) => <option key={s.id} value={s.id}>{s.name} · hay {s.qty} {s.unit}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-extrabold">Cantidad que llegó ({item.unit})
          <input autoFocus type="number" inputMode="decimal" min={0} value={qty} onChange={(e) => setQty(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()}
            className="h-14 rounded-xl border-[1.5px] border-ink bg-white px-3.5 text-[24px] font-black outline-none" />
        </label>
        <button type="button" onClick={save} disabled={!(Number(qty) > 0)} className="h-12 rounded-xl bg-ok font-extrabold text-white disabled:opacity-40">Sumar al inventario</button>
      </div>
    </Modal>
  )
}

function EditStock({ item, onClose }: { item: StockItem; onClose: () => void }) {
  const { dispatch } = usePos()
  const [qty, setQty] = useState(String(item.qty))
  const [min, setMin] = useState(String(item.min))
  const save = () => {
    dispatch({ type: 'setStock', id: item.id, qty: Math.max(0, Number(qty) || 0), min: Math.max(0, Number(min) || 0) })
    toast('Inventario actualizado')
    onClose()
  }
  return (
    <Modal onClose={onClose} label={`Editar ${item.name}`}>
      <div className="flex flex-col gap-4 p-6">
        <span className="font-display text-[24px]">{item.name}</span>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-[13px] font-extrabold">Hay ({item.unit})
            <input autoFocus type="number" inputMode="decimal" min={0} value={qty} onChange={(e) => setQty(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()}
              className="h-14 rounded-xl border-[1.5px] border-ink bg-white px-3.5 text-[24px] font-black outline-none" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-extrabold">Avisar al llegar a
            <input type="number" inputMode="decimal" min={0} value={min} onChange={(e) => setMin(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()}
              className="h-14 rounded-xl border-[1.5px] border-line bg-white px-3.5 text-[24px] font-black outline-none focus:border-ink" />
          </label>
        </div>
        <button type="button" onClick={save} className="h-12 rounded-xl bg-ink font-extrabold text-white">Guardar</button>
      </div>
    </Modal>
  )
}
