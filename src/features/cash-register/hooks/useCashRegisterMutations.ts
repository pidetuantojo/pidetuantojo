import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/query-keys';
import { useAuth } from '@/features/auth';
import type { CashActor } from '@/types';

import { cashRegisterService } from '../services/cash-register.service';
import type { CloseSessionInput, MovementInput, OpenSessionInput } from '../types/cash-register.types';

function useActor(): CashActor {
  const { user } = useAuth();
  return { uid: user?.uid ?? '', name: user?.displayName || user?.email || undefined };
}

export function useOpenCashSession(restaurantId: string) {
  const by = useActor();
  return useMutation({
    mutationFn: (input: OpenSessionInput) => cashRegisterService.open(restaurantId, by, input),
  });
}

export function useAddCashMovement(restaurantId: string, sessionId: string) {
  const by = useActor();
  return useMutation({
    mutationFn: (input: MovementInput) => cashRegisterService.addMovement(restaurantId, sessionId, by, input),
  });
}

export function useCloseCashSession(restaurantId: string) {
  const by = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CloseSessionInput) => cashRegisterService.close(restaurantId, by, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cashSessions(restaurantId) });
    },
  });
}
