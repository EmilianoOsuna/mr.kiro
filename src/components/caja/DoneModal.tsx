import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, reducedMotion } from '../../lib/motion'
import { money } from '../../state/pos'
import type { Sale } from '../../state/types'
import { Icon, Kbd, Modal } from '../ui/ui'

const METHOD: Record<Sale['method'], string> = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' }

export function DoneModal({ sale, onNew }: { sale: Sale; onNew: () => void }) {
  const check = useRef<HTMLSpanElement>(null)
  useGSAP(() => {
    if (!reducedMotion()) gsap.from(check.current, { scale: 0.4, opacity: 0, duration: 0.35, ease: 'back.out(2)', delay: 0.05 })
  })
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        onNew()
      }
    }
    // Un pequeño retraso evita que el mismo Enter que cobró cierre la ventana.
    const t = setTimeout(() => window.addEventListener('keydown', k), 150)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', k)
    }
  }, [onNew])

  return (
    <Modal onClose={onNew} label="Venta registrada">
      <div className="flex flex-col items-center gap-2.5 p-7 text-center">
        <span ref={check} className="grid size-14 place-items-center rounded-full bg-ok-soft text-ok"><Icon name="check" size={28} strokeWidth={2.8} /></span>
        <span className="font-display text-[26px]">Venta registrada</span>
        <span className="text-[14px] text-body">Orden #{sale.folio} · {money(sale.total)} · {METHOD[sale.method]}</span>
        {sale.change > 0 ? (
          <>
            <span className="mt-1 text-[13px] text-body">Recibido {money(sale.received)} · entrega de cambio</span>
            <span className="font-display text-[52px] leading-none text-ok" style={{ fontStretch: '80%' }}>{money(sale.change)}</span>
          </>
        ) : (
          <span className="mt-1 text-[14px] font-bold text-ok">{sale.method === 'efectivo' ? 'Pago exacto, sin cambio' : 'Pago registrado'}</span>
        )}
        <button type="button" autoFocus onClick={onNew} className="mt-3 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-extrabold text-white">
          Nueva venta <Kbd dark>Enter</Kbd>
        </button>
      </div>
    </Modal>
  )
}
