'use client';

import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Lock, LockOpen } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { formatShortDate } from '@/features/orders/helpers/time.helpers';

import { sessionDuration } from '../../helpers/cash-register.helpers';
import { MovementDialog } from '../MovementDialog';
import { SessionBreakdown } from '../SessionBreakdown';
import { MovementsList } from '../MovementsList';
import type { OpenSessionPanelProps } from './OpenSessionPanel.types';

export function OpenSessionPanel({ restaurantId, session, totals, unpaid, canOperate, showExpected, onCloseRegister }: OpenSessionPanelProps) {
  const [movement, setMovement] = useState<'in' | 'out' | null>(null);

  return (
    <div className="space-y-4">
      {/* Estado del turno + acciones */}
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
        <div className="grid h-11 w-11 place-items-center rounded-full bg-emerald-600 text-white">
          <LockOpen className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-extrabold text-emerald-800">Caja abierta</p>
          <p className="text-xs text-emerald-700">
            Desde {formatShortDate(session.openedAt)} ({sessionDuration(session.openedAt)}) · {session.openedBy.name ?? 'Equipo'}
            {' · '}Base {formatCurrency(session.openingCash)}
          </p>
          {session.openingNote && <p className="mt-0.5 text-xs italic text-emerald-700/80">{session.openingNote}</p>}
        </div>
        {showExpected && (
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">Debería haber</p>
            <p className="text-2xl font-extrabold tabular-nums text-emerald-800">{formatCurrency(totals.expectedCash)}</p>
          </div>
        )}
      </section>

      {canOperate && (
        <div className="grid grid-cols-3 gap-2">
          <ActionButton icon={<ArrowDownLeft className="h-5 w-5" />} label="Entrada" tone="in" onClick={() => setMovement('in')} />
          <ActionButton icon={<ArrowUpRight className="h-5 w-5" />} label="Salida" tone="out" onClick={() => setMovement('out')} />
          <ActionButton icon={<Lock className="h-5 w-5" />} label="Cerrar caja" tone="close" onClick={onCloseRegister} />
        </div>
      )}

      {unpaid.length > 0 && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {unpaid.length} {unpaid.length === 1 ? 'pedido sigue' : 'pedidos siguen'} sin cobrar
          ({formatCurrency(unpaid.reduce((s, u) => s + u.pending, 0))}).
        </p>
      )}

      {showExpected ? (
        <SessionBreakdown totals={totals} openingCash={session.openingCash} />
      ) : (
        <p className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-4 text-sm text-[var(--t-text-3)]">
          Cierre a ciegas: llevas {totals.paymentsCount} cobros en este turno. Al cerrar, cuenta el efectivo y el encargado revisará el cuadre.
        </p>
      )}

      <MovementsList movements={session.movements} />

      {movement && (
        <MovementDialog restaurantId={restaurantId} sessionId={session.id} type={movement} onClose={() => setMovement(null)} />
      )}
    </div>
  );
}

const TONES = {
  in: 'border-emerald-300 text-emerald-700 hover:bg-emerald-50',
  out: 'border-amber-300 text-amber-700 hover:bg-amber-50',
  close: 'border-red-300 bg-red-500 text-white hover:bg-red-600',
} as const;

function ActionButton({ icon, label, tone, onClick }: { icon: React.ReactNode; label: string; tone: keyof typeof TONES; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1 rounded-2xl border bg-[var(--t-surface)] py-3 text-sm font-bold transition-colors ${TONES[tone]}`}
    >
      {icon}
      {label}
    </button>
  );
}
