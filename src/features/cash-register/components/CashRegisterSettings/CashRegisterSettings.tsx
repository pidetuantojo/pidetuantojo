'use client';

import { useState } from 'react';
import { EyeOff, Wallet } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { MoneyInput, toInt } from '@/features/orders/components/OrderDrawer/ui';
import { useUpdateRestaurant } from '@/features/restaurants/hooks/useRestaurantMutations';
import type { CashRegisterConfig } from '@/types';

import type { CashRegisterSettingsProps } from './CashRegisterSettings.types';
import { Switch } from './Switch';

export function CashRegisterSettings({ restaurantId, config, variant = 'panel', hasOpenSession, onSaved }: CashRegisterSettingsProps) {
  const updateRestaurant = useUpdateRestaurant();
  const [isActive, setIsActive] = useState(variant === 'setup' ? true : config?.isActive ?? false);
  const [base, setBase] = useState(String(config?.defaultOpeningCash ?? ''));
  const [blindClose, setBlindClose] = useState(config?.blindClose ?? false);
  const [error, setError] = useState('');

  const turningOffWithOpen = !isActive && !!hasOpenSession;

  async function handleSave() {
    if (turningOffWithOpen) return;
    setError('');
    const next: CashRegisterConfig = {
      isActive,
      blindClose,
      ...(toInt(base) > 0 ? { defaultOpeningCash: toInt(base) } : {}),
    };
    try {
      await updateRestaurant.mutateAsync({ id: restaurantId, data: { cashRegister: next } });
      onSaved?.();
    } catch {
      setError('No se pudo guardar. Revisa que tengas permiso para configurar la caja.');
    }
  }

  return (
    <div className="space-y-5">
      {variant === 'setup' && (
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-2xl bg-[#FFF3EA] text-[#FF6A1A]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--t-text-1)]">Apertura y cierre de caja</h3>
            <p className="mt-0.5 text-sm text-[var(--t-text-3)]">
              Abre la caja con la base del día, registra entradas y salidas de efectivo y ciérrala contando el dinero.
              Al final sabrás si la caja cuadra, sobra o falta.
            </p>
          </div>
        </div>
      )}

      {variant === 'panel' && (
        <Row title="Usar apertura y cierre de caja" hint="Si la apagas, la caja desaparece del menú, de Pedidos y del cobro.">
          <Switch checked={isActive} onChange={setIsActive} label="Usar apertura y cierre de caja" />
        </Row>
      )}
      {turningOffWithOpen && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">Primero cierra el turno abierto para poder apagar la caja.</p>
      )}

      <div>
        <label htmlFor="cash-base" className="mb-1.5 block text-xs font-semibold text-[var(--t-text-2)]">Base sugerida al abrir</label>
        <MoneyInput id="cash-base" value={base} onChange={setBase} placeholder="Ej: 100000" />
        <p className="mt-1 text-[11px] text-[var(--t-text-4)]">
          Es el efectivo que normalmente dejas para dar cambio. Se propone al abrir y se puede cambiar.
          {toInt(base) > 0 ? ` (${formatCurrency(toInt(base))})` : ''}
        </p>
      </div>

      <Row
        icon={<EyeOff className="h-4 w-4" />}
        title="Cierre a ciegas"
        hint="Quien cierra cuenta el efectivo sin ver cuánto debería haber. Tú ves la diferencia en el historial."
      >
        <Switch checked={blindClose} onChange={setBlindClose} label="Cierre a ciegas" />
      </Row>

      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}

      <button
        type="button"
        onClick={handleSave}
        disabled={updateRestaurant.isPending || turningOffWithOpen}
        className="w-full rounded-xl bg-[#FF6A1A] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#ea5f12] disabled:opacity-50"
      >
        {updateRestaurant.isPending ? 'Guardando...' : variant === 'setup' ? 'Activar caja' : 'Guardar cambios'}
      </button>
    </div>
  );
}

function Row({ title, hint, icon, children }: { title: string; hint: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex gap-2">
        {icon && <span className="mt-0.5 text-[var(--t-text-3)]">{icon}</span>}
        <div>
          <p className="text-sm font-semibold text-[var(--t-text-1)]">{title}</p>
          <p className="mt-0.5 text-xs text-[var(--t-text-3)]">{hint}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
