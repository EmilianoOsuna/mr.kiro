export type Kind = 'paquete' | 'complemento' | 'tortilla'
export type Method = 'efectivo' | 'tarjeta' | 'transferencia'

export interface StockItem {
  id: string
  name: string
  unit: string
  qty: number
  min: number
}

/** Una porción que consume inventario (p. ej. 8 tacos = taco × 8). */
export interface Portion {
  id: string // id de un producto complemento
  qty: number
}

export interface Protein {
  key: string
  label: string
  stockId: string
  qty: number
  family: 'pollo' | 'carne'
}

export interface Product {
  id: string
  kind: Kind
  name: string
  price: number
  active: boolean
  /** Solo paquetes: número del letrero, también es su tecla rápida. */
  number?: number
  proteinKey?: string
  includes?: Portion[]
  /** Complementos y tortillas: qué descuenta del inventario. */
  stockId?: string
  stockQty?: number
  /** Se puede ofrecer como cambio sin costo dentro de un paquete. */
  swappable?: boolean
}

export interface CartLine {
  lineId: string
  productId: string
  qty: number
  removed: string[] // ids de complementos quitados del paquete
  swaps: string[] // ids de complementos dados a cambio
  extras: string[] // ids de complementos cobrados aparte
  note: string
}

export interface SaleLine {
  name: string
  detail: string
  qty: number
  unitPrice: number
  total: number
  productId: string
}

export interface Sale {
  id: string
  folio: number
  at: number
  shiftId: string
  lines: SaleLine[]
  total: number
  method: Method
  received: number
  change: number
}

export interface Withdrawal {
  id: string
  amount: number
  reason: string
  at: number
}

export interface Shift {
  id: string
  cashier: string
  openedAt: number
  openingCash: number
  withdrawals: Withdrawal[]
  closedAt?: number
  expectedCash?: number
  countedCash?: number
}

export interface PosState {
  version: number
  products: Product[]
  stock: StockItem[]
  shifts: Shift[]
  sales: Sale[]
  currentShiftId: string | null
  nextFolio: number
  cashier: string
}
