import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';

import type { CashRegisterState, CashSession } from '@/types';

import { cashSessionsRef, cashStateRef } from '../services/cash-register.service';

interface UseCashRegisterResult {
  // Turno abierto (null = caja cerrada)
  session: CashSession | null;
  isLoading: boolean;
  error: Error | null;
}

/** Turno de caja abierto, en vivo: si otra tablet abre o cierra, se ve al instante. */
export function useCashRegister(restaurantId: string, enabled = true): UseCashRegisterResult {
  const [openSessionId, setOpenSessionId] = useState<string | null>(null);
  const [session, setSession] = useState<CashSession | null>(null);
  const [stateLoaded, setStateLoaded] = useState(false);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const active = enabled && !!restaurantId;

  useEffect(() => {
    if (!active) return;
    setStateLoaded(false);
    return onSnapshot(
      cashStateRef(restaurantId),
      (snap) => {
        setOpenSessionId((snap.data() as CashRegisterState | undefined)?.openSessionId ?? null);
        setStateLoaded(true);
      },
      (err) => {
        setError(err);
        setStateLoaded(true);
      },
    );
  }, [restaurantId, active]);

  useEffect(() => {
    if (!active || !openSessionId) {
      setSession(null);
      setSessionLoaded(true);
      return;
    }
    setSessionLoaded(false);
    return onSnapshot(
      doc(cashSessionsRef(restaurantId), openSessionId),
      (snap) => {
        const data = snap.exists() ? ({ ...snap.data(), id: snap.id } as CashSession) : null;
        setSession(data?.status === 'open' ? data : null);
        setSessionLoaded(true);
      },
      (err) => {
        setError(err);
        setSessionLoaded(true);
      },
    );
  }, [restaurantId, openSessionId, active]);

  return { session, isLoading: active && (!stateLoaded || !sessionLoaded), error };
}
