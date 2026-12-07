'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { formatShortDate } from '@/features/orders/helpers/time.helpers';
import type { CashSession } from '@/types';

import { DifferenceBadge } from './DifferenceBadge';
import { SessionDetailModal } from './SessionDetailModal';
import type { CashSessionHistoryProps } from './CashSessionHistory.types';

export function CashSessionHistory({ sessions, isLoading, showDifference }: CashSessionHistoryProps) {
  const [selected, setSelected] = useState<CashSession | null>(null);

  if (isLoading) return <p className="py-8 text-center text-sm text-[var(--t-text-4)]">Cargando cierres...</p>;
  if (sessions.length === 0) {
    return <p className="py-8 text-center text-sm text-[var(--t-text-4)]">Todavía no hay cierres de caja.</p>;
  }

  return (
    <>
      <ul className="divide-y divide-[var(--t-border)] overflow-hidden rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)]">
        {sessions.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => setSelected(s)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[var(--t-surface-2)]">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--t-text-1)]">
                  {formatShortDate(s.openedAt)} → {s.closedAt ? formatShortDate(s.closedAt) : ''}
                </p>
                <p className="text-xs text-[var(--t-text-3)]">
                  Cerró {s.closedBy?.name ?? 'Equipo'} · Vendido {formatCurrency(s.summary?.salesTotal ?? 0)}
                </p>
              </div>
              {showDifference && <DifferenceBadge difference={s.difference ?? 0} />}
              <ChevronRight className="h-4 w-4 text-[var(--t-text-4)]" />
            </button>
          </li>
        ))}
      </ul>
      {selected && <SessionDetailModal session={selected} showDifference={showDifference} onClose={() => setSelected(null)} />}
    </>
  );
}
