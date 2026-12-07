import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/query-keys';

import { cashRegisterService } from '../services/cash-register.service';

export function useCashSessionHistory(restaurantId: string, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.cashSessions(restaurantId),
    queryFn: () => cashRegisterService.listClosed(restaurantId),
    enabled: enabled && !!restaurantId,
    staleTime: 1000 * 60,
  });
}
