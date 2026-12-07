'use client';

import { useState } from 'react';
import { Lock, LockOpen } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { MoneyInput, toInt } from '@/features/orders/components/OrderDrawer/ui';

import { OPENING_CASH_SHORTCUTS } from '../../constants/cash-register.constants';
import { useOpenCashSession } from '../../hooks/useCashRegisterMutations';
import { CashRegisterError } from '../../services/cash-register.service';
import type { OpenRegisterCardProps } from './OpenRegisterCard.types';

export function OpenRegisterCard({ restaurantId, config, canOperate, lastClosed }: OpenRegisterCardProps) {
  const openSession = useOpenCashSession(restaurantId);
  const [amount, setAmount] = useState(config?.defaultOpeningCash ? String(config.defaultOpeningCash) : '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const shortcuts = Array.from(new Set([config?.defaultOpeningCash, ...OPENING_CASH_SHORTCUTS].filter((v): v is number => !!v)))
    .sort((a, b) => a - b);

  async function handleOpen() {
    setError('');
    try {
      await openSession.mutateAsync({ openingCash: toInt(amount), openingNote: note });
    } catch (e) {
      setError(e instanceof CashRegisterError ? e.message : 'No se pudo abrir la caja. Intenta de nuevo.');
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-6 text-center shadow-sm">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--t-surface-2)] text-[var(--t-text-3)]">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-lg font-extrabold text-[var(--t-text-1)]">La caja está cerrada</h3>

      {!canOperate ? (
        <p className="mt-1 text-sm text-[var(--t-text-3)]">Pide a un encargado que abra la caja para empezar a cobrar.</p>
      ) : (
        <div className="mt-5 space-y-4 text-left">
          <div>
            <label htmlFor="opening-cash" className="mb-1.5 block text-sm font-semibold text-[var(--t-text-1)]">
              ¿Con cuánto efectivo empiezas?
            </label>
            <MoneyInput id="opening-cash" value={amount} onChange={setAmount} placeholder="0" autoFocus />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {shortcuts.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(String(v))}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${toInt(amount) === v ? 'border-[#FF6A1A] bg-[#FFF3EA] text-[#FF6A1A]' : 'border-[var(--t-border)] text-[var(--t-text-2)]'}`}
                >
                  {formatCurrency(v)}
                </button>
              ))}
            </div>
            {lastClosed?.countedCash !== undefined && (
              <p className="mt-2 text-[11px] text-[var(--t-text-4)]">
                En el último cierre se contaron {formatCurrency(lastClosed.countedCash)}.
              </p>
            )}
          </div>

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota (opcional): turno mañana, cajero..."
            maxLength={120}
            className="w-full rounded-xl border border-[var(--t-input-border)] bg-[var(--t-input-bg)] px-3 py-2 text-sm text-[var(--t-text-1)] outline-none focus:border-[#FF6A1A]"
          />

          {error && <p role="alert" className="text-xs text-red-500">{error}</p>}

          <button
            type="button"
            onClick={handleOpen}
            disabled={openSession.isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-base font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            <LockOpen className="h-5 w-5" />
            {openSession.isPending ? 'Abriendo...' : `Abrir caja con ${formatCurrency(toInt(amount))}`}
          </button>
        </div>
      )}
    </section>
  );
}
