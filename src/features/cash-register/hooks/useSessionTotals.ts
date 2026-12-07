import { useMemo } from 'react';

import type { CashSession, OrderStatus } from '@/types';

import { computeSessionTotals, unpaidOrders } from '../helpers/cash-register.helpers';
import { useSessionOrders } from './useSessionOrders';

/** Totales en vivo y pedidos sin cobrar del turno. */
export function useSessionTotals(restaurantId: string, session: CashSession | null, statuses: OrderStatus[]) {
  const { orders, isLoading } = useSessionOrders(restaurantId, session?.openedAt);

  const totals = useMemo(
    () => (session ? computeSessionTotals(session, orders) : null),
    [session, orders],
  );
  const unpaid = useMemo(() => unpaidOrders(orders, statuses), [orders, statuses]);

  return { totals, unpaid, isLoading };
}
