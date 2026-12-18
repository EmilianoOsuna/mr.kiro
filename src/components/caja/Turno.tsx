import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { enter } from '../../lib/motion'
import { go, Navigate } from '../../lib/router'
import { money, shiftSummary, timeText } from '../../state/pos'
import { currentShift, usePos } from '../../state/store'
import { Icon, SectionLabel, Stepper } from '../ui/ui'
import { CajaHeader } from './CajaHeader'

export function AbrirCaja({ onAdmin }: { onAdmin: () => void }) {
  const { state, dispatch } = usePos()
  const [fondo, setFondo] = useState('500')
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => enter(ref.current, { y: 12 }))
  const last = [...state.shifts].reverse().find((s) => s.closedAt)
  return (
    <div className="flex min-h-dvh flex-col">
      <CajaHeader onAdmin={onAdmin} />
      <div className="grid flex-1 place-items-center p-6">
        <div ref={ref} className="flex w-full max-w-[520px] flex-col gap-4 rounded-[20px] border border-line bg-card p-6">
          <div>
            <div className="text-[12px] font-extrabold uppercase tracking-[.08em] text-muted">Hola, {state.cashier}</div>
            <h1 className="font-display text-[34px]" style={{ fontStretch: '75%' }}>Abrir caja</h1>
            <p className="mt-1 text-[15px] leading-relaxed text-body">Cuenta el dinero con el que empiezas el turno. El fondo no se suma a las ventas.</p>
          </div>
          <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3b322c]">Fondo inicial
            <span className="flex h-16 items-center gap-1.5 rounded-[14px] border-[1.5px] border-ink bg-white px-4">
              <span className="text-[26px] font-extrabold text-muted">$</span>
              <input autoFocus type="number" inputMode="numeric" min={0} value={fondo} onChange={(e) => setFondo(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') dispatch({ type: 'openShift', openingCash: Number(fondo) || 0 }) }}
                className="min-w-0 flex-1 bg-transparent text-[34px] font-black outline-none" aria-label="Fondo inicial en pesos" />
            </span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[300, 500, 800, 1000].map((v) => (
              <button key={v} type="button" onClick={() => setFondo(String(v))}
                className={`h-11 rounded-[10px] border-[1.5px] text-[14px] font-bold ${Number(fondo) === v ? 'border-[#e0a000] bg-yolk-soft' : 'border-line hover:border-ink'}`}>{money(v)}</button>
            ))}
          </div>
          {last && <span className="text-[13px] text-muted">Último corte: {last.cashier}, {timeText(last.closedAt!)} · contado {money(last.countedCash ?? 0)}</span>}
          <button type="button" onClick={() => dispatch({ type: 'openShift', openingCash: Number(fondo) || 0 })}
            className="h-14 rounded-[14px] bg-ok text-[17px] font-extrabold text-white hover:brightness-110">Abrir caja y empezar a vender</button>
        </div>
      </div>
    </div>
  )
}

const DENOMS = [1000, 500, 200, 100, 50, 20]

