import { useState } from 'react'
import { toast } from '../../lib/toast'
import { isToday, money, shiftSummary, stockLevel, timeText } from '../../state/pos'
import { currentShift, usePos } from '../../state/store'
import { Icon, Modal, SectionLabel } from '../ui/ui'
import { PageTitle } from './AdminShell'

export function Hoy() {
  const { state, dispatch } = usePos()
  const [confirmReset, setConfirmReset] = useState(false)
  const today = state.sales.filter((s) => isToday(s.at))
  const total = today.reduce((a, s) => a + s.total, 0)
  const by = (m: string) => today.filter((s) => s.method === m).reduce((a, s) => a + s.total, 0)
  const shift = currentShift(state)
  const sum = shift ? shiftSummary(shift, state.sales) : null
  const low = state.stock.filter((s) => stockLevel(s) !== 'ok').sort((a, b) => a.qty / a.min - b.qty / b.min)
  const top: Record<string, { name: string; qty: number }> = {}
  for (const s of today) for (const l of s.lines) top[l.productId] = { name: l.name, qty: (top[l.productId]?.qty ?? 0) + l.qty }
  const topList = Object.values(top).sort((a, b) => b.qty - a.qty).slice(0, 5)
  const dateText = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <PageTitle title="Hoy" sub={dateText.charAt(0).toUpperCase() + dateText.slice(1)} />
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="flex flex-col gap-3 rounded-[20px] bg-ink p-5 text-paper">
          <span className="text-[12px] font-extrabold uppercase tracking-[.08em] text-sand">Ventas de hoy</span>
          <span className="font-display text-[52px] leading-none" style={{ fontStretch: '80%' }}>{money(total)}</span>
          <span className="text-[13px] text-sand">{today.length} {today.length === 1 ? 'orden' : 'órdenes'}{today.length ? ` · ticket promedio ${money(total / today.length)}` : ''}</span>
          <div className="grid grid-cols-3 gap-1.5">
            {[['Efectivo', by('efectivo')], ['Tarjeta', by('tarjeta')], ['Transfer.', by('transferencia')]].map(([l, v]) => (
              <div key={l} className="flex flex-col gap-0.5 rounded-xl bg-ink-2 p-2.5"><span className="text-[11px] text-sand">{l}</span><span className="text-[16px] font-extrabold sm:text-[18px]">{money(v as number)}</span></div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <a href="#/admin/cortes" className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 hover:border-ink">
            <span className={`size-2.5 rounded-full ${shift ? 'bg-ok' : 'bg-faint'}`} />
            <div className="flex flex-1 flex-col">
              <span className="text-[15px] font-extrabold">{shift ? 'Caja abierta' : 'Caja cerrada'}</span>
              <span className="text-[12px] text-muted">{shift && sum ? `${shift.cashier} · desde ${timeText(shift.openedAt)} · lleva ${money(sum.total)}` : 'Se abre desde la caja al iniciar el turno'}</span>
            </div>
            <Icon name="chev" size={18} />
          </a>
          <section className="flex flex-col gap-2">
            <SectionLabel>Por acabarse</SectionLabel>
            {low.length === 0 && <p className="rounded-xl bg-ok-soft px-3.5 py-3 text-[14px] font-bold text-ok">Todo el inventario está bien</p>}
            {low.slice(0, 4).map((s) => (
              <a key={s.id} href="#/admin/inventario" className={`flex items-center gap-3 rounded-[14px] px-3.5 py-3 ${stockLevel(s) === 'bajo' ? 'bg-bad-soft' : 'bg-yolk-soft'}`}>
                <span className="flex-1 text-[15px] font-extrabold">{s.name}</span>
                <span className={`text-[14px] font-extrabold ${stockLevel(s) === 'bajo' ? 'text-kiro-dark' : 'text-warn'}`}>Quedan {s.qty} {s.unit}</span>
              </a>
            ))}
          </section>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="flex flex-col gap-2">
          <SectionLabel>Lo más vendido hoy</SectionLabel>
          <div className="flex flex-col rounded-2xl border border-line bg-card px-4 py-1 text-[14px]">
            {topList.length === 0 && <span className="py-3 text-muted">Aún no hay ventas hoy</span>}
            {topList.map((t, i) => (
              <div key={t.name} className={`flex justify-between gap-3 py-2.5 ${i < topList.length - 1 ? 'border-b border-line-2' : ''}`}><span>{t.name}</span><span className="font-extrabold">{t.qty}</span></div>
            ))}
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <SectionLabel>Últimas ventas</SectionLabel>
          <div className="flex flex-col rounded-2xl border border-line bg-card px-4 py-1 text-[14px]">
            {today.length === 0 && <span className="py-3 text-muted">Aún no hay ventas hoy</span>}
            {[...today].reverse().slice(0, 6).map((s, i, arr) => (
              <div key={s.id} className={`flex items-center justify-between gap-3 py-2.5 ${i < arr.length - 1 ? 'border-b border-line-2' : ''}`}>
                <span className="flex flex-col"><span className="font-bold">#{s.folio} · {timeText(s.at)}</span><span className="text-[12px] text-muted"><span className="capitalize">{s.method}</span> · {s.lines.reduce((a, l) => a + l.qty, 0)} productos</span></span>
                <span className="font-extrabold">{money(s.total)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex">
        <a href="#/admin/menu" className="grid h-12 place-items-center rounded-[14px] bg-yolk px-5 text-[14px] font-extrabold">Cambiar precios</a>
        <a href="#/admin/inventario" className="grid h-12 place-items-center rounded-[14px] border border-line bg-card px-5 text-[14px] font-extrabold">Registrar entrada</a>
        <button type="button" onClick={() => setConfirmReset(true)} className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] font-bold text-muted hover:text-ink sm:ml-auto">
          <Icon name="reset" size={16} />Restablecer datos del demo
        </button>
      </div>

      {confirmReset && (
        <Modal onClose={() => setConfirmReset(false)} label="Restablecer demo">
          <div className="flex flex-col gap-3 p-6">
            <span className="font-display text-[24px]">¿Restablecer el demo?</span>
            <p className="text-[14px] leading-relaxed text-body">Se borran las ventas, cortes y cambios al menú hechos en este navegador, y vuelven los datos de ejemplo.</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="h-12 rounded-xl border border-line font-bold">Cancelar</button>
              <button type="button" onClick={() => { dispatch({ type: 'reset' }); setConfirmReset(false); toast('Demo restablecido') }} className="h-12 rounded-xl bg-kiro font-extrabold text-white">Restablecer</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
