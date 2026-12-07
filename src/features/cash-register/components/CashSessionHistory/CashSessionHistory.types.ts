import type { CashSession } from '@/types';

export interface CashSessionHistoryProps {
  sessions: CashSession[];
  isLoading: boolean;
  // Cierre a ciegas: quien no configura la caja no ve diferencias
  showDifference: boolean;
}
