'use client';

import { useState } from 'react';
import { Settings2 } from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/features/auth';
import { useOrderStatuses } from '@/features/order-statuses/hooks/useOrderStatuses';
import { useRestaurant } from '@/features/restaurants/hooks/useRestaurants';
import type { CashSession } from '@/types';

import { canSeeExpected, isCashRegisterEnabled } from '../../helpers/cash-register.helpers';
import { useCashRegister } from '../../hooks/useCashRegister';
import { useCashSessionHistory } from '../../hooks/useCashSessionHistory';
import { useSessionTotals } from '../../hooks/useSessionTotals';
import { CashRegisterSettings } from '../CashRegisterSettings';
import { CashSessionHistory } from '../CashSessionHistory';
import { CloseRegisterWizard } from '../CloseRegisterWizard';
import { OpenRegisterCard } from '../OpenRegisterCard';
import { OpenSessionPanel } from '../OpenSessionPanel';

type Tab = 'current' | 'history';

export function CashRegisterManager() {
  const { user, can } = useAuth();
  const restaurantId = user?.restaurantId ?? '';
  const canOperate = can('cash_register.operate');
  const canManage = can('cash_register.manage');

  const { data: restaurant, isLoading: loadingRestaurant } = useRestaurant(restaurantId || undefined);
  const config = restaurant?.cashRegister;
  const enabled = isCashRegisterEnabled(restaurant);
  const showExpected = canSeeExpected(config, canManage);

  const { data: statuses = [] } = useOrderStatuses(restaurantId);
  const { session, isLoading } = useCashRegister(restaurantId, enabled);
  // Turno que se está cerrando: el asistente sigue abierto aunque la caja ya quedó cerrada
  const [closing, setClosing] = useState<CashSession | null>(null);
  const { totals, unpaid } = useSessionTotals(restaurantId, session ?? closing, statuses);
  const history = useCashSessionHistory(restaurantId, enabled);

  const [tab, setTab] = useState<Tab>('current');
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!restaurantId) return null;
  if (loadingRestaurant) return <Spinner />;

  if (!enabled) {
    return (
      <div className="space-y-6">
        <Header />
        <section className="mx-auto max-w-lg rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-6">
          {canManage ? (
            <CashRegisterSettings restaurantId={restaurantId} config={config} variant="setup" />
          ) : (
            <p className="text-center text-sm text-[var(--t-text-3)]">La caja no está activada en este restaurante.</p>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header onSettings={canManage ? () => setSettingsOpen(true) : undefined} />

      <div className="flex w-fit gap-1 rounded-xl border border-[var(--t-border)] bg-[var(--t-surface-2)] p-1">
        {(['current', 'history'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${tab === t ? 'bg-[var(--t-surface)] text-[#FF6A1A] shadow-sm' : 'text-[var(--t-text-3)]'}`}
          >
            {t === 'current' ? 'Turno actual' : 'Cierres anteriores'}
          </button>
        ))}
      </div>

      {tab === 'current' && (
        isLoading ? <Spinner /> : session && totals ? (
          <OpenSessionPanel
            restaurantId={restaurantId} session={session} totals={totals} unpaid={unpaid}
            canOperate={canOperate} showExpected={showExpected} onCloseRegister={() => setClosing(session)}
          />
        ) : (
          <OpenRegisterCard restaurantId={restaurantId} config={config} canOperate={canOperate} lastClosed={history.data?.[0]} />
        )
      )}

      {tab === 'history' && (
        <CashSessionHistory sessions={history.data ?? []} isLoading={history.isLoading} showDifference={showExpected} />
      )}

      {closing && totals && (
        <CloseRegisterWizard
          restaurantId={restaurantId} session={closing} totals={totals} unpaid={unpaid}
          showExpected={showExpected} onClose={() => setClosing(null)}
        />
      )}

      <Modal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} title="Configurar caja" size="sm">
        <div className="p-6">
          <CashRegisterSettings
            restaurantId={restaurantId} config={config} hasOpenSession={!!session} onSaved={() => setSettingsOpen(false)}
          />
        </div>
      </Modal>
    </div>
  );
}

function Header({ onSettings }: { onSettings?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-[var(--t-text-1)]">Caja</h2>
        <p className="mt-0.5 text-sm text-[var(--t-text-3)]">Abre el turno con la base, registra entradas y salidas, y ciérralo contando el efectivo.</p>
      </div>
      {onSettings && (
        <button
          type="button"
          onClick={onSettings}
          className="flex items-center gap-1.5 rounded-xl border border-[var(--t-border)] px-3 py-2 text-sm font-semibold text-[var(--t-text-2)] hover:bg-[var(--t-surface-2)]"
        >
          <Settings2 className="h-4 w-4" /> Configurar
        </button>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex h-60 items-center justify-center">
      <span className="block h-7 w-7 animate-spin rounded-full border-4 border-[#FF6A1A] border-t-transparent" />
    </div>
  );
}
