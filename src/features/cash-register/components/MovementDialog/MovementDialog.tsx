'use client';

import { useState } from 'react';

import { formatCurrency } from '@/lib/utils';
import { DialogButton, DrawerDialog, MoneyInput, toInt } from '@/features/orders/components/OrderDrawer/ui';

import { MOVEMENT_REASONS } from '../../constants/cash-register.constants';
import { useAddCashMovement } from '../../hooks/useCashRegisterMutations';
import { CashRegisterError } from '../../services/cash-register.service';
import type { MovementDialogProps } from './MovementDialog.types';

const COPY = {
  in: { title: 'Entrada de efectivo', subtitle: 'Dinero que metes a la caja y no es una venta', action: 'Registrar entrada', tone: 'success' },
  out: { title: 'Salida de efectivo', subtitle: 'Dinero que sacas de la caja y no es una devolución', action: 'Registrar salida', tone: 'danger' },
} as const;

export function MovementDialog({ restaurantId, sessionId, type, onClose }: MovementDialogProps) {
  const addMovement = useAddCashMovement(restaurantId, sessionId);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const copy = COPY[type];
  const value = toInt(amount);
  const canSave = value > 0 && reason.trim().length > 1 && !addMovement.isPending;

  async function handleSave() {
    if (!canSave) return;
    setError('');
    try {
      await addMovement.mutateAsync({ type, amount: value, reason });
      onClose();
    } catch (e) {
      setError(e instanceof CashRegisterError ? e.message : 'No se pudo registrar. Intenta de nuevo.');
    }
  }

  return (
    <DrawerDialog
      title={copy.title}
      subtitle={copy.subtitle}
      onClose={onClose}
      footer={
        <>
          <DialogButton tone="ghost" onClick={onClose}>Cancelar</DialogButton>
          <DialogButton tone={copy.tone} onClick={handleSave} disabled={!canSave}>
            {addMovement.isPending ? 'Guardando...' : `${copy.action}${value > 0 ? ` ${formatCurrency(value)}` : ''}`}
          </DialogButton>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="movement-amount" className="mb-1.5 block text-xs font-semibold text-[var(--t-text-2)]">Valor</label>
          <MoneyInput id="movement-amount" value={amount} onChange={setAmount} autoFocus />
        </div>
        <div>
          <label htmlFor="movement-reason" className="mb-1.5 block text-xs font-semibold text-[var(--t-text-2)]">Motivo</label>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {MOVEMENT_REASONS[type].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${reason === r ? 'border-[#FF6A1A] bg-[#FFF3EA] text-[#FF6A1A]' : 'border-[var(--t-border)] text-[var(--t-text-2)]'}`}
              >
                {r}
              </button>
            ))}
          </div>
          <input
            id="movement-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Escribe el motivo"
            maxLength={120}
            className="w-full rounded-xl border border-[var(--t-input-border)] bg-[var(--t-input-bg)] px-3 py-2 text-sm text-[var(--t-text-1)] outline-none focus:border-[#FF6A1A]"
          />
        </div>
        {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
      </div>
    </DrawerDialog>
  );
}
