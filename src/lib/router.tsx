import { useEffect, useState } from 'react'

/** Ruteo mínimo por hash: funciona al abrir el index.html sin servidor. */
export function useRoute() {
  const read = () => (window.location.hash.replace(/^#/, '') || '/caja').split('/').filter(Boolean)
  const [parts, setParts] = useState(read)
  useEffect(() => {
    const on = () => setParts(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return parts
}

export const go = (path: string) => {
  window.location.hash = path
}

export function Navigate({ to }: { to: string }) {
  useEffect(() => {
    go(to)
  }, [to])
  return null
}
