import { formatCurrency } from '@/lib/utils';

import { DIFFERENCE_LABEL, differenceStatus } from '../../helpers/cash-register.helpers';

const STYLE = {
  balanced: 'bg-emerald-50 text-emerald-700',
  over: 'bg-sky-50 text-sky-700',
  short: 'bg-red-50 text-red-600',
} as const;

export function DifferenceBadge({ difference }: { difference: number }) {
  const status = differenceStatus(difference);
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STYLE[status]}`}>
      {DIFFERENCE_LABEL[status]}{status !== 'balanced' ? ` ${formatCurrency(Math.abs(difference))}` : ''}
    </span>
  );
}
