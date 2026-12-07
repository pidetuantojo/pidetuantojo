import { useRestaurant } from '@/features/restaurants/hooks/useRestaurants';

import { isCashRegisterEnabled } from '../helpers/cash-register.helpers';
import { useCashRegister } from './useCashRegister';

/**
 * Para cobrar: si el restaurante usa caja, el cobro se liga al turno abierto y sin turno no se cobra.
 * Con la caja apagada no cambia nada (blocked siempre false, sessionId undefined).
 */
export function useCashGate(restaurantId: string) {
  const { data: restaurant } = useRestaurant(restaurantId || undefined);
  const enabled = isCashRegisterEnabled(restaurant);
  const { session, isLoading } = useCashRegister(restaurantId, enabled);
  return {
    enabled,
    isLoading,
    sessionId: enabled ? session?.id : undefined,
    blocked: enabled && !isLoading && !session,
  };
}
