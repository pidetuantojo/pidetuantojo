import { describe, expect, it } from 'vitest';

import {
  canSeeExpected, cashDifference, compactDenominations, computeSessionTotals, differenceStatus,
  isCashPayment, isCashRegisterEnabled, sessionDuration, sumDenominations, unpaidOrders,
} from '@/features/cash-register/helpers/cash-register.helpers';
import { requiredPermissionForPath } from '@/lib/permissions/permissions';
import { PERMISSION_TEMPLATES } from '@/constants/permissions';
import type { CashMovement, Order, OrderPayment, OrderStatus } from '@/types';

const statuses = [
  { id: 's1', code: 'received' },
  { id: 's6', code: 'cancelled' },
] as OrderStatus[];

function order(over: Partial<Order> = {}): Order {
  return {
    id: 'o1', restaurantId: 'r', orderNumber: '0001', customerName: 'Kevin', customerPhone: '3001234567',
    paymentMethod: 'Efectivo', items: [], subtotal: 10000, total: 10000, statusId: 's1',
    createdAt: '2026-12-06T13:00:00.000Z', updatedAt: '2026-12-06T13:00:00.000Z', ...over,
  };
}

function pay(amount: number, over: Partial<OrderPayment> = {}): OrderPayment {
  return { id: `p${amount}${over.method ?? 'e'}`, amount, method: 'Efectivo', methodType: 'efectivo', paidAt: '2026-12-06T13:05:00.000Z', cashSessionId: 'cs1', ...over };
}

function movement(type: 'in' | 'out', amount: number): CashMovement {
  return { id: `m${type}${amount}`, type, amount, reason: 'x', at: '2026-12-06T14:00:00.000Z', by: { uid: 'u' } };
}

const session = { id: 'cs1', openingCash: 100000, movements: [movement('in', 20000), movement('out', 15000)] };

describe('caja: activación', () => {
  it('solo existe si el restaurante la activó', () => {
    expect(isCashRegisterEnabled(undefined)).toBe(false);
    expect(isCashRegisterEnabled({})).toBe(false);
    expect(isCashRegisterEnabled({ cashRegister: { isActive: false } })).toBe(false);
    expect(isCashRegisterEnabled({ cashRegister: { isActive: true } })).toBe(true);
  });

  it('cierre a ciegas: solo quien configura ve el esperado', () => {
    expect(canSeeExpected({ isActive: true, blindClose: true }, false)).toBe(false);
    expect(canSeeExpected({ isActive: true, blindClose: true }, true)).toBe(true);
    expect(canSeeExpected({ isActive: true }, false)).toBe(true);
  });
});

describe('caja: totales del turno', () => {
  it('esperado = base + ventas en efectivo + entradas − salidas', () => {
    const orders = [
      order({ id: 'a', payments: [pay(30000)] }),
      order({ id: 'b', payments: [pay(25000, { method: 'Nequi', methodType: 'nequi' })] }),
      // Cuenta dividida: efectivo y datáfono en el mismo pedido
      order({ id: 'c', payments: [pay(10000, { id: 'c1' }), pay(5000, { id: 'c2', method: 'Datáfono', methodType: 'datafono' })] }),
    ];
    const t = computeSessionTotals(session, orders);
    expect(t.cashSales).toBe(40000);
    expect(t.cashIn).toBe(20000);
    expect(t.cashOut).toBe(15000);
    expect(t.expectedCash).toBe(100000 + 40000 + 20000 - 15000);
    expect(t.salesTotal).toBe(70000);
    expect(t.paymentsCount).toBe(4);
    expect(t.ordersCount).toBe(3);
    expect(t.byMethod.map((m) => [m.method, m.amount, m.count])).toEqual([
      ['Efectivo', 40000, 2], ['Nequi', 25000, 1], ['Datáfono', 5000, 1],
    ]);
  });

  it('ignora cobros de otros turnos o sin turno (caja apagada)', () => {
    const orders = [order({ payments: [pay(30000, { cashSessionId: 'otro' }), pay(7000, { id: 'x', cashSessionId: undefined })] })];
    const t = computeSessionTotals({ id: 'cs1', openingCash: 50000, movements: [] }, orders);
    expect(t.salesTotal).toBe(0);
    expect(t.expectedCash).toBe(50000);
  });

  it('reconoce efectivo en pagos viejos sin tipo', () => {
    expect(isCashPayment({ method: 'Efectivo' })).toBe(true);
    expect(isCashPayment({ method: 'Nequi' })).toBe(false);
    expect(isCashPayment({ method: 'Efectivo', methodType: 'datafono' })).toBe(false);
  });
});

describe('caja: arqueo', () => {
  it('diferencia y estado', () => {
    expect(cashDifference(150000, 150000)).toBe(0);
    expect(differenceStatus(0)).toBe('balanced');
    expect(differenceStatus(cashDifference(152000, 150000))).toBe('over');
    expect(differenceStatus(cashDifference(149000, 150000))).toBe('short');
  });

  it('conteo por billetes', () => {
    expect(sumDenominations({ '50000': 2, '10000': 3, '500': 4 })).toBe(132000);
    expect(sumDenominations({ '20000': -1, '1000': 2.7 })).toBe(2000);
    expect(compactDenominations({ '50000': 0, '2000': 1 })).toEqual({ '2000': 1 });
    expect(compactDenominations({ '50000': 0 })).toBeUndefined();
  });

  it('pedidos sin cobrar: sin cancelados, eliminados ni pagados', () => {
    const orders = [
      order({ id: 'pend', orderNumber: '1', total: 20000, subtotal: 20000 }),
      order({ id: 'parcial', orderNumber: '2', total: 20000, subtotal: 20000, payments: [pay(5000)] }),
      order({ id: 'pagado', isPaid: true }),
      order({ id: 'cancelado', statusId: 's6' }),
      order({ id: 'borrado', isDeleted: true }),
    ];
    const result = unpaidOrders(orders, statuses);
    expect(result.map((u) => [u.order.id, u.pending])).toEqual([['pend', 20000], ['parcial', 15000]]);
  });

  it('duración del turno', () => {
    const from = '2026-12-06T13:00:00.000Z';
    expect(sessionDuration(from, '2026-12-06T13:45:00.000Z')).toBe('45 min');
    expect(sessionDuration(from, '2026-12-06T16:00:00.000Z')).toBe('3 h');
    expect(sessionDuration(from, '2026-12-06T16:20:00.000Z')).toBe('3 h 20 min');
  });
});

describe('caja: permisos', () => {
  it('la ruta exige ver la caja', () => {
    expect(requiredPermissionForPath('/dashboard/caja')).toBe('cash_register.view');
  });

  it('la plantilla de cajero puede abrir y cerrar caja', () => {
    const cashier = PERMISSION_TEMPLATES.find((t) => t.id === 'cashier');
    expect(cashier?.permissions).toEqual(expect.arrayContaining(['cash_register.view', 'cash_register.operate']));
  });
});
