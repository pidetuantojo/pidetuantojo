import type { CashRegisterConfig, CashSession } from '@/types';

export interface OpenRegisterCardProps {
  restaurantId: string;
  config?: CashRegisterConfig;
  canOperate: boolean;
  // Último cierre: se muestra con cuánto quedó la caja como referencia
  lastClosed?: CashSession;
}
