import { useState } from 'react'
import { AdminShell, type Section } from './components/admin/AdminShell'
import { Cortes } from './components/admin/Cortes'
import { EditProduct } from './components/admin/EditProduct'
import { Hoy } from './components/admin/Hoy'
import { Inventario } from './components/admin/Inventario'
import { Menu } from './components/admin/Menu'
import { isAdminUnlocked, PinModal, PinPad } from './components/caja/PinModal'
import { AbrirCaja, Corte } from './components/caja/Turno'
import { Venta } from './components/caja/Venta'
import { Icon, Logo } from './components/ui/ui'
import { go, useRoute } from './lib/router'
import { Toaster } from './lib/toast'
import { currentShift, usePos } from './state/store'

export default function App() {
  const route = useRoute()
  const { state } = usePos()
  const [pin, setPin] = useState(false)
  const [, force] = useState(0)

  const openAdmin = () => (isAdminUnlocked() ? go('/admin') : setPin(true))
  const [top, sub, id] = route

  let screen
  if (top === 'admin') {
    if (!isAdminUnlocked()) {
      screen = (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
          <div className="flex items-center gap-3"><Logo size={48} /><div><div className="font-display text-[24px]">Mr. Kiro</div><div className="text-[13px] text-muted">Administración</div></div></div>
          <PinPad onOk={() => force((n) => n + 1)} />
          <a href="#/caja" className="inline-flex items-center gap-2 text-[14px] font-bold text-muted"><Icon name="back" size={16} />Volver a la caja</a>
        </div>
      )
    } else {
      const section: Section = sub === 'menu' ? 'menu' : sub === 'inventario' ? 'inventario' : sub === 'cortes' ? 'cortes' : 'hoy'
      const page = sub === 'menu' && id ? <EditProduct key={id} id={id} /> : section === 'menu' ? <Menu /> : section === 'inventario' ? <Inventario /> : section === 'cortes' ? <Cortes /> : <Hoy />
      screen = <AdminShell section={section} pageKey={route.join('/')}>{page}</AdminShell>
    }
  } else if (top === 'corte') {
    screen = <Corte onAdmin={openAdmin} />
  } else {
    screen = currentShift(state) ? <Venta onAdmin={openAdmin} /> : <AbrirCaja onAdmin={openAdmin} />
  }

  return (
    <>
      {screen}
      {pin && <PinModal onClose={() => setPin(false)} onOk={() => { setPin(false); go('/admin') }} />}
      <Toaster />
    </>
  )
}
