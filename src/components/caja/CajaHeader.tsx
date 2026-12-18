import type { ReactNode } from 'react'
import { go } from '../../lib/router'
import { currentShift, usePos } from '../../state/store'
import { Icon, Logo } from '../ui/ui'

export function CajaHeader({ children, onAdmin }: { children?: ReactNode; onAdmin: () => void }) {
  const { state } = usePos()
  const shift = currentShift(state)
  return (
    <header className="flex h-[60px] shrink-0 items-center gap-3 bg-ink px-3 text-paper sm:gap-3.5 sm:px-[18px]">
      <Logo />
      <span className="font-display hidden text-[19px] sm:inline">Mr. Kiro</span>
      {children ?? <span className="flex-1" />}
      {shift ? (
        <button type="button" onClick={() => go('/corte')} className="inline-flex h-9 items-center gap-2 rounded-full bg-[#22352a] px-3 text-[13px] font-bold text-[#9fe0ae] hover:bg-[#2a4234]">
          <span className="size-2 rounded-full bg-[#4aaa62]" />
          <span className="hidden md:inline">Caja abierta ·</span> Corte
        </button>
      ) : (
        <span className="inline-flex h-9 items-center gap-2 rounded-full bg-ink-2 px-3 text-[13px] font-bold text-sand">
          <span className="size-2 rounded-full bg-faint" />Caja cerrada
        </span>
      )}
      <span className="hidden h-9 items-center gap-2 rounded-full bg-ink-2 pl-1 pr-3 text-[13px] font-bold md:inline-flex">
        <span className="grid size-7 place-items-center rounded-full bg-yolk font-extrabold text-ink">{state.cashier[0]}</span>
        {state.cashier}
      </span>
      <button type="button" onClick={onAdmin} className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-ink-3 px-3 text-[13px] font-bold hover:bg-ink-2">
        <Icon name="sliders" size={16} />Admin
      </button>
    </header>
  )
}
