import { useRef, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { enter } from '../../lib/motion'
import { go } from '../../lib/router'
import { lockAdmin } from '../caja/PinModal'
import { Icon, Logo } from '../ui/ui'

export type Section = 'hoy' | 'menu' | 'inventario' | 'cortes'
const NAV: { id: Section; label: string; icon: 'home' | 'list' | 'box' | 'cash'; path: string }[] = [
  { id: 'hoy', label: 'Hoy', icon: 'home', path: '/admin' },
  { id: 'menu', label: 'Menú y precios', icon: 'list', path: '/admin/menu' },
  { id: 'inventario', label: 'Inventario', icon: 'box', path: '/admin/inventario' },
  { id: 'cortes', label: 'Cortes y ventas', icon: 'cash', path: '/admin/cortes' },
]

export function AdminShell({ section, children, pageKey }: { section: Section; children: ReactNode; pageKey: string }) {
  const main = useRef<HTMLElement>(null)
  useGSAP(() => enter(main.current, { y: 10 }), [pageKey])
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center gap-3 bg-ink px-4 text-paper lg:px-6">
        <Logo />
        <div className="flex flex-col leading-tight">
          <span className="font-display text-[19px]">Mr. Kiro</span>
          <span className="text-[12px] text-sand">Administración</span>
        </div>
        <span className="flex-1" />
        <button type="button" onClick={() => { lockAdmin(); go('/caja') }} className="hidden h-10 items-center gap-2 rounded-[10px] border border-ink-3 px-3 text-[13px] font-bold hover:bg-ink-2 sm:inline-flex">
          <Icon name="lock" size={16} />Salir
        </button>
        <button type="button" onClick={() => go('/caja')} className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-yolk px-3.5 text-[13px] font-extrabold text-ink">
          <Icon name="back" size={16} /><span>Caja</span>
        </button>
      </header>

      <div className="mx-auto flex w-full max-w-[1400px] flex-1 gap-6 px-4 pb-28 pt-5 lg:px-6 lg:pb-8">
        <nav aria-label="Secciones" className="sticky top-[80px] hidden w-[220px] shrink-0 flex-col gap-1 self-start lg:flex">
          {NAV.map((n) => (
            <a key={n.id} href={'#' + n.path} aria-current={section === n.id ? 'page' : undefined}
              className={`flex h-[46px] items-center gap-2.5 rounded-xl px-3.5 text-[15px] ${section === n.id ? 'bg-ink font-bold text-white' : 'font-semibold text-ink hover:bg-[#e9e2d5]'}`}>
              <Icon name={n.icon} size={18} />{n.label}
            </a>
          ))}
        </nav>
        <main ref={main} className="flex min-w-0 flex-1 flex-col gap-4">{children}</main>
      </div>

      <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map((n) => (
          <a key={n.id} href={'#' + n.path} aria-current={section === n.id ? 'page' : undefined}
            className={`flex h-[66px] flex-col items-center justify-center gap-1 text-[11px] ${section === n.id ? 'font-extrabold text-yolk' : 'font-bold text-sand'}`}>
            <Icon name={n.icon} size={22} strokeWidth={2} />{n.label.split(' ')[0]}
          </a>
        ))}
      </nav>
    </div>
  )
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[30px] leading-none lg:text-[38px]" style={{ fontStretch: '75%' }}>{title}</h1>
        {sub && <p className="mt-1.5 text-[14px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  )
}
