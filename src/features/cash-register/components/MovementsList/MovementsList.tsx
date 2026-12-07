import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { formatShortDate } from '@/features/orders/helpers/time.helpers';
import type { CashMovement } from '@/types';

/** Entradas y salidas del turno (más recientes arriba). */
export function MovementsList({ movements }: { movements: CashMovement[] }) {
  if (movements.length === 0) return null;
  const sorted = [...movements].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <section className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-4">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--t-text-3)]">Entradas y salidas</p>
      <ul className="divide-y divide-[var(--t-border)]">
        {sorted.map((m) => (
          <li key={m.id} className="flex items-center gap-3 py-2 text-sm">
            <span className={`grid h-7 w-7 place-items-center rounded-full ${m.type === 'in' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              {m.type === 'in' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[var(--t-text-1)]">{m.reason}</p>
              <p className="text-[11px] text-[var(--t-text-4)]">{formatShortDate(m.at)}{m.by.name ? ` · ${m.by.name}` : ''}</p>
            </div>
            <span className={`font-bold tabular-nums ${m.type === 'in' ? 'text-emerald-700' : 'text-amber-700'}`}>
              {m.type === 'in' ? '+' : '−'}{formatCurrency(m.amount)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
