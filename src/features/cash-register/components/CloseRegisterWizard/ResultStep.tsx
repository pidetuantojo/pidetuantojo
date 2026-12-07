import { CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';

import { DIFFERENCE_LABEL } from '../../helpers/cash-register.helpers';
import type { CashDifferenceStatus } from '../../types/cash-register.types';

interface ResultStepProps {
  counted: number;
  expected: number;
  difference: number;
  status: CashDifferenceStatus;
  showExpected: boolean;
  note: string;
  onNoteChange: (v: string) => void;
  noteRequired: boolean;
}

const STATUS_STYLE: Record<CashDifferenceStatus, { box: string; icon: React.ReactNode }> = {
  balanced: { box: 'bg-emerald-50 text-emerald-700', icon: <CheckCircle2 className="h-6 w-6" /> },
  over: { box: 'bg-sky-50 text-sky-700', icon: <TrendingUp className="h-6 w-6" /> },
  short: { box: 'bg-red-50 text-red-600', icon: <TrendingDown className="h-6 w-6" /> },
};

/** Paso 3: resultado del arqueo y nota (obligatoria si no cuadra). */
export function ResultStep({ counted, expected, difference, status, showExpected, note, onNoteChange, noteRequired }: ResultStepProps) {
  const style = STATUS_STYLE[status];
  return (
    <div className="space-y-4">
      {showExpected ? (
        <>
          <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${style.box}`}>
            {style.icon}
            <div>
              <p className="text-base font-extrabold">
                {status === 'balanced' ? '¡La caja cuadra!' : `${DIFFERENCE_LABEL[status]} de ${formatCurrency(Math.abs(difference))}`}
              </p>
              <p className="text-xs opacity-80">
                {status === 'short' ? 'Hay menos efectivo del que debería.' : status === 'over' ? 'Hay más efectivo del que debería.' : 'El efectivo contado es igual al esperado.'}
              </p>
            </div>
          </div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-[var(--t-text-3)]">Debería haber</dt><dd className="tabular-nums">{formatCurrency(expected)}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--t-text-3)]">Contaste</dt><dd className="font-bold tabular-nums">{formatCurrency(counted)}</dd></div>
          </dl>
        </>
      ) : (
        <div className="rounded-2xl bg-[var(--t-surface-2)] px-4 py-3 text-center">
          <p className="text-xs text-[var(--t-text-3)]">Contaste</p>
          <p className="text-2xl font-extrabold tabular-nums text-[var(--t-text-1)]">{formatCurrency(counted)}</p>
          <p className="mt-1 text-[11px] text-[var(--t-text-4)]">El encargado revisará el cuadre en el historial.</p>
        </div>
      )}

      <div>
        <label htmlFor="closing-note" className="mb-1.5 block text-xs font-semibold text-[var(--t-text-2)]">
          Nota {noteRequired ? '(obligatoria: explica la diferencia)' : '(opcional)'}
        </label>
        <textarea
          id="closing-note"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          rows={2}
          maxLength={300}
          placeholder={noteRequired ? 'Ej: se dio mal un cambio, un pago quedó por registrar...' : 'Algo que el encargado deba saber'}
          className="w-full resize-none rounded-xl border border-[var(--t-input-border)] bg-[var(--t-input-bg)] px-3 py-2 text-sm text-[var(--t-text-1)] outline-none focus:border-[#FF6A1A]"
        />
      </div>
    </div>
  );
}
