import {
  arrayUnion, collection, doc, getDocs, limit, orderBy, query, runTransaction, where,
} from 'firebase/firestore';

import { db } from '@/lib/firebase/config';
import type { CashActor, CashMovement, CashRegisterState, CashSession } from '@/types';

import { cashDifference, createCashId } from '../helpers/cash-register.helpers';
import type { CloseSessionInput, MovementInput, OpenSessionInput } from '../types/cash-register.types';

export class CashRegisterError extends Error {}

export function cashSessionsRef(restaurantId: string) {
  return collection(db, 'restaurants', restaurantId, 'cashSessions');
}

export function cashStateRef(restaurantId: string) {
  return doc(db, 'restaurants', restaurantId, 'cashRegister', 'state');
}

/** Firestore no acepta undefined: los opcionales solo si tienen valor. */
function actor(user: CashActor): CashActor {
  return { uid: user.uid, ...(user.name ? { name: user.name } : {}) };
}

export const cashRegisterService = {
  /**
   * Abre un turno. El candado (`cashRegister/state`) se lee y escribe en la misma transacción:
   * dos tablets abriendo a la vez no crean dos cajas abiertas.
   */
  async open(restaurantId: string, by: CashActor, input: OpenSessionInput): Promise<string> {
    return runTransaction(db, async (tx) => {
      const stateSnap = await tx.get(cashStateRef(restaurantId));
      const state = stateSnap.data() as CashRegisterState | undefined;
      if (state?.openSessionId) throw new CashRegisterError('Ya hay una caja abierta. Recarga la página.');

      const now = new Date().toISOString();
      const ref = doc(cashSessionsRef(restaurantId));
      const session: CashSession = {
        id: ref.id,
        restaurantId,
        status: 'open',
        openedAt: now,
        openedBy: actor(by),
        openingCash: Math.max(0, Math.round(input.openingCash)),
        ...(input.openingNote?.trim() ? { openingNote: input.openingNote.trim() } : {}),
        movements: [],
        updatedAt: now,
      };
      tx.set(ref, session);
      tx.set(cashStateRef(restaurantId), { openSessionId: ref.id, updatedAt: now } satisfies CashRegisterState);
      return ref.id;
    });
  },

  /** Entrada o salida de efectivo. arrayUnion: dos registros seguidos no se pisan. */
  async addMovement(restaurantId: string, sessionId: string, by: CashActor, input: MovementInput): Promise<void> {
    const now = new Date().toISOString();
    const movement: CashMovement = {
      id: createCashId('mov'),
      type: input.type,
      amount: Math.round(input.amount),
      reason: input.reason.trim(),
      at: now,
      by: actor(by),
    };
    await runTransaction(db, async (tx) => {
      const ref = doc(cashSessionsRef(restaurantId), sessionId);
      const snap = await tx.get(ref);
      if ((snap.data() as CashSession | undefined)?.status !== 'open') {
        throw new CashRegisterError('La caja ya se cerró.');
      }
      tx.update(ref, { movements: arrayUnion(movement), updatedAt: now });
    });
  },

  /** Cierra el turno con el conteo y la foto de los totales, y libera el candado. */
  async close(restaurantId: string, by: CashActor, input: CloseSessionInput): Promise<void> {
    const { session, countedCash, summary, closingNote, denominations } = input;
    await runTransaction(db, async (tx) => {
      const ref = doc(cashSessionsRef(restaurantId), session.id);
      const snap = await tx.get(ref);
      if ((snap.data() as CashSession | undefined)?.status !== 'open') {
        throw new CashRegisterError('Esta caja ya fue cerrada por otra persona.');
      }
      const now = new Date().toISOString();
      tx.update(ref, {
        status: 'closed',
        closedAt: now,
        closedBy: actor(by),
        countedCash,
        difference: cashDifference(countedCash, summary.expectedCash),
        summary,
        ...(closingNote?.trim() ? { closingNote: closingNote.trim() } : {}),
        ...(denominations ? { denominations } : {}),
        updatedAt: now,
      });
      tx.set(cashStateRef(restaurantId), { openSessionId: null, updatedAt: now } satisfies CashRegisterState);
    });
  },

  /** Últimos turnos cerrados (historial). */
  async listClosed(restaurantId: string, max = 30): Promise<CashSession[]> {
    const q = query(
      cashSessionsRef(restaurantId),
      where('status', '==', 'closed'),
      orderBy('closedAt', 'desc'),
      limit(max),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as CashSession);
  },
};
