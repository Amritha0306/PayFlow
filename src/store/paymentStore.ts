import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  PaymentResult,
  PaymentStatus,
  ToastMessage,
  Transaction,
  TransactionStatus,
} from '../types/payment';
import {
  CANCELLED_MESSAGE,
  sanitizeHistory,
  upsertTransaction,
} from '../utils/transactionUtils';

interface BeginAttemptInput {
  id: string;
  amount: number;
  currency: Transaction['currency'];
  cardType: Transaction['cardType'];
  last4: string;
  attemptCount: number;
  timestamp: string;
}

interface CompleteAttemptInput {
  id: string;
  outcome: PaymentResult['kind'];
  processedAt: string;
  reason?: string;
}

interface PaymentStore {
  status: PaymentStatus;
  history: Transaction[];
  currentTransactionId: string | null;
  attempt: number;
  result: PaymentResult | null;
  errorMessage: string | null;
  selectedTransactionId: string | null;
  hasHydrated: boolean;
  toast: ToastMessage | null;
  beginAttempt: (input: BeginAttemptInput) => void;
  completeAttempt: (input: CompleteAttemptInput) => void;
  cancelAttempt: () => void;
  resetFlow: () => void;
  selectTransaction: (id: string | null) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: () => void;
}

let toastId = 0;
let finishHydration: (error?: unknown) => void;

function paymentStatusFor(outcome: PaymentResult['kind']): PaymentStatus {
  if (outcome === 'success') return 'success';
  if (outcome === 'timeout') return 'timeout';
  return 'failed';
}

function transactionStatusFor(outcome: PaymentResult['kind']): TransactionStatus {
  if (outcome === 'success') return 'success';
  if (outcome === 'timeout') return 'timeout';
  return 'failed';
}

export const usePaymentStore = create<PaymentStore>()(
  persist(
    (set, get) => {
      finishHydration = (error) => {
        if (error) {
          console.error('Failed to restore saved transactions.', error);
          set({ hasHydrated: true, history: [] });
          return;
        }
        set({
          hasHydrated: true,
          history: sanitizeHistory(get().history),
        });
      };

      return {
        status: 'idle',
        history: [],
        currentTransactionId: null,
        attempt: 0,
        result: null,
        errorMessage: null,
        selectedTransactionId: null,
        hasHydrated: false,
        toast: null,

        beginAttempt: (input) => {
          if (get().status === 'processing') return;
          const transaction: Transaction = {
            id: input.id,
            amount: input.amount,
            currency: input.currency,
            cardType: input.cardType,
            last4: input.last4,
            status: 'processing',
            timestamp: input.timestamp,
            attemptCount: input.attemptCount,
          };
          set({
            status: 'processing',
            currentTransactionId: input.id,
            attempt: input.attemptCount,
            result: null,
            errorMessage: null,
            history: upsertTransaction(get().history, transaction),
          });
        },

        completeAttempt: (input) => {
          const state = get();
          if (state.status !== 'processing' || state.currentTransactionId !== input.id) return;
          const existing = state.history.find((item) => item.id === input.id);
          if (!existing) return;

          const reason = input.outcome === 'success' ? undefined : input.reason;
          const transaction: Transaction = {
            id: existing.id,
            amount: existing.amount,
            currency: existing.currency,
            cardType: existing.cardType,
            last4: existing.last4,
            status: transactionStatusFor(input.outcome),
            timestamp: input.processedAt,
            attemptCount: state.attempt,
            ...(reason ? { failureReason: reason } : {}),
          };

          set({
            status: paymentStatusFor(input.outcome),
            result: {
              transactionId: input.id,
              amount: existing.amount,
              currency: existing.currency,
              processedAt: input.processedAt,
              attempt: state.attempt,
              kind: input.outcome,
              ...(reason ? { reason } : {}),
            },
            errorMessage: reason ?? null,
            history: upsertTransaction(state.history, transaction),
          });
        },

        cancelAttempt: () => {
          const state = get();
          const id = state.currentTransactionId;
          const existing = id ? state.history.find((item) => item.id === id) : undefined;
          const history =
            existing && id
              ? upsertTransaction(state.history, {
                  ...existing,
                  status: 'failed',
                  timestamp: new Date().toISOString(),
                  attemptCount: Math.max(1, state.attempt),
                  failureReason: CANCELLED_MESSAGE,
                })
              : state.history;

          set({
            history,
            status: 'idle',
            currentTransactionId: null,
            attempt: 0,
            result: null,
            errorMessage: null,
          });
        },

        resetFlow: () => {
          set({
            status: 'idle',
            currentTransactionId: null,
            attempt: 0,
            result: null,
            errorMessage: null,
          });
        },

        selectTransaction: (id) => set({ selectedTransactionId: id }),

        showToast: (toast) => {
          toastId += 1;
          set({ toast: { ...toast, id: toastId } });
        },

        dismissToast: () => set({ toast: null }),
      };
    },
    {
      name: 'payflow-transactions',
      version: 1,
      partialize: (state) => ({ history: state.history }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as { history?: unknown } | undefined;
        return {
          ...currentState,
          history: sanitizeHistory(persisted?.history),
        };
      },
      onRehydrateStorage: () => (_state, error) => finishHydration(error),
    },
  ),
);
