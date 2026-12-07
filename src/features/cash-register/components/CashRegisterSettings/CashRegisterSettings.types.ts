import type { CashRegisterConfig } from '@/types';

export interface CashRegisterSettingsProps {
  restaurantId: string;
  config?: CashRegisterConfig;
  // 'setup': tarjeta grande cuando la caja está apagada · 'panel': dentro del modal de ajustes
  variant?: 'setup' | 'panel';
  // Hay un turno abierto: no se deja apagar la caja hasta cerrarlo
  hasOpenSession?: boolean;
  onSaved?: () => void;
}
