/** Billetes y monedas de Colombia, de mayor a menor (conteo opcional al cerrar). */
export const COP_DENOMINATIONS = [
  { value: 100000, kind: 'bill' },
  { value: 50000, kind: 'bill' },
  { value: 20000, kind: 'bill' },
  { value: 10000, kind: 'bill' },
  { value: 5000, kind: 'bill' },
  { value: 2000, kind: 'bill' },
  { value: 1000, kind: 'coin' },
  { value: 500, kind: 'coin' },
  { value: 200, kind: 'coin' },
  { value: 100, kind: 'coin' },
  { value: 50, kind: 'coin' },
] as const;

/** Motivos rápidos para entradas y salidas (el operador también puede escribir el suyo). */
export const MOVEMENT_REASONS = {
  in: ['Sencillo / cambio', 'Aporte del dueño', 'Devolución de proveedor'],
  out: ['Pago a proveedor', 'Retiro a caja fuerte', 'Gastos del local', 'Propinas', 'Domiciliario'],
} as const;

/** Montos de base que se ofrecen como atajo al abrir la caja. */
export const OPENING_CASH_SHORTCUTS = [50000, 100000, 200000] as const;
