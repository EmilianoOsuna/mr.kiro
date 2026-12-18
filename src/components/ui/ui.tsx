import { useEffect, useRef, type ReactNode, type SVGProps } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, reducedMotion } from '../../lib/motion'
import logo from '../../assets/logo.jpg'

type IconName = 'search' | 'sliders' | 'back' | 'x' | 'check' | 'plus' | 'minus' | 'home' | 'list' | 'box' | 'cash' | 'arrow' | 'trash' | 'lock' | 'edit' | 'chev' | 'reset'

const paths: Record<IconName, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  sliders: <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
  back: <path d="M19 12H5M11 18l-6-6 6-6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="M5 12.5 10 17l9-10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  home: <path d="M3 11 12 4l9 7v9H3z" />,
  list: <path d="M4 6h16M4 12h16M4 18h10" />,
  box: <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />,
  cash: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
  chev: <path d="M9 6l6 6-6 6" />,
  reset: <path d="M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0 0 12 3M19 9A7 7 0 0 0 7 6" />,
}

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {paths[name]}
    </svg>
  )
}

export function Logo({ size = 40 }: { size?: number }) {
  return <img src={logo} alt="Mr. Kiro" width={size} height={size} className="rounded-[10px] bg-white object-cover" style={{ width: size, height: size }} />
}

export function Kbd({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <kbd className={`rounded-[5px] px-1.5 py-0.5 text-[11px] font-bold ${dark ? 'bg-white/15 text-white' : 'border border-line text-faint'}`}>{children}</kbd>
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange() }}
      className={`flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors ${on ? 'justify-end bg-ok' : 'justify-start bg-[#cfc4b3]'}`}>
      <span className="size-[22px] rounded-full bg-white shadow-sm" />
    </button>
  )
}

export function Stepper({ value, onInc, onDec, size = 'md' }: { value: ReactNode; onInc: () => void; onDec: () => void; size?: 'sm' | 'md' }) {
  const b = size === 'sm' ? 'size-8' : 'size-10'
  return (
    <div className="flex items-center gap-0.5 rounded-[10px] border border-line bg-card p-0.5">
      <button type="button" onClick={onDec} aria-label="Quitar uno" className={`${b} grid place-items-center rounded-lg text-ink hover:bg-soft`}><Icon name="minus" size={16} /></button>
      <span className="grid min-w-11 place-items-center text-center text-[15px] font-extrabold tabular-nums">{value}</span>
      <button type="button" onClick={onInc} aria-label="Agregar uno" className={`${b} grid place-items-center rounded-lg bg-ink text-white`}><Icon name="plus" size={16} /></button>
    </div>
  )
}

/** Ventana modal con animación de entrada; Esc la cierra. */
export function Modal({ onClose, children, label, wide }: { onClose: () => void; children: ReactNode; label: string; wide?: boolean }) {
  const back = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.from(back.current, { opacity: 0, duration: 0.15 })
    gsap.from(panel.current, { opacity: 0, y: 12, duration: 0.2 })
  })
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose() } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div ref={back} className="fixed inset-0 z-50 grid place-items-end bg-ink/60 sm:place-items-center sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={label}
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[20px] bg-card sm:rounded-[20px] ${wide ? 'sm:max-w-[760px]' : 'sm:max-w-[420px]'}`}>
        {children}
      </div>
    </div>
  )
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="text-[12px] font-extrabold uppercase tracking-[.08em] text-muted">{children}</h2>
}

export function Pill({ on, onClick, children, disabled, tone = 'ink' }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'ink' | 'yolk' }) {
  const onCls = tone === 'yolk' ? 'border-[#e0a000] bg-yolk-soft text-ink' : 'border-ink bg-ink text-white'
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={`h-[42px] rounded-full border-[1.5px] px-4 text-[14px] font-bold transition-colors active:scale-[.97] ${on ? onCls : 'border-line bg-card text-ink hover:border-ink'} disabled:border-line disabled:text-faint disabled:hover:border-line`}>
      {children}
    </button>
  )
}
