import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { gsap, reducedMotion } from '../../lib/motion'
import { Icon } from './ui'

export interface SelectOption<V extends string = string> {
  value: V
  label: string
  /** Texto secundario a la derecha, por ejemplo "hay 22 pollos". */
  hint?: string
  tone?: 'bad' | 'warn' | 'ok'
}

const TONE = { bad: 'bg-kiro', warn: 'bg-yolk', ok: 'bg-ok' }
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/**
 * Menú desplegable propio: se abre con clic, flechas, Enter o Espacio; Esc lo cierra.
 * La lista se dibuja en un portal para que no la recorte un modal con overflow.
 */
export function Select<V extends string>({ value, options, onChange, label, searchable, placeholder = 'Elige una opción' }: {
  value: V
  options: SelectOption<V>[]
  onChange: (v: V) => void
  label: string
  searchable?: boolean
  placeholder?: string
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number; up: boolean } | null>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const typed = useRef({ text: '', at: 0 })

  const selected = options.find((o) => o.value === value)
  const shown = query ? options.filter((o) => norm(o.label).includes(norm(query))) : options

  const place = () => {
    const r = btn.current?.getBoundingClientRect()
    if (!r) return
    const below = window.innerHeight - r.bottom - 12
    const above = r.top - 12
    const up = below < 260 && above > below
    const maxH = Math.min(340, up ? above : below)
    setPos({ left: r.left, width: r.width, maxH, up, ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) })
  }

  const openList = () => {
    place()
    setQuery('')
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) btn.current?.focus()
  }
  const choose = (o: SelectOption<V> | undefined) => {
    if (!o) return
    onChange(o.value)
    close()
  }

  // Animación de entrada y foco inicial.
  useLayoutEffect(() => {
    if (!open || !panel.current) return
    if (!reducedMotion()) gsap.fromTo(panel.current, { opacity: 0, y: pos?.up ? 6 : -6 }, { opacity: 1, y: 0, duration: 0.16 })
    if (searchable) search.current?.focus()
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Mantener visible la opción activa.
  useEffect(() => {
    if (!open) return
    const f = requestAnimationFrame(() => {
      const ul = list.current
      const el = ul?.querySelector<HTMLElement>(`[data-i="${active}"]`)
      if (!ul || !el) return
      if (el.offsetTop < ul.scrollTop) ul.scrollTop = el.offsetTop - 6
      else if (el.offsetTop + el.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = el.offsetTop + el.offsetHeight - ul.clientHeight + 6
    })
    return () => cancelAnimationFrame(f)
  }, [active, open])

  // Cerrar al hacer clic fuera; reubicar si la página se mueve.
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) close(false)
    }
    const move = (e: Event) => {
      if (e.target instanceof Node && panel.current?.contains(e.target)) return
      place()
    }
    document.addEventListener('mousedown', down)
    window.addEventListener('resize', move)
    window.addEventListener('scroll', move, true)
    return () => {
      document.removeEventListener('mousedown', down)
      window.removeEventListener('resize', move)
      window.removeEventListener('scroll', move, true)
    }
  }, [open])

  const onKey = (e: ReactKeyboardEvent) => {
    const last = shown.length - 1
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openList()
      }
      return
    }
    // Que Esc y Enter no lleguen a la ventana modal ni a los atajos de la caja.
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(last, a + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(last) }
    else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) { e.preventDefault(); choose(shown[active]) }
    else if (e.key === 'Tab') close(false)
    else if (!searchable && e.key.length === 1) {
      // Escribir las primeras letras salta a esa opción.
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key, at: now }
      const i = shown.findIndex((o) => norm(o.label).startsWith(norm(typed.current.text)))
      if (i >= 0) setActive(i)
    }
  }

  const listId = `${id}-list`
  const optId = (i: number) => `${id}-opt-${i}`

  return (
    <>
      <button ref={btn} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-label={label}
        aria-activedescendant={open && !searchable && shown[active] ? optId(active) : undefined}
        onClick={() => (open ? close() : openList())} onKeyDown={onKey}
        className={`flex h-[52px] w-full items-center gap-3 rounded-xl border-[1.5px] bg-white px-3.5 text-left transition-colors ${open ? 'border-ink' : 'border-line hover:border-ink'}`}>
        {selected?.tone && <span className={`size-2.5 shrink-0 rounded-full ${TONE[selected.tone]}`} />}
        <span className={`min-w-0 flex-1 truncate text-[16px] font-semibold ${selected ? 'text-ink' : 'text-faint'}`}>{selected?.label ?? placeholder}</span>
        {selected?.hint && <span className="hidden shrink-0 text-[13px] font-semibold text-muted sm:inline">{selected.hint}</span>}
        <Icon name="chev" size={18} className={`shrink-0 text-muted transition-transform duration-150 ${open ? '-rotate-90' : 'rotate-90'}`} />
      </button>

      {open && pos && createPortal(
        <div ref={panel} className="fixed z-[70] flex flex-col overflow-hidden rounded-[14px] border border-line bg-card shadow-[0_18px_40px_-14px_rgba(28,23,20,.45)]"
          style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH }}>
          {searchable && (
            <label className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line-2 px-3.5 text-muted">
              <Icon name="search" size={17} />
              <input ref={search} value={query} onChange={(e) => { setQuery(e.target.value); setActive(0) }} onKeyDown={onKey}
                placeholder="Buscar" aria-label={`Buscar en ${label}`} aria-controls={listId}
                aria-activedescendant={shown[active] ? optId(active) : undefined}
                className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-faint" />
            </label>
          )}
          <ul ref={list} id={listId} role="listbox" aria-label={label} className="relative flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1.5">
            {shown.length === 0 && <li className="px-3 py-3 text-[14px] text-muted">Sin resultados</li>}
            {shown.map((o, i) => {
              const isSel = o.value === value
              return (
                <li key={o.value} id={optId(i)} data-i={i} role="option" aria-selected={isSel}
                  onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2 ${i === active ? 'bg-soft' : ''}`}>
                  {o.tone && <span className={`size-2.5 shrink-0 rounded-full ${TONE[o.tone]}`} />}
                  <span className={`min-w-0 flex-1 text-[15px] leading-tight ${isSel ? 'font-extrabold' : 'font-semibold'}`}>{o.label}</span>
                  {o.hint && <span className="shrink-0 text-[13px] font-semibold tabular-nums text-muted">{o.hint}</span>}
                  <span className="grid size-5 shrink-0 place-items-center text-ink">{isSel && <Icon name="check" size={17} strokeWidth={2.8} />}</span>
                </li>
              )
            })}
          </ul>
        </div>,
        document.body,
      )}
    </>
  )
}
