import { formatCurrency } from '@/lib/utils';
import { PaymentMethodIcon } from '@/features/payment-methods/components/PaymentMethodIcon';

import type { SessionBreakdownProps } from './SessionBreakdown.types';

/** Ventas por método y cuadre del efectivo (pantalla de caja y detalle de un cierre). */
export function SessionBreakdown({ totals, openingCash }: SessionBreakdownProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--t-text-3)]">Ventas del turno</p>
          <p className="text-xs text-[var(--t-text-3)]">{totals.ordersCount} pedidos · {totals.paymentsCount} cobros</p>
        </div>
        {totals.byMethod.length === 0 ? (
          <p className="py-4 text-center text-sm text-[var(--t-text-4)]">Aún no hay cobros en este turno.</p>
        ) : (
          <ul className="space-y-2">
            {totals.byMethod.map((m) => (
              <li key={m.method} className="flex items-center gap-3 text-sm">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--t-surface-2)] text-[var(--t-text-2)]">
                  {m.methodType ? <PaymentMethodIcon type={m.methodType} size={16} /> : '$'}
                </span>
                <span className="flex-1 text-[var(--t-text-1)]">{m.method} <span className="text-xs text-[var(--t-text-4)]">({m.count})</span></span>
                <span className="font-bold tabular-nums text-[var(--t-text-1)]">{formatCurrency(m.amount)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex justify-between border-t border-[var(--t-border)] pt-3 text-base font-extrabold text-[var(--t-text-1)]">
          <span>Total vendido</span>
          <span className="tabular-nums">{formatCurrency(totals.salesTotal)}</span>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--t-text-3)]">Efectivo en caja</p>
        <dl className="space-y-2 text-sm">
          <Line label="Base inicial" value={openingCash} />
          <Line label="Ventas en efectivo" value={totals.cashSales} sign="+" />
          <Line label="Entradas" value={totals.cashIn} sign="+" />
          <Line label="Salidas" value={totals.cashOut} sign="−" />
        </dl>
        <div className="mt-3 flex justify-between border-t border-[var(--t-border)] pt-3 text-base font-extrabold text-[var(--t-text-1)]">
          <span>Debería haber</span>
          <span className="tabular-nums">{formatCurrency(totals.expectedCash)}</span>
        </div>
      </div>
    </div>
  );
}

function Line({ label, value, sign }: { label: string; value: number; sign?: '+' | '−' }) {
  return (
    <div className="flex justify-between">
      <dt className="text-[var(--t-text-3)]">{label}</dt>
      <dd className="tabular-nums text-[var(--t-text-1)]">{sign && value > 0 ? `${sign} ` : ''}{formatCurrency(value)}</dd>
    </div>
  );
}
