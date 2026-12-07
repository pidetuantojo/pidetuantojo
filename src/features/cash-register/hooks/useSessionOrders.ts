import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';

import { db } from '@/lib/firebase/config';
import type { Order } from '@/types';

/**
 * Pedidos tocados desde que se abrió la caja (en vivo). Cada cobro actualiza `updatedAt`,
 * así que aquí están todos los pagos del turno y los pedidos que siguen sin cobrar.
 */
export function useSessionOrders(restaurantId: string, openedAt: string | undefined) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(!!openedAt);

  useEffect(() => {
    if (!restaurantId || !openedAt) {
      setOrders([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const q = query(
      collection(db, 'restaurants', restaurantId, 'orders'),
      where('updatedAt', '>=', openedAt),
      orderBy('updatedAt', 'desc'),
    );
    return onSnapshot(
      q,
      (snap) => {
        setOrders(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Order));
        setIsLoading(false);
      },
      () => setIsLoading(false),
    );
  }, [restaurantId, openedAt]);

  return { orders, isLoading };
}
