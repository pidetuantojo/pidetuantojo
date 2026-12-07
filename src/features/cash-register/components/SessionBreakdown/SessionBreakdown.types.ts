import type { SessionTotals } from '../../types/cash-register.types';

export interface SessionBreakdownProps {
  totals: SessionTotals;
  openingCash: number;
}