export function Corte({ onAdmin }: { onAdmin: () => void }) {
  const { state, dispatch } = usePos()
  const shift = currentShift(state)
  const [count, setCount] = useState<Record<number, number>>({})
  const [coins, setCoins] = useState('')
  const [wAmount, setWAmount] = useState('')
  const [wReason, setWReason] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [closed, setClosed] = useState<{ expected: number; counted: number } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => enter(ref.current?.children ? Array.from(ref.current.children) : null, { y: 10, stagger: 0.05 }), [closed])

  if (closed) {
    const diff = closed.counted - closed.expected
    return (
      <div className="flex min-h-dvh flex-col">
        <CajaHeader onAdmin={onAdmin} />
        <div className="grid flex-1 place-items-center p-6">
          <div ref={ref} className="flex w-full max-w-[460px] flex-col items-center gap-3 rounded-[20px] border border-line bg-card p-7 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-ok-soft text-ok"><Icon name="check" size={28} /></span>
            <h1 className="font-display text-[30px]">Caja cerrada</h1>
            <p className="text-[15px] text-body">Esperado {money(closed.expected)} · contado {money(closed.counted)}</p>
            <p className={`text-[20px] font-black ${diff === 0 ? 'text-ok' : diff < 0 ? 'text-kiro' : 'text-warn'}`}>
              {diff === 0 ? 'Cuadró exacto' : diff < 0 ? `Faltaron ${money(-diff)}` : `Sobraron ${money(diff)}`}
            </p>
            <button type="button" onClick={() => go('/caja')} className="mt-2 h-12 w-full rounded-xl bg-ink text-[15px] font-extrabold text-white">Listo</button>
          </div>
        </div>
      </div>
    )
  }

  if (!shift) return <Navigate to="/caja" />

  const sum = shiftSummary(shift, state.sales)
  const counted = DENOMS.reduce((a, d) => a + d * (count[d] ?? 0), 0) + (Number(coins) || 0)
  const diff = counted - sum.expectedCash
  const set = (d: number, delta: number) => setCount((c) => ({ ...c, [d]: Math.max(0, (c[d] ?? 0) + delta) }))
  const addW = () => {
    const amount = Number(wAmount)
    if (amount > 0) {
      dispatch({ type: 'addWithdrawal', amount, reason: wReason.trim() || 'Salida' })
      setWAmount('')
      setWReason('')
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <CajaHeader onAdmin={onAdmin} />
      <div className="flex flex-col gap-4 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-[32px]" style={{ fontStretch: '75%' }}>Corte de caja</h1>
            <span className="text-[13px] text-muted">{shift.cashier} · abrió a las {timeText(shift.openedAt)} con {money(shift.openingCash)}</span>
          </div>
          <button type="button" onClick={() => go('/caja')} className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-yolk px-4 text-[14px] font-extrabold">
            <Icon name="back" size={16} />Volver a vender
          </button>
        </div>

        <div ref={ref} className="flex flex-wrap items-start gap-4">
          <section className="flex min-w-[300px] flex-1 basis-[380px] flex-col gap-3 rounded-[18px] border border-line bg-card p-5">
            <SectionLabel>Resumen del turno</SectionLabel>
            <div className="grid grid-cols-3 gap-2">
              {[['Efectivo', sum.efectivo], ['Tarjeta', sum.tarjeta], ['Transfer.', sum.transferencia]].map(([l, v]) => (
                <div key={l} className="flex flex-col gap-0.5 rounded-xl bg-soft p-3"><span className="text-[12px] text-body">{l}</span><span className="text-[22px] font-black">{money(v as number)}</span></div>
              ))}
            </div>
            <div className="flex flex-col text-[15px]">
              <Row label={`Ventas del turno · ${sum.count} ${sum.count === 1 ? 'orden' : 'órdenes'}`} value={money(sum.total)} />
              <Row label="Fondo inicial" value={money(shift.openingCash)} />
              {shift.withdrawals.map((w) => <Row key={w.id} label={`Salida · ${w.reason} · ${timeText(w.at)}`} value={`−${money(w.amount)}`} bad />)}
              <div className="flex justify-between pt-3"><span className="font-extrabold">Debe haber en efectivo</span><span className="text-[26px] font-black">{money(sum.expectedCash)}</span></div>
            </div>
            <div className="mt-1 flex flex-col gap-2 rounded-xl bg-soft p-3">
              <span className="text-[13px] font-extrabold">Registrar salida de efectivo</span>
              <div className="flex gap-2">
                <input type="number" inputMode="numeric" value={wAmount} onChange={(e) => setWAmount(e.target.value)} placeholder="$ Monto" aria-label="Monto de la salida"
                  className="h-10 w-28 rounded-lg border-[1.5px] border-line bg-white px-2.5 text-[14px] font-bold outline-none focus:border-ink" />
                <input type="text" value={wReason} onChange={(e) => setWReason(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addW()} placeholder="Motivo (gas, hielo…)" aria-label="Motivo"
                  className="h-10 min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-2.5 text-[14px] outline-none focus:border-ink" />
                <button type="button" onClick={addW} className="h-10 rounded-lg bg-ink px-3 text-[13px] font-bold text-white">Agregar</button>
              </div>
            </div>
          </section>

          <section className="flex min-w-[300px] flex-1 basis-[420px] flex-col gap-3 rounded-[18px] border border-line bg-card p-5">
            <SectionLabel>Cuenta el efectivo</SectionLabel>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DENOMS.map((d) => (
                <div key={d} className="flex items-center gap-2 rounded-xl bg-soft py-1.5 pl-3 pr-1.5">
                  <span className="flex-1 text-[15px] font-extrabold">{money(d)}</span>
                  <Stepper size="sm" value={count[d] ?? 0} onInc={() => set(d, 1)} onDec={() => set(d, -1)} />
                </div>
              ))}
              <label className="flex items-center gap-2 rounded-xl bg-soft py-1.5 pl-3 pr-1.5 sm:col-span-2">
                <span className="flex-1 text-[15px] font-extrabold">Monedas y morralla</span>
                <input type="number" inputMode="numeric" value={coins} onChange={(e) => setCoins(e.target.value)} placeholder="$0"
                  className="h-10 w-28 rounded-lg border-[1.5px] border-line bg-white px-2.5 text-right text-[15px] font-bold outline-none focus:border-ink" />
              </label>
            </div>
            <div className="flex items-baseline justify-between pt-1.5"><span className="font-extrabold">Contado</span><span className="text-[26px] font-black">{money(counted)}</span></div>
            {counted === 0 ? (
              <div className="rounded-xl bg-soft px-3.5 py-3 text-[14px] font-bold text-body">Cuenta billetes y monedas para comparar con lo esperado</div>
            ) : (
              <div className={`flex items-center justify-between rounded-xl px-3.5 py-3 font-extrabold ${diff === 0 ? 'bg-ok-soft text-ok' : diff < 0 ? 'bg-bad-soft text-kiro-dark' : 'bg-yolk-soft text-warn'}`}>
                <span>{diff === 0 ? 'Cuadra exacto' : diff < 0 ? 'Falta' : 'Sobra'}</span><span className="text-[20px] font-black">{money(Math.abs(diff))}</span>
              </div>
            )}
            {confirm ? (
              <div className="grid grid-cols-[1fr_2fr] gap-2">
                <button type="button" onClick={() => setConfirm(false)} className="h-[54px] rounded-[14px] border border-line font-bold">Volver</button>
                <button type="button" autoFocus onClick={() => { dispatch({ type: 'closeShift', countedCash: counted }); setClosed({ expected: sum.expectedCash, counted }) }}
                  className="h-[54px] rounded-[14px] bg-kiro text-[16px] font-extrabold text-white hover:bg-kiro-dark">Confirmar cierre con {money(counted)}</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirm(true)} className="h-[54px] rounded-[14px] bg-kiro text-[16px] font-extrabold text-white hover:bg-kiro-dark">Cerrar caja</button>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, bad }: { label: string; value: string; bad?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line-2 py-2.5">
      <span>{label}</span><span className={`font-extrabold ${bad ? 'text-kiro' : ''}`}>{value}</span>
    </div>
  )
}
