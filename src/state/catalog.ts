import type { PosState, Product, Protein, StockItem, Sale, Shift, Portion } from './types'

export const PROTEINS: Protein[] = [
  { key: 'pollo-1', label: '1 Pollo', stockId: 'pollo', qty: 1, family: 'pollo' },
  { key: 'pollo-1/2', label: '1/2 Pollo', stockId: 'pollo', qty: 0.5, family: 'pollo' },
  { key: 'pollo-1/4', label: '1/4 Pollo', stockId: 'pollo', qty: 0.25, family: 'pollo' },
  { key: 'carne-1', label: '1 Kg Carne', stockId: 'carne', qty: 1, family: 'carne' },
  { key: 'carne-1/2', label: '1/2 Kg Carne', stockId: 'carne', qty: 0.5, family: 'carne' },
]

export const proteinOf = (p: Product) => PROTEINS.find((x) => x.key === p.proteinKey)

/** Opciones que el dueño puede marcar como "incluido" en un paquete. */
export const INCLUDE_OPTIONS: (Portion & { label: string })[] = [
  { id: 'ensalada', qty: 1, label: 'Ensalada' },
  { id: 'salsa', qty: 1, label: 'Salsa' },
  { id: 'arroz', qty: 1, label: 'Arroz' },
  { id: 'papas', qty: 1, label: 'Papas' },
  { id: 'tor-paq', qty: 1, label: 'Tortillas' },
  { id: 'taco', qty: 4, label: '4 Tacos' },
  { id: 'taco', qty: 8, label: '8 Tacos' },
  { id: 'chorizo', qty: 1, label: 'Chorizo' },
  { id: 'chiles', qty: 1, label: 'Chiles' },
  { id: 'cebollas', qty: 1, label: 'Cebollas' },
  { id: 'frijoles', qty: 1, label: 'Frijoles' },
]

const P = (o: Partial<Product> & Pick<Product, 'id' | 'kind' | 'name' | 'price'>): Product => ({ active: true, ...o })
const inc = (...ids: (string | [string, number])[]): Portion[] => ids.map((x) => (Array.isArray(x) ? { id: x[0], qty: x[1] } : { id: x, qty: 1 }))

export function seedProducts(): Product[] {
  return [
    P({ id: 'paq-1', kind: 'paquete', number: 1, name: '1 Pollo', price: 205, proteinKey: 'pollo-1', includes: inc('ensalada', 'salsa', 'arroz') }),
    P({ id: 'paq-2', kind: 'paquete', number: 2, name: '1 Pollo + 8 tacos', price: 260, proteinKey: 'pollo-1', includes: inc(['taco', 8], 'papas', 'ensalada', 'salsa', 'arroz', 'tor-paq') }),
    P({ id: 'paq-3', kind: 'paquete', number: 3, name: '1 Kg Carne', price: 300, proteinKey: 'carne-1', includes: inc('salsa', 'arroz', 'tor-paq') }),
    P({ id: 'paq-4', kind: 'paquete', number: 4, name: '1 Kg Carne completo', price: 380, proteinKey: 'carne-1', includes: inc('chorizo', 'chiles', 'papas', 'cebollas', 'salsa', 'arroz', 'tor-paq') }),
    P({ id: 'paq-5', kind: 'paquete', number: 5, name: '1/2 Pollo', price: 105, proteinKey: 'pollo-1/2', includes: inc('ensalada', 'salsa', 'arroz') }),
    P({ id: 'paq-6', kind: 'paquete', number: 6, name: '1/2 Pollo + 4 tacos', price: 140, proteinKey: 'pollo-1/2', includes: inc(['taco', 4], 'papas', 'ensalada', 'salsa', 'arroz', 'tor-paq') }),
    P({ id: 'paq-7', kind: 'paquete', number: 7, name: '1/2 Kg Carne', price: 190, proteinKey: 'carne-1/2', includes: inc('chorizo', 'chiles', 'papas', 'salsa', 'tor-paq') }),
    P({ id: 'paq-8', kind: 'paquete', number: 8, name: '1/4 Pollo', price: 70, proteinKey: 'pollo-1/4', includes: inc('ensalada', 'salsa', 'arroz') }),

    P({ id: 'taco', kind: 'complemento', name: 'Taco', price: 6, stockId: 'tacos', stockQty: 1 }),
    P({ id: 'salsa', kind: 'complemento', name: 'Salsa', price: 10, stockId: 'salsa', stockQty: 1, swappable: true }),
    P({ id: 'ensalada', kind: 'complemento', name: 'Ensalada', price: 15, stockId: 'ensalada', stockQty: 1, swappable: true }),
    P({ id: 'arroz', kind: 'complemento', name: 'Arroz', price: 15, stockId: 'arroz', stockQty: 1, swappable: true }),
    P({ id: 'cebollas', kind: 'complemento', name: 'Cebollas', price: 15, stockId: 'cebollas', stockQty: 1, swappable: true }),
    P({ id: 'chiles', kind: 'complemento', name: 'Chiles', price: 20, stockId: 'chiles', stockQty: 1, swappable: true }),
    P({ id: 'papas', kind: 'complemento', name: 'Papas', price: 25, stockId: 'papas', stockQty: 1, swappable: true }),
    P({ id: 'frijoles', kind: 'complemento', name: 'Frijoles', price: 25, stockId: 'frijoles', stockQty: 1, swappable: true }),
    P({ id: 'chorizo', kind: 'complemento', name: 'Chorizo', price: 50, stockId: 'chorizo', stockQty: 1 }),
    P({ id: 'puercos', kind: 'complemento', name: 'Frijoles puercos', price: 50, stockId: 'puercos', stockQty: 1 }),
    P({ id: 'buche', kind: 'complemento', name: 'Buche / Molleja', price: 15, stockId: 'buche', stockQty: 1 }),

    P({ id: 'tor-paq', kind: 'tortilla', name: 'Tortillas paquete', price: 10, stockId: 'tor-paq', stockQty: 1, swappable: true }),
    P({ id: 'tor-medio', kind: 'tortilla', name: 'Tortillas 1/2 kg', price: 15, stockId: 'tor-kg', stockQty: 0.5 }),
    P({ id: 'tor-kilo', kind: 'tortilla', name: 'Tortillas 1 kg', price: 30, stockId: 'tor-kg', stockQty: 1 }),
    P({ id: 'bolsa', kind: 'tortilla', name: 'Bolsa extra', price: 2, stockId: 'bolsa', stockQty: 1 }),
  ]
}

