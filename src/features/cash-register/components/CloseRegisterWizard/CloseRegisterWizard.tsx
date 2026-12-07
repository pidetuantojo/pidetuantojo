'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';
import { DialogButton, DrawerDialog } from '@/features/orders/components/OrderDrawer/ui';

import { useCloseCashSession } from '../../hooks/useCashRegisterMutations';
import { useCloseWizard, type CloseStep } from '../../hooks/useCloseWizard';
import { CashRegisterError } from '../../services/cash-register.service';
import type { CloseRegisterWizardProps } from './CloseRegisterWizard.types';
import { CountStep } from './CountStep';
import { ResultStep } from './ResultStep';
import { ReviewStep } from './ReviewStep';

const STEP_TITLE: Record<CloseStep, string> = {
  review: 'Antes de cerrar',
  count: 'Cuenta el efectivo',
  result: 'Confirma el cierre',
  done: 'Caja cerrada',
};

export function CloseRegisterWizard({ restaurantId, session, totals, unpaid, showExpected, onClose }: CloseRegisterWizardProps) {
  const closeSession = useCloseCashSession(restaurantId);
  const w = useCloseWizard({ hasUnpaid: unpaid.length > 0, expectedCash: totals.expectedCash });
  const [error, setError] = useState('');
  // Foto de lo vendido al confirmar (después del cierre la pantalla de atrás ya no tiene el turno)
  const [closedSales, setClosedSales] = useState<{ total: number; orders: number } | null>(null);
  // Solo se exige explicar la diferencia a quien la puede ver
  const noteRequired = showExpected && w.status !== 'balanced';
  const steps: CloseStep[] = unpaid.length > 0 ? ['review', 'count', 'result'] : ['count', 'result'];
  const stepIndex = steps.indexOf(w.step);

  async function handleConfirm() {
    if (noteRequired && w.note.trim().length < 3) {
      setError('Escribe una nota que explique la diferencia.');
      return;
    }
    setError('');
    try {
      await closeSession.mutateAsync({
        session,
        countedCash: w.counted,
        summary: totals,
        closingNote: w.note,
        denominations: w.denominations,
      });
      setClosedSales({ total: totals.salesTotal, orders: totals.ordersCount });
      w.setStep('done');
    } catch (e) {
      setError(e instanceof CashRegisterError ? e.message : 'No se pudo cerrar la caja. Intenta de nuevo.');
    }
  }

  const footer = {
    review: (
      <>
        <DialogButton tone="ghost" onClick={onClose}>Volver</DialogButton>
        <DialogButton onClick={() => w.setStep('count')}>Cerrar de todas formas</DialogButton>
      </>
    ),
    count: (
      <>
        <DialogButton tone="ghost" onClick={() => (steps[0] === 'review' ? w.setStep('review') : onClose())}>Atrás</DialogButton>
        <DialogButton onClick={() => w.setStep('result')} disabled={!w.hasCount}>Continuar</DialogButton>
      </>
    ),
    result: (
      <>
        <DialogButton tone="ghost" onClick={() => w.setStep('count')}>Corregir conteo</DialogButton>
        <DialogButton tone="danger" onClick={handleConfirm} disabled={closeSession.isPending}>
          {closeSession.isPending ? 'Cerrando...' : 'Cerrar caja'}
        </DialogButton>
      </>
    ),
    done: <DialogButton tone="success" onClick={onClose}>Listo</DialogButton>,
  }[w.step];

  return (
    <DrawerDialog
      title={STEP_TITLE[w.step]}
      subtitle={w.step === 'done' ? undefined : `Paso ${stepIndex + 1} de ${steps.length}`}
      onClose={onClose}
      footer={footer}
    >
      {w.step === 'review' && <ReviewStep unpaid={unpaid} />}
      {w.step === 'count' && (
        <CountStep
          mode={w.mode} onModeChange={w.setMode}
          total={w.total} onTotalChange={w.setTotal}
          bills={w.bills} onBillChange={w.setBill}
          counted={w.counted}
        />
      )}
      {w.step === 'result' && (
        <ResultStep
          counted={w.counted} expected={totals.expectedCash} difference={w.difference} status={w.status}
          showExpected={showExpected} note={w.note} onNoteChange={w.setNote} noteRequired={noteRequired}
        />
      )}
      {w.step === 'done' && closedSales && (
        <div className="py-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <p className="mt-2 text-base font-bold text-[var(--t-text-1)]">Turno cerrado con {formatCurrency(w.counted)} en caja</p>
          <p className="mt-1 text-sm text-[var(--t-text-3)]">Vendiste {formatCurrency(closedSales.total)} en {closedSales.orders} pedidos. El cierre quedó en el historial.</p>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-xs text-red-500">{error}</p>}
    </DrawerDialog>
  );
}
