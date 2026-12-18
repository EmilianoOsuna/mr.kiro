import { useState } from 'react'
import { INCLUDE_OPTIONS, PROTEINS, uid } from '../../state/catalog'
import { go } from '../../lib/router'
import { toast } from '../../lib/toast'
import { money } from '../../state/pos'
import { usePos } from '../../state/store'
import type { Kind, Product } from '../../state/types'
import { Icon, Modal, Switch } from '../ui/ui'

const input = 'h-[52px] rounded-xl border-[1.5px] border-line bg-white px-3.5 text-[17px] font-semibold text-ink outline-none focus:border-ink'

export function EditProduct({ id }: { id: string }) {
  const { state, dispatch } = usePos()
  const isNew = id.startsWith('nuevo-')
  const existing = state.products.find((p) => p.id === id)
  const newKind = (id.replace('nuevo-', '') as Kind) || 'paquete'
  const nextNumber = Math.max(0, ...state.products.map((p) => p.number ?? 0)) + 1

  const [d, setD] = useState<Product>(() =>
    existing ??
    (newKind === 'paquete'
      ? { id: uid(), kind: 'paquete', name: '', price: 0, active: true, number: nextNumber, proteinKey: 'pollo-1', includes: [{ id: 'salsa', qty: 1 }, { id: 'arroz', qty: 1 }] }
      : { id: uid(), kind: newKind, name: '', price: 0, active: true, stockId: state.stock[0]?.id, stockQty: 1, swappable: false }),
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [tried, setTried] = useState(false)

  if (!isNew && !existing) {
    return <p className="text-muted">Ese producto ya no existe. <a className="font-bold underline" href="#/admin/menu">Volver al menú</a></p>
  }

  const pkg = d.kind === 'paquete'
  const dupNumber = pkg && state.products.some((p) => p.id !== d.id && p.kind === 'paquete' && p.number === d.number)
  const errors = { name: !d.name.trim(), price: !(d.price > 0), number: pkg && (!d.number || d.number < 1 || dupNumber) }
  const valid = !errors.name && !errors.price && !errors.number
  const hasInclude = (o: { id: string; qty: number }) => (d.includes ?? []).some((i) => i.id === o.id && i.qty === o.qty)
  const toggleInclude = (o: { id: string; qty: number }) =>
    setD((x) => {
      const cur = x.includes ?? []
      if (hasInclude(o)) return { ...x, includes: cur.filter((i) => !(i.id === o.id && i.qty === o.qty)) }
      return { ...x, includes: [...cur.filter((i) => i.id !== o.id), { id: o.id, qty: o.qty }] }
    })

  const save = () => {
    setTried(true)
    if (!valid) return
    dispatch({ type: 'upsertProduct', product: { ...d, name: d.name.trim() } })
    toast(isNew ? 'Producto agregado' : 'Cambios guardados')
    go('/admin/menu')
  }

  const kicker = pkg ? `Paquete ${d.number || ''}` : d.kind === 'complemento' ? 'Complemento' : 'Tortillas y extras'

  return (
    <>
      <div className="flex items-center gap-3">
        <a href="#/admin/menu" aria-label="Volver al menú" className="grid size-11 place-items-center rounded-xl border border-line bg-card"><Icon name="back" size={20} /></a>
        <div>
          <div className={`text-[11px] font-extrabold uppercase tracking-[.08em] ${pkg ? 'text-kiro' : 'text-muted'}`}>{kicker}</div>
          <h1 className="font-display text-[26px] leading-none lg:text-[32px]" style={{ fontStretch: '75%' }}>{isNew ? 'Nuevo producto' : 'Editar producto'}</h1>
        </div>
      </div>

      <div className="flex max-w-[720px] flex-col gap-5 rounded-[20px] lg:border lg:border-line lg:bg-card lg:p-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Nombre en caja
            <input className={input} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder={pkg ? 'Ej. 1 Pollo + papas' : 'Ej. Frijoles'} />
            {tried && errors.name && <span className="font-semibold text-kiro">Escribe un nombre</span>}
          </label>
          {pkg && (
            <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Número / tecla
              <input className={input} type="number" inputMode="numeric" min={1} value={d.number ?? ''} onChange={(e) => setD({ ...d, number: Number(e.target.value) || undefined })} />
              {errors.number && (tried || dupNumber) && <span className="font-semibold text-kiro">{dupNumber ? 'Ese número ya lo usa otro paquete' : 'Pon un número'}</span>}
            </label>
          )}
        </div>

        <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Precio
          <span className="flex h-16 items-center gap-1.5 rounded-[14px] border-[1.5px] border-ink bg-white px-4">
            <span className="text-[26px] font-extrabold text-muted">$</span>
            <input type="number" inputMode="numeric" min={0} value={d.price || ''} onChange={(e) => setD({ ...d, price: Number(e.target.value) || 0 })} placeholder="0" aria-label="Precio en pesos"
              className="min-w-0 flex-1 bg-transparent text-[32px] font-black outline-none" />
          </span>
          {existing && existing.price !== d.price && d.price > 0 && <span className="font-medium text-muted">Antes {money(existing.price)}</span>}
          {tried && errors.price && <span className="font-semibold text-kiro">El precio debe ser mayor a $0</span>}
        </label>

        {pkg ? (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-extrabold text-[#3b322c]">Proteína</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {PROTEINS.map((p) => (
                  <button key={p.key} type="button" aria-pressed={d.proteinKey === p.key} onClick={() => setD({ ...d, proteinKey: p.key })}
                    className={`h-12 rounded-xl border-[1.5px] text-[14px] font-bold ${d.proteinKey === p.key ? 'border-ink bg-ink text-white' : 'border-line bg-card hover:border-ink'}`}>{p.label}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-extrabold text-[#3b322c]">Incluye <span className="font-medium text-muted">· toca para quitar o agregar</span></span>
              <div className="flex flex-wrap gap-2">
                {INCLUDE_OPTIONS.map((o) => {
                  const on = hasInclude(o)
                  return (
                    <button key={o.label} type="button" aria-pressed={on} onClick={() => toggleInclude(o)}
                      className={`h-[42px] rounded-full border-[1.5px] px-[15px] text-[14px] font-bold ${on ? 'border-ink bg-ink text-white' : 'border-line bg-card text-body hover:border-ink'}`}>{o.label}</button>
                  )
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Sección
                <select className={input} value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Kind })}>
                  <option value="complemento">Complementos</option>
                  <option value="tortilla">Tortillas y extras</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Descuenta del inventario
                <select className={input} value={d.stockId ?? ''} onChange={(e) => setD({ ...d, stockId: e.target.value })}>
                  {state.stock.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.unit})</option>)}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Cantidad por venta
              <input className={`${input} sm:w-40`} type="number" inputMode="decimal" min={0} step={0.25} value={d.stockQty ?? 1} onChange={(e) => setD({ ...d, stockQty: Number(e.target.value) || 0 })} />
            </label>
            <div className="flex min-h-[60px] items-center justify-between gap-3 rounded-[14px] border border-line bg-card px-3.5 py-2.5">
              <span className="flex flex-col"><span className="text-[15px] font-extrabold">Se puede dar a cambio</span><span className="text-[12px] text-muted">El cajero lo ofrece sin costo al quitar algo de un paquete</span></span>
              <Switch on={!!d.swappable} label="Se puede dar a cambio" onChange={() => setD({ ...d, swappable: !d.swappable })} />
            </div>
          </>
        )}

        <div className="flex min-h-[60px] items-center justify-between gap-3 rounded-[14px] border border-line bg-card px-3.5 py-2.5">
          <span className="flex flex-col"><span className="text-[15px] font-extrabold">Disponible en caja</span><span className="text-[12px] text-muted">Apágalo si se acabó por hoy</span></span>
          <Switch on={d.active} label="Disponible en caja" onChange={() => setD({ ...d, active: !d.active })} />
        </div>

        {!isNew && (
          <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#f0c9c6] text-[14px] font-bold text-kiro-dark hover:bg-bad-soft sm:self-start sm:px-5">
            <Icon name="trash" size={16} />Eliminar producto
          </button>
        )}

        <div className="fixed inset-x-0 bottom-[66px] z-20 border-t border-line bg-paper px-4 py-3 lg:static lg:border-0 lg:bg-transparent lg:p-0">
          <div className="flex gap-2">
            <a href="#/admin/menu" className="hidden h-[52px] place-items-center rounded-[14px] border border-line px-6 text-[15px] font-bold lg:grid">Cancelar</a>
            <button type="button" onClick={save} className="h-14 flex-1 rounded-[14px] bg-ink text-[17px] font-extrabold text-white lg:h-[52px] lg:flex-none lg:px-8">
              {isNew ? 'Agregar al menú' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </div>
      <div className="h-20 lg:hidden" aria-hidden="true" />

      {confirmDelete && (
        <Modal onClose={() => setConfirmDelete(false)} label="Eliminar producto">
          <div className="flex flex-col gap-3 p-6">
            <span className="font-display text-[24px]">¿Eliminar “{existing?.name}”?</span>
            <p className="text-[14px] leading-relaxed text-body">Deja de aparecer en la caja. Las ventas pasadas no cambian. Si solo se acabó por hoy, mejor apágalo con el switch.</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="h-12 rounded-xl border border-line font-bold">Cancelar</button>
              <button type="button" onClick={() => { dispatch({ type: 'deleteProduct', id: d.id }); toast('Producto eliminado'); go('/admin/menu') }} className="h-12 rounded-xl bg-kiro font-extrabold text-white">Eliminar</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