export function seedStock(): StockItem[] {
  const S = (id: string, name: string, unit: string, qty: number, min: number): StockItem => ({ id, name, unit, qty, min })
  return [
    S('pollo', 'Pollos asados', 'pollos', 30, 5),
    S('carne', 'Carne para asar', 'kg', 18, 4),
    S('tacos', 'Tacos dorados', 'pzas', 140, 20),
    S('papas', 'Papas', 'órdenes', 45, 8),
    S('ensalada', 'Ensalada', 'órdenes', 50, 10),
    S('salsa', 'Salsa', 'órdenes', 80, 10),
    S('arroz', 'Arroz', 'órdenes', 55, 10),
    S('cebollas', 'Cebollas asadas', 'órdenes', 30, 6),
    S('chiles', 'Chiles asados', 'órdenes', 30, 6),
    S('frijoles', 'Frijoles', 'órdenes', 30, 6),
    S('chorizo', 'Chorizo', 'órdenes', 20, 5),
    S('puercos', 'Frijoles puercos', 'órdenes', 15, 4),
    S('buche', 'Buche / Molleja', 'órdenes', 15, 4),
    S('tor-paq', 'Tortillas paquete', 'paq', 60, 12),
    S('tor-kg', 'Tortillas a granel', 'kg', 20, 4),
    S('bolsa', 'Bolsas', 'pzas', 120, 20),
  ]
}

export const uid = () => Math.random().toString(36).slice(2, 10)

/** Estado inicial del demo: un turno de la mañana ya cerrado con ventas de ejemplo. */
export function seedState(): PosState {
  const products = seedProducts()
  const stock = seedStock()
  const now = new Date()
  const start = new Date(now)
  start.setHours(9, 0, 0, 0)
  if (start.getTime() > now.getTime() - 3 * 3600e3) start.setTime(now.getTime() - 5 * 3600e3)
  const end = start.getTime() + 4 * 3600e3

  const shift: Shift = { id: uid(), cashier: 'Ana', openedAt: start.getTime(), openingCash: 500, withdrawals: [{ id: uid(), amount: 300, reason: 'Gas', at: start.getTime() + 2 * 3600e3 }] }
  const picks: [string, number][][] = [
    [['paq-1', 1], ['tor-paq', 1]], [['paq-5', 2]], [['paq-2', 1], ['salsa', 1]], [['paq-1', 1]], [['paq-8', 1], ['papas', 1]],
    [['paq-4', 1]], [['paq-1', 2], ['tor-kilo', 1]], [['paq-3', 1]], [['paq-6', 1]], [['paq-5', 1], ['frijoles', 1]],
    [['paq-1', 1], ['puercos', 1]], [['paq-7', 1]], [['paq-2', 1]], [['paq-8', 2]], [['paq-1', 1], ['salsa', 2]],
    [['paq-5', 1]], [['paq-3', 1], ['tor-paq', 1]], [['paq-1', 1]],
  ]
  const methods = ['efectivo', 'efectivo', 'tarjeta', 'efectivo', 'transferencia', 'efectivo'] as const
  let folio = 101
  const sales: Sale[] = picks.map((pick, i) => {
    const lines = pick.map(([id, qty]) => {
      const p = products.find((x) => x.id === id)!
      return { productId: id, name: p.number ? `Paquete ${p.number} · ${p.name}` : p.name, detail: '', qty, unitPrice: p.price, total: p.price * qty }
    })
    const total = lines.reduce((a, l) => a + l.total, 0)
    const method = methods[i % methods.length]
    const received = method === 'efectivo' ? Math.ceil(total / 100) * 100 + (i % 3 === 0 ? 100 : 0) : total
    return { id: uid(), folio: folio++, at: start.getTime() + ((i + 1) / (picks.length + 1)) * (end - start.getTime()), shiftId: shift.id, lines, total, method, received, change: received - total }
  })
  const cashSales = sales.filter((s) => s.method === 'efectivo').reduce((a, s) => a + s.total, 0)
  shift.closedAt = end
  shift.expectedCash = shift.openingCash + cashSales - 300
  shift.countedCash = shift.expectedCash

  return { version: 1, products, stock, shifts: [shift], sales, currentShiftId: null, nextFolio: folio, cashier: 'Luis' }
}
