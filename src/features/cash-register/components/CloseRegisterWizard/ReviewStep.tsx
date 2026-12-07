import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { ROUTES } from '@/constants/routes';

import type { UnpaidOrder } from '../../types/cash-register.types';

/** Paso 1: pedidos sin cobrar (se puede cerrar igual, pero el operador lo decide sabiendo). */
export function ReviewStep({ unpaid }: { unpaid: UnpaidOrder[] }) {
  const total = unpaid.reduce((s, u) => s + u.pending, 0);
  return (
    <div className="space-y-3">
      <div className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-amber-800">
        <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <p className="text-sm">
          Hay <strong>{unpaid.length} {unpaid.length === 1 ? 'pedido' : 'pedidos'} sin cobrar</strong> por {formatCurrency(total)}.
          Si ya te pagaron, regístralo en Pedidos antes de cerrar para que cuadre la caja.
        </p>
      </div>
      <ul className="max-h-60 divide-y divide-[var(--t-border)] overflow-y-auto rounded-xl border border-[var(--t-border)]">
        {unpaid.map(({ order, pending }) => (
          <li key={order.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
            <span className="min-w-0 truncate text-[var(--t-text-1)]">
              <strong>#{order.orderNumber}</strong> · {order.tableName ?? order.customerName}
            </span>
            <span className="font-bold tabular-nums text-[#FF6A1A]">{formatCurrency(pending)}</span>
          </li>
        ))}
      </ul>
      <Link href={ROUTES.dashboard.pedidos} className="block text-center text-xs font-semibold text-[#FF6A1A] hover:underline">
        Ir a Pedidos a cobrarlos
      </Link>
    </div>
  );
}
