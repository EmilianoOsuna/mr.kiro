import { useEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../../lib/motion'
import { Icon, Modal } from '../ui/ui'

export const ADMIN_PIN = '1234'
const SESSION = 'mrkiro-admin'

export const isAdminUnlocked = () => {
  try {
    return sessionStorage.getItem(SESSION) === '1'
  } catch {
    return false
  }
}
export const unlockAdmin = () => {
  try {
    sessionStorage.setItem(SESSION, '1')
  } catch {
    /* sin almacenamiento de sesión */
  }
}
export const lockAdmin = () => {
  try {
    sessionStorage.removeItem(SESSION)
  } catch {
    /* sin almacenamiento de sesión */
  }
}

export function PinPad({ onOk }: { onOk: () => void }) {
  const [pin, setPin] = useState('')
  const [bad, setBad] = useState(false)
  const dots = useRef<HTMLDivElement>(null)

  const press = (d: string) => {
    if (pin.length >= 4) return
    setBad(false)
    const next = pin + d
    setPin(next)
    if (next.length < 4) return
    if (next === ADMIN_PIN) {
      unlockAdmin()
      setTimeout(onOk, 80)
    } else {
      setBad(true)
      if (!reducedMotion()) gsap.fromTo(dots.current, { x: -8 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,0.3)' })
      setTimeout(() => setPin(''), 300)
    }
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key)
      if (e.key === 'Backspace') setPin((p) => p.slice(0, -1))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  return (
    <div className="flex flex-col items-center gap-5">
      <div ref={dots} className="flex gap-3" aria-live="polite" aria-label={`${pin.length} de 4 dígitos`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`size-4 rounded-full border-2 ${bad ? 'border-kiro bg-kiro' : i < pin.length ? 'border-ink bg-ink' : 'border-[#cfc4b3]'}`} />
        ))}
      </div>
      <span className={`h-4 text-[13px] font-bold ${bad ? 'text-kiro' : 'text-muted'}`}>{bad ? 'PIN incorrecto' : 'PIN del demo: 1234'}</span>
      <div className="grid grid-cols-3 gap-2.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((d, i) =>
          d === '' ? <span key={i} /> : (
            <button key={i} type="button" aria-label={d === '⌫' ? 'Borrar' : d} onClick={() => (d === '⌫' ? setPin((p) => p.slice(0, -1)) : press(d))}
              className="grid h-16 w-20 place-items-center rounded-2xl border border-line bg-card text-[24px] font-extrabold hover:border-ink active:scale-95">
              {d === '⌫' ? <Icon name="back" /> : d}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

export function PinModal({ onClose, onOk }: { onClose: () => void; onOk: () => void }) {
  return (
    <Modal onClose={onClose} label="PIN de administrador">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <div className="flex items-center gap-2"><Icon name="lock" size={18} /><span className="font-display text-[22px]">Administración</span></div>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-10 place-items-center rounded-[10px] border border-line"><Icon name="x" size={18} /></button>
      </div>
      <div className="px-6 py-6"><PinPad onOk={onOk} /></div>
    </Modal>
  )
}
