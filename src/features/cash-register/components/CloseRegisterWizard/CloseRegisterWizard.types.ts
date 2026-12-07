import type { CashSession } from '@/types';

import type { SessionTotals, UnpaidOrder } from '../../types/cash-register.types';

export interface CloseRegisterWizardProps {
  restaurantId: string;
  session: CashSession;
  // Totales en vivo: al confirmar se guardan como foto del cierre
  totals: SessionTotals;
  unpaid: UnpaidOrder[];
  // false = cierre a ciegas (no se muestra el esperado ni la diferencia)
  showExpected: boolean;
  onClose: () => void;
}
