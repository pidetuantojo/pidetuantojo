import { Minus, Plus } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { MoneyInput } from '@/features/orders/components/OrderDrawer/ui';

import { COP_DENOMINATIONS } from '../../constants/cash-register.constants';
import type { CountMode } from '../../hooks/useCloseWizard';

interface CountStepProps {
  mode: CountMode;
  onModeChange: (mode: CountMode) => void;
  total: string;
  onTotalChange: (v: string) => void;
  bills: Record<string, number>;
  onBillChange: (value: number, qty: number) => void;
  counted: number;
}

/** Paso 2: contar el efectivo (un total o billete por billete). */
export function CountStep({ mode, onModeChange, total, onTotalChange, bills, onBillChange, counted }: CountStepProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--t-text-2)]">Cuenta todo el efectivo que hay en la caja, incluida la base.</p>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--t-surface-2)] p-1">
        {(['total', 'bills'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onModeChange(m)}
            className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${mode === m ? 'bg-[var(--t-surface)] text-[#FF6A1A] shadow-sm' : 'text-[var(--t-text-3)]'}`}
          >
            {m === 'total' ? 'Escribir total' : 'Contar billetes'}
          </button>
        ))}
      </div>

      {mode === 'total' ? (
        <div>
          <label htmlFor="counted-cash" className="mb-1.5 block text-xs font-semibold text-[var(--t-text-2)]">Efectivo contado</label>
          <MoneyInput id="counted-cash" value={total} onChange={onTotalChange} autoFocus />
        </div>
      ) : (
        <ul className="space-y-1.5">
          {COP_DENOMINATIONS.map(({ value, kind }) => {
            const qty = bills[String(value)] ?? 0;
            return (
              <li key={value} className="flex items-center gap-2 text-sm">
                <span className={`w-20 rounded-md px-2 py-1 text-center text-xs font-bold ${kind === 'bill' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {formatCurrency(value)}
                </span>
                <button type="button" aria-label={`Menos ${value}`} onClick={() => onBillChange(value, qty - 1)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-[var(--t-border)] text-[var(--t-text-2)]">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  inputMode="numeric"
                  aria-label={`Cantidad de ${value}`}
                  value={qty || ''}
                  onChange={(e) => onBillChange(value, Number(e.target.value.replace(/\D/g, '')) || 0)}
                  placeholder="0"
                  className="w-14 rounded-lg border border-[var(--t-input-border)] bg-[var(--t-input-bg)] py-1 text-center text-sm font-bold tabular-nums text-[var(--t-text-1)] outline-none"
                />
                <button type="button" aria-label={`Más ${value}`} onClick={() => onBillChange(value, qty + 1)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-[var(--t-border)] text-[var(--t-text-2)]">
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <span className="ml-auto tabular-nums text-[var(--t-text-3)]">{qty > 0 ? formatCurrency(qty * value) : ''}</span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex justify-between rounded-xl bg-[var(--t-surface-2)] px-3 py-2.5 text-base font-extrabold text-[var(--t-text-1)]">
        <span>Total contado</span>
        <span className="tabular-nums">{formatCurrency(counted)}</span>
      </div>
    </div>
  );
}
