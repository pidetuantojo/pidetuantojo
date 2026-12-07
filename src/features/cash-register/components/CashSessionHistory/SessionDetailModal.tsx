'use client';

import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/lib/utils';
import { formatShortDate } from '@/features/orders/helpers/time.helpers';
import type { CashSession } from '@/types';

import { MovementsList } from '../MovementsList';
import { SessionBreakdown } from '../SessionBreakdown';
import { DifferenceBadge } from './DifferenceBadge';

interface SessionDetailModalProps {
  session: CashSession;
  showDifference: boolean;
  onClose: () => void;
}

/** Detalle de un cierre: lo que se vendió, el arqueo y quién abrió y cerró. */
export function SessionDetailModal({ session, showDifference, onClose }: SessionDetailModalProps) {
  const bills = Object.entries(session.denominations ?? {}).sort(([a], [b]) => Number(b) - Number(a));
  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Cierre de caja"
      description={`${formatShortDate(session.openedAt)} → ${session.closedAt ? formatShortDate(session.closedAt) : ''}`}
      size="xl"
    >
      <div className="space-y-4 p-6">
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <Info label="Abrió" value={`${session.openedBy.name ?? 'Equipo'} · base ${formatCurrency(session.openingCash)}`} />
          <Info label="Cerró" value={session.closedBy?.name ?? 'Equipo'} />
          <Info label="Contado" value={formatCurrency(session.countedCash ?? 0)} />
        </div>

        {showDifference && (
          <div className="flex items-center justify-between rounded-xl bg-[var(--t-surface-2)] px-4 py-3">
            <span className="text-sm text-[var(--t-text-2)]">
              Debería haber {formatCurrency(session.summary?.expectedCash ?? 0)} · se contaron {formatCurrency(session.countedCash ?? 0)}
            </span>
            <DifferenceBadge difference={session.difference ?? 0} />
          </div>
        )}
        {session.closingNote && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Nota: {session.closingNote}</p>}

        {showDifference && session.summary && <SessionBreakdown totals={session.summary} openingCash={session.openingCash} />}

        {bills.length > 0 && (
          <div className="rounded-2xl border border-[var(--t-border)] p-4 text-sm">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--t-text-3)]">Conteo por billetes</p>
            <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {bills.map(([value, qty]) => (
                <li key={value} className="tabular-nums text-[var(--t-text-2)]">{qty} × {formatCurrency(Number(value))}</li>
              ))}
            </ul>
          </div>
        )}

        <MovementsList movements={session.movements} />
      </div>
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--t-border)] px-3 py-2">
      <p className="text-[11px] font-semibold uppercase text-[var(--t-text-4)]">{label}</p>
      <p className="font-semibold text-[var(--t-text-1)]">{value}</p>
    </div>
  );
}
