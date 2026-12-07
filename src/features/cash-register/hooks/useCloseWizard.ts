import { useMemo, useState } from 'react';

import { toInt } from '@/features/orders/components/OrderDrawer/ui';

import { cashDifference, compactDenominations, differenceStatus, sumDenominations } from '../helpers/cash-register.helpers';

export type CloseStep = 'review' | 'count' | 'result' | 'done';
export type CountMode = 'total' | 'bills';

interface UseCloseWizardParams {
  hasUnpaid: boolean;
  expectedCash: number;
}

/** Estado del asistente de cierre: revisar pendientes → contar → confirmar. */
export function useCloseWizard({ hasUnpaid, expectedCash }: UseCloseWizardParams) {
  const [step, setStep] = useState<CloseStep>(hasUnpaid ? 'review' : 'count');
  const [mode, setMode] = useState<CountMode>('total');
  const [total, setTotal] = useState('');
  const [bills, setBills] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');

  const counted = mode === 'bills' ? sumDenominations(bills) : toInt(total);
  const difference = cashDifference(counted, expectedCash);
  const status = differenceStatus(difference);
  const hasCount = mode === 'bills' ? Object.values(bills).some((q) => q > 0) : total !== '';

  const denominations = useMemo(() => (mode === 'bills' ? compactDenominations(bills) : undefined), [mode, bills]);

  function setBill(value: number, qty: number) {
    setBills((prev) => ({ ...prev, [String(value)]: Math.max(0, Math.floor(qty)) }));
  }

  return {
    step, setStep, mode, setMode, total, setTotal, bills, setBill, note, setNote,
    counted, difference, status, hasCount, denominations,
  };
}
