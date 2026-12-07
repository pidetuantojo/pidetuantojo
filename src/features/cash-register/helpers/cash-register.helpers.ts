// Lógica pura de la caja (sin Firebase): se usa en la pantalla de caja, el cierre y los tests.
import { isCancelledOrder } from '@/features/accounting/helpers/accounting.helpers';
import { remainingAmount } from '@/features/orders/helpers/payments.helpers';
import type {
  CashMethodTotal, CashMovement, CashRegisterConfig, CashSession, Order, OrderPayment, OrderStatus, Restaurant,
} from '@/types';

import type { CashDifferenceStatus, SessionTotals, UnpaidOrder } from '../types/cash-register.types';

/** La caja solo existe si el restaurante la activó. */
export function isCashRegisterEnabled(restaurant: Pick<Restaurant, 'cashRegister'> | null | undefined): boolean {
  return restaurant?.cashRegister?.isActive === true;
}

/** ¿Quien cierra puede ver el efectivo esperado? (cierre a ciegas: solo quien configura la caja) */
export function canSeeExpected(config: CashRegisterConfig | undefined, canManage: boolean): boolean {
  return canManage || !config?.blindClose;
}

/** Un pago en efectivo entra a la caja. Pagos viejos sin `methodType` se reconocen por la etiqueta. */
export function isCashPayment(payment: Pick<OrderPayment, 'methodType' | 'method'>): boolean {
  if (payment.methodType) return payment.methodType === 'efectivo';
  return payment.method.trim().toLowerCase() === 'efectivo';
}

/** Cobros registrados con este turno abierto (los anulados ya no están en el pedido). */
export function sessionPayments(orders: Order[], sessionId: string): { order: Order; payment: OrderPayment }[] {
  return orders.flatMap((order) =>
    (order.payments ?? [])
      .filter((p) => p.cashSessionId === sessionId)
      .map((payment) => ({ order, payment }))
  );
}

export function movementsTotal(movements: CashMovement[] | undefined, type: CashMovement['type']): number {
  return (movements ?? []).filter((m) => m.type === type).reduce((s, m) => s + m.amount, 0);
}

/**
 * Totales del turno: ventas por método y efectivo esperado.
 * esperado = base + ventas en efectivo + entradas − salidas
 */
export function computeSessionTotals(
  session: Pick<CashSession, 'id' | 'openingCash' | 'movements'>,
  orders: Order[],
): SessionTotals {
  const entries = sessionPayments(orders, session.id);
  const byMethodMap = new Map<string, CashMethodTotal>();
  for (const { payment } of entries) {
    const prev = byMethodMap.get(payment.method) ?? {
      method: payment.method,
      ...(payment.methodType ? { methodType: payment.methodType } : {}),
      amount: 0,
      count: 0,
    };
    prev.amount += payment.amount;
    prev.count += 1;
    byMethodMap.set(payment.method, prev);
  }

  const cashSales = entries.filter(({ payment }) => isCashPayment(payment)).reduce((s, { payment }) => s + payment.amount, 0);
  const cashIn = movementsTotal(session.movements, 'in');
  const cashOut = movementsTotal(session.movements, 'out');

  return {
    byMethod: Array.from(byMethodMap.values()).sort((a, b) => b.amount - a.amount),
    salesTotal: entries.reduce((s, { payment }) => s + payment.amount, 0),
    paymentsCount: entries.length,
    ordersCount: new Set(entries.map(({ order }) => order.id)).size,
    cashSales,
    cashIn,
    cashOut,
    expectedCash: session.openingCash + cashSales + cashIn - cashOut,
  };
}

/** Diferencia del conteo: positiva = sobra, negativa = falta. */
export function cashDifference(counted: number, expected: number): number {
  return counted - expected;
}

export function differenceStatus(difference: number): CashDifferenceStatus {
  if (difference === 0) return 'balanced';
  return difference > 0 ? 'over' : 'short';
}

export const DIFFERENCE_LABEL: Record<CashDifferenceStatus, string> = {
  balanced: 'Cuadrada',
  over: 'Sobrante',
  short: 'Faltante',
};

/** Total del conteo por billetes y monedas. */
export function sumDenominations(counts: Record<string, number>): number {
  return Object.entries(counts).reduce((s, [value, qty]) => s + Number(value) * Math.max(0, Math.floor(qty || 0)), 0);
}

/** Solo las denominaciones con cantidad (para guardar el conteo sin ceros). */
export function compactDenominations(counts: Record<string, number>): Record<string, number> | undefined {
  const entries = Object.entries(counts).filter(([, qty]) => qty > 0);
  return entries.length ? Object.fromEntries(entries) : undefined;
}

/** Pedidos activos sin cobrar completo (cancelados y eliminados no cuentan). */
export function unpaidOrders(orders: Order[], statuses: OrderStatus[]): UnpaidOrder[] {
  return orders
    .filter((o) => !o.isDeleted && !o.isPaid && !isCancelledOrder(o, statuses))
    .map((order) => ({ order, pending: remainingAmount(order) }))
    .filter(({ pending }) => pending > 0)
    .sort((a, b) => a.order.createdAt.localeCompare(b.order.createdAt));
}

/** "3 h 20 min" desde que se abrió la caja. */
export function sessionDuration(fromIso: string, toIso: string | number = Date.now()): string {
  const to = typeof toIso === 'number' ? toIso : new Date(toIso).getTime();
  const minutes = Math.max(0, Math.floor((to - new Date(fromIso).getTime()) / 60000));
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return `${minutes} min`;
  return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
}

export function createCashId(prefix: 'mov' | 'cs'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
