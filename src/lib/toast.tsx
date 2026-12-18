import { useEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from './motion'

export const toast = (text: string) => window.dispatchEvent(new CustomEvent('pos-toast', { detail: text }))

export function Toaster() {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const on = (e: Event) => {
      setMsg({ text: (e as CustomEvent<string>).detail, id: Date.now() })
      clearTimeout(t)
      t = setTimeout(() => setMsg(null), 2200)
    }
    window.addEventListener('pos-toast', on)
    return () => {
      window.removeEventListener('pos-toast', on)
      clearTimeout(t)
    }
  }, [])
  useEffect(() => {
    if (msg && ref.current && !reducedMotion()) gsap.from(ref.current, { y: 16, opacity: 0, duration: 0.2 })
  }, [msg])
  if (!msg) return null
  return (
    <div ref={ref} role="status" className="fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[14px] font-bold text-white shadow-lg lg:bottom-8">
      {msg.text}
    </div>
  )
}
