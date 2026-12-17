import type { PaymentFormValues, StoredCardNetwork } from '../types/payment';
import { digitsOnly } from '../utils/cardUtils';
import { isPaymentCancellation, processPayment } from '../services/mockGateway';
import { usePaymentStore } from '../store/paymentStore';
import { MAX_ATTEMPTS, NETWORK_MESSAGE, TIMEOUT_MESSAGE } from '../utils/transactionUtils';
import { validateForm } from '../utils/validation';

export const CLIENT_TIMEOUT_MS = 6000;

interface PaymentDraft {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: PaymentFormValues['currency'];
  cardType: StoredCardNetwork;
  last4: string;
}

let controller: AbortController | null = null;
let abortIntent: 'timeout' | 'cancel' = 'timeout';
let draft: PaymentDraft | null = null;
let lock = false;

function clearDraft() {
  draft = null;
}

function readAbortIntent(): 'timeout' | 'cancel' {
  return abortIntent;
}

async function execute(nextDraft: PaymentDraft, attemptNumber: number) {
  const store = usePaymentStore.getState();
  const localController = new AbortController();
  controller = localController;
  abortIntent = 'timeout';
  const timer = window.setTimeout(() => {
    if (abortIntent !== 'cancel') abortIntent = 'timeout';
    localController.abort();
  }, CLIENT_TIMEOUT_MS);

  store.beginAttempt({
    id: nextDraft.transactionId,
    amount: nextDraft.amount,
    currency: nextDraft.currency,
    cardType: nextDraft.cardType,
    last4: nextDraft.last4,
    attemptCount: attemptNumber,
    timestamp: new Date().toISOString(),
  });
  store.showToast({
    message: 'Processing payment.',
    tone: 'info',
  });

  try {
    const result = await processPayment(
      {
        transactionId: nextDraft.transactionId,
        cardholderName: nextDraft.cardholderName,
        cardNumber: nextDraft.cardNumber,
        expiry: nextDraft.expiry,
        cvv: nextDraft.cvv,
        amount: nextDraft.amount,
        currency: nextDraft.currency,
        cardType: nextDraft.cardType,
        attempt: attemptNumber,
      },
      localController.signal,
    );

    if (result.outcome === 'success') {
      clearDraft();
      usePaymentStore.getState().completeAttempt({
        id: nextDraft.transactionId,
        outcome: 'success',
        processedAt: result.processedAt,
      });
      usePaymentStore.getState().showToast({ message: 'Payment successful.', tone: 'success' });
      return;
    }

    if (result.outcome === 'failed') {
      usePaymentStore.getState().completeAttempt({
        id: nextDraft.transactionId,
        outcome: 'failed',
        processedAt: result.processedAt,
        reason: result.reason,
      });
      usePaymentStore.getState().showToast({ message: result.reason, tone: 'error' });
      return;
    }

    usePaymentStore.getState().completeAttempt({
      id: nextDraft.transactionId,
      outcome: 'timeout',
      processedAt: result.processedAt,
      reason: result.reason || TIMEOUT_MESSAGE,
    });
    usePaymentStore.getState().showToast({ message: 'The payment timed out.', tone: 'warning' });
  } catch (error) {
    const processedAt = new Date().toISOString();
    if (isPaymentCancellation(error) && readAbortIntent() === 'cancel') {
      clearDraft();
      usePaymentStore.getState().cancelAttempt();
      usePaymentStore.getState().showToast({
        message: 'Payment cancelled.',
        tone: 'info',
      });
      return;
    }
    if (isPaymentCancellation(error)) {
      usePaymentStore.getState().completeAttempt({
        id: nextDraft.transactionId,
        outcome: 'timeout',
        processedAt,
        reason: TIMEOUT_MESSAGE,
      });
      usePaymentStore.getState().showToast({ message: 'The payment timed out.', tone: 'warning' });
      return;
    }

    usePaymentStore.getState().completeAttempt({
      id: nextDraft.transactionId,
      outcome: 'network',
      processedAt,
      reason: NETWORK_MESSAGE,
    });
    usePaymentStore.getState().showToast({ message: NETWORK_MESSAGE, tone: 'error' });
  } finally {
    window.clearTimeout(timer);
    if (controller === localController) controller = null;
    lock = false;
  }
}

export function usePayment() {
  const status = usePaymentStore((state) => state.status);
  const attempt = usePaymentStore((state) => state.attempt);
  const currentTransactionId = usePaymentStore((state) => state.currentTransactionId);

  const start = (values: PaymentFormValues, cardType: StoredCardNetwork) => {
    if (lock || usePaymentStore.getState().status === 'processing') return;
    if (Object.keys(validateForm(values)).length > 0) return;

    const cardNumber = digitsOnly(values.cardNumber);
    if (!cardNumber) return;

    let transactionId: string;
    try {
      transactionId = crypto.randomUUID();
    } catch {
      usePaymentStore.getState().showToast({
        message: 'Could not start the payment. Please try again.',
        tone: 'error',
      });
      return;
    }

    lock = true;
    draft = {
      transactionId,
      cardholderName: values.cardholderName.trim(),
      cardNumber,
      expiry: values.expiry,
      cvv: values.cvv,
      amount: Number(values.amount),
      currency: values.currency,
      cardType,
      last4: cardNumber.slice(-4),
    };
    void execute(draft, 1);
  };

  const retry = () => {
    const state = usePaymentStore.getState();
    if (lock || state.status === 'processing' || !draft) return;
    if (state.status !== 'failed' && state.status !== 'timeout') return;
    if (state.attempt >= MAX_ATTEMPTS) return;
    if (!state.currentTransactionId || draft.transactionId !== state.currentTransactionId) return;

    lock = true;
    void execute(draft, state.attempt + 1);
  };

  const cancel = () => {
    if (!controller || usePaymentStore.getState().status !== 'processing') return;
    abortIntent = 'cancel';
    controller.abort();
  };

  const startNew = () => {
    if (usePaymentStore.getState().status === 'processing') return;
    clearDraft();
    usePaymentStore.getState().resetFlow();
    usePaymentStore.getState().showToast({
      message: 'Ready for a new payment.',
      tone: 'info',
    });
  };

  const canRetry =
    (status === 'failed' || status === 'timeout') &&
    attempt > 0 &&
    attempt < MAX_ATTEMPTS &&
    currentTransactionId !== null;

  return { start, retry, cancel, startNew, canRetry };
}
