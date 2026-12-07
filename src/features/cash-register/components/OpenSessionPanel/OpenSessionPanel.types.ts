import type { CashSession } from '@/types';

import type { SessionTotals, UnpaidOrder } from '../../types/cash-register.types';

export interface OpenSessionPanelProps {
  restaurantId: string;
  session: CashSession;
  totals: SessionTotals;
  unpaid: UnpaidOrder[];
  canOperate: boolean;
  // false = cierre a ciegas: no se muestran ventas en efectivo ni el esperado
  showExpected: boolean;
  onCloseRegister: () => void;
}
