import { useState } from 'react'
import { go } from '../../lib/router'
import { includesText, money } from '../../state/pos'
import { usePos } from '../../state/store'
import type { Kind } from '../../state/types'
import { Icon, Switch } from '../ui/ui'
import { PageTitle } from './AdminShell'

const TABS: [Kind, string][] = [['paquete', 'Paquetes'], ['complemento', 'Complementos'], ['tortilla', 'Tortillas y extras']]
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function Menu() {
  const { state, dispatch } = usePos()
  const [tab, setTab] = useState<Kind>(() => (sessionStorageGet('menu-tab') as Kind) || 'paquete')
  const [q, setQ] = useState('')
  const pick = (k: Kind) => {
    setTab(k)
    sessionStorageSet('menu-tab', k)
  }
  const list = state.products
    .filter((p) => p.kind === tab && (!q || norm(p.name).includes(norm(q))))
    .sort((a, b) => (a.number ?? 99) - (b.number ?? 99) || a.price - b.price)

  return (
    <>
      <PageTitle title="Menú y precios" sub="Los cambios se ven en la caja al instante."
        action={
          <button type="button" onClick={() => go(`/admin/menu/nuevo-${tab}`)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-kiro px-4 text-[15px] font-bold text-white hover:bg-kiro-dark">
            <Icon name="plus" size={18} />Nuevo
          </button>
        } />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div role="tablist" className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-[14px] bg-[#e9e2d5] p-1 sm:self-start">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => pick(k)}
              className={`h-10 shrink-0 rounded-[10px] px-4 text-[14px] ${tab === k ? 'bg-card font-bold shadow-sm' : 'font-semibold text-body'}`}>
              {label} · {state.products.filter((p) => p.kind === k).length}
            </button>
          ))}
        </div>
        <label className="flex h-11 items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 text-muted sm:ml-auto sm:w-64">
          <Icon name="search" size={18} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" aria-label="Buscar en el menú" className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none" />
        </label>
      </div>

      <div className="grid gap-2.5 md:grid-cols-2 2xl:grid-cols-3">
        {list.length === 0 && <p className="text-[14px] text-muted">Sin resultados.</p>}
        {list.map((p) => (
          <div key={p.id} className={`flex items-center gap-3 rounded-2xl border border-line bg-card p-3.5 transition-opacity ${p.active ? '' : 'opacity-60'}`}>
            <a href={`#/admin/menu/${p.id}`} className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={`text-[11px] font-extrabold uppercase tracking-[.06em] ${p.kind !== 'paquete' ? 'text-muted' : p.proteinKey?.startsWith('carne') ? 'text-carne' : 'text-kiro'}`}>
                {p.number ? `Paquete ${p.number}` : p.kind === 'complemento' ? 'Complemento' : 'Tortillas y extras'}{p.active ? '' : ' · pausado'}
              </span>
              <span className="text-[17px] font-extrabold">{p.name}</span>
              {p.kind === 'paquete' && <span className="text-[12px] leading-snug text-muted">{includesText(p, state.products)}</span>}
            </a>
            <div className="flex flex-col items-end gap-2">
              <span className="text-[20px] font-black" style={{ fontStretch: '85%' }}>{money(p.price)}</span>
              <Switch on={p.active} label={`Disponible: ${p.name}`} onChange={() => dispatch({ type: 'toggleProduct', id: p.id })} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function sessionStorageGet(k: string) {
  try {
    return sessionStorage.getItem(k)
  } catch {
    return null
  }
}
function sessionStorageSet(k: string, v: string) {
  try {
    sessionStorage.setItem(k, v)
  } catch {
    /* sin almacenamiento de sesión */
  }
}
