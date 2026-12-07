'use client';

import Link from 'next/link';
import { Lock, LockOpen } from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth';

import { useCashGate } from '../../hooks/useCashGate';
import type { CashRegisterStatusChipProps } from './CashRegisterStatusChip.types';

/** Estado de la caja en el tablero de pedidos. No se muestra si el restaurante no usa caja. */
export function CashRegisterStatusChip({ restaurantId }: CashRegisterStatusChipProps) {
  const { can } = useAuth();
  const { enabled, isLoading, blocked } = useCashGate(restaurantId);
  if (!enabled || isLoading || !can('cash_register.view')) return null;

  return (
    <Link
      href={ROUTES.dashboard.caja}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
        blocked ? 'bg-orange-50 text-[#FF6A1A] hover:bg-orange-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
      }`}
    >
      {blocked ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
      {blocked ? 'Caja cerrada · Abrir' : 'Caja abierta'}
    </Link>
  );
}
