import type { CashMethodTotal, CashSession, CashSessionSummary, Order } from '@/types';

/** Cómo quedó el conteo contra lo esperado. */
export type CashDifferenceStatus = 'balanced' | 'over' | 'short';

/** Totales en vivo del turno abierto (los mismos que se guardan como foto al cerrar). */
export type SessionTotals = CashSessionSummary;

/** Pedido del turno que todavía no está pagado (se avisa antes de cerrar). */
export interface UnpaidOrder {
  order: Order;
  pending: number;
}

export interface OpenSessionInput {
  openingCash: number;
  openingNote?: string;
}

export interface MovementInput {
  type: 'in' | 'out';
  amount: number;
  reason: string;
}

export interface CloseSessionInput {
  session: CashSession;
  countedCash: number;
  summary: CashSessionSummary;
  closingNote?: string;
  denominations?: Record<string, number>;
}

export type { CashMethodTotal };
