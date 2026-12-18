import { money, shiftSummary, timeText } from '../../state/pos'
import { usePos } from '../../state/store'
import { Icon } from '../ui/ui'
import { PageTitle } from './AdminShell'

const dateText = (t: number) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })

export function Cortes() {
  const { state } = usePos()
  const shifts = [...state.shifts].sort((a, b) => b.openedAt - a.openedAt)

  return (
    <>
      <PageTitle title="Cortes y ventas" sub="Cada turno con su efectivo esperado, lo contado y sus ventas." />
      {shifts.length === 0 && <p className="text-muted">Aún no hay turnos.</p>}
      <div className="flex flex-col gap-3">
        {shifts.map((sh) => {
          const sum = shiftSummary(sh, state.sales)
          const open = !sh.closedAt
          const diff = (sh.countedCash ?? 0) - (sh.expectedCash ?? 0)
          const sales = state.sales.filter((s) => s.shiftId === sh.id).sort((a, b) => b.at - a.at)
          return (
            <details key={sh.id} open={open} className="group rounded-2xl border border-line bg-card">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 p-4 [&::-webkit-details-marker]:hidden">
                <span className={`size-2.5 rounded-full ${open ? 'bg-ok' : 'bg-faint'}`} />
                <span className="flex min-w-[160px] flex-1 flex-col">
                  <span className="text-[15px] font-extrabold">{open ? 'Turno en curso' : 'Turno cerrado'} · {sh.cashier}</span>
                  <span className="text-[12px] text-muted">{dateText(sh.openedAt)} · {timeText(sh.openedAt)}{sh.closedAt ? ` a ${timeText(sh.closedAt)}` : ''} · {sum.count} ventas</span>
                </span>
                <span className="flex flex-col items-end"><span className="text-[11px] text-muted">Vendido</span><span className="text-[18px] font-black">{money(sum.total)}</span></span>
                {open ? (
                  <span className="flex flex-col items-end"><span className="text-[11px] text-muted">Efectivo esperado</span><span className="text-[18px] font-black">{money(sum.expectedCash)}</span></span>
                ) : (
                  <span className={`rounded-full px-2.5 py-1 text-[12px] font-extrabold ${diff === 0 ? 'bg-ok-soft text-ok' : diff < 0 ? 'bg-bad-soft text-kiro-dark' : 'bg-yolk-soft text-warn'}`}>
                    {diff === 0 ? 'Cuadró' : diff < 0 ? `Faltaron ${money(-diff)}` : `Sobraron ${money(diff)}`}
                  </span>
                )}
                <Icon name="chev" size={18} className="transition-transform group-open:rotate-90" />
              </summary>
              <div className="flex flex-col gap-3 border-t border-line-2 px-4 pb-4 pt-3">
                <div className="grid grid-cols-2 gap-2 text-[13px] sm:grid-cols-4">
                  {[['Fondo', sh.openingCash], ['Efectivo', sum.efectivo], ['Tarjeta', sum.tarjeta], ['Transfer.', sum.transferencia]].map(([l, v]) => (
                    <div key={l} className="rounded-xl bg-soft px-3 py-2"><div className="text-muted">{l}</div><div className="text-[16px] font-extrabold">{money(v as number)}</div></div>
                  ))}
                </div>
                {sh.withdrawals.length > 0 && <p className="text-[13px] text-body">Salidas: {sh.withdrawals.map((w) => `${w.reason} ${money(w.amount)}`).join(' · ')}</p>}
                {!open && <p className="text-[13px] text-body">Esperado {money(sh.expectedCash ?? 0)} · contado {money(sh.countedCash ?? 0)}</p>}
                <div className="flex flex-col">
                  {sales.length === 0 && <span className="text-[13px] text-muted">Sin ventas en este turno.</span>}
                  {sales.map((s, i) => (
                    <div key={s.id} className={`flex items-start justify-between gap-3 py-2.5 text-[14px] ${i < sales.length - 1 ? 'border-b border-line-2' : ''}`}>
                      <span className="flex min-w-0 flex-col">
                        <span className="font-bold">#{s.folio} · {timeText(s.at)} · <span className="capitalize">{s.method}</span></span>
                        <span className="text-[12px] text-muted">{s.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</span>
                      </span>
                      <span className="font-extrabold">{money(s.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          )
        })}
      </div>
    </>
  )
}
