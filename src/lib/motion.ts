import gsap from 'gsap'

/** Animaciones ligeras pensadas para una PC modesta: solo transform y opacity, duraciones cortas. */
export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

gsap.defaults({ ease: 'power2.out', duration: 0.22, overwrite: 'auto' })

export function pop(el: Element | null, from = 0.94) {
  if (!el || reducedMotion()) return
  gsap.fromTo(el, { scale: from }, { scale: 1, duration: 0.18, clearProps: 'transform' })
}

export function enter(el: Element | Element[] | null, opts: { x?: number; y?: number; stagger?: number } = {}) {
  if (!el || reducedMotion()) return
  gsap.from(el, { opacity: 0, x: opts.x ?? 0, y: opts.y ?? 8, stagger: opts.stagger ?? 0, clearProps: 'opacity,transform' })
}

export function tweenNumber(from: number, to: number, onUpdate: (n: number) => void) {
  if (reducedMotion() || from === to) {
    onUpdate(to)
    return () => {}
  }
  const o = { v: from }
  const t = gsap.to(o, { v: to, duration: 0.25, onUpdate: () => onUpdate(o.v) })
  return () => t.kill()
}

export { gsap }
