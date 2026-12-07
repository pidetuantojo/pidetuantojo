'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Wallet } from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth';
import { useRestaurant } from '@/features/restaurants/hooks/useRestaurants';

import { isCashRegisterEnabled } from '../../helpers/cash-register.helpers';
import { CashRegisterSettings } from '../CashRegisterSettings';

/**
 * Donde se enciende la caja (Finanzas → Métodos de pago). Con la caja apagada, el menú "Caja"
 * no aparece: este es el único punto de entrada para activarla.
 */
export function CashRegisterCard() {
  const { user, can } = useAuth();
  const restaurantId = user?.restaurantId ?? '';
  const { data: restaurant } = useRestaurant(restaurantId || undefined);
  const [expanded, setExpanded] = useState(false);
  if (!restaurantId || !can('cash_register.manage')) return null;

  const enabled = isCashRegisterEnabled(restaurant);

  return (
    <section className="rounded-[18px] border-[1.5px] border-[var(--t-border-2)] bg-[var(--t-surface)] p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFF3EA] text-[#FF6A1A]">
          <Wallet className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold text-[var(--t-text-1)]">Apertura y cierre de caja</p>
          <p className="text-xs text-[var(--t-text-3)]">
            {enabled
              ? 'Activada: abre y cierra la caja desde Finanzas → Caja.'
              : 'Opcional. Controla la base, las entradas y salidas de efectivo y cuadra la caja al final del turno.'}
          </p>
        </div>
        {enabled ? (
          <Link href={ROUTES.dashboard.caja} className="rounded-full bg-[#FF6A1A] px-4 py-2 text-[13px] font-bold text-white">
            Ir a Caja
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-full border border-[var(--t-border)] px-4 py-2 text-[13px] font-bold text-[var(--t-text-2)]"
          >
            {expanded ? 'Cancelar' : 'Activar'}
          </button>
        )}
      </div>
      {!enabled && expanded && (
        <div className="mt-5 border-t border-[var(--t-border-2)] pt-5">
          <CashRegisterSettings restaurantId={restaurantId} config={restaurant?.cashRegister} variant="setup" onSaved={() => setExpanded(false)} />
        </div>
      )}
    </section>
  );
}
