import type { GatewayResult, PaymentPayload } from '../types/payment';
import { TIMEOUT_MESSAGE } from '../utils/transactionUtils';

export type SimulatedOutcome = 'success' | 'failed' | 'timeout' | 'network';

const FAILURE_REASONS = [
  'Insufficient funds.',
  'Card declined.',
  'Transaction rejected.',
] as const;

const DELAY_MS = {
  success: 2000,
  failed: 2000,
  timeout: 8000,
  network: 2000,
} as const;

const FORCE_STORAGE_KEY = 'payflow-force-outcome';

export class PaymentCancelledError extends Error {
  constructor() {
    super('The payment request was cancelled.');
    this.name = 'PaymentCancelledError';
  }
}

export class PaymentNetworkError extends Error {
  readonly userMessage = 'We could not reach the payment service. Please try again.';

  constructor() {
    super('The payment service could not be reached.');
    this.name = 'PaymentNetworkError';
  }
}

export function pickGatewayOutcome(random = Math.random()): Exclude<SimulatedOutcome, 'network'> {
  if (random < 0.6) return 'success';
  if (random < 0.85) return 'failed';
  return 'timeout';
}

export function readForcedOutcome(): SimulatedOutcome | null {
  const candidates: unknown[] = [];
  try {
    if (typeof sessionStorage !== 'undefined') {
      candidates.push(sessionStorage.getItem(FORCE_STORAGE_KEY));
    }
  } catch {
    // Storage can throw in private or blocked browser contexts.
  }
  candidates.push(
    (globalThis as { __PAYFLOW_FORCE_OUTCOME?: unknown }).__PAYFLOW_FORCE_OUTCOME,
  );

  for (const candidate of candidates) {
    if (
      candidate === 'success' ||
      candidate === 'failed' ||
      candidate === 'timeout' ||
      candidate === 'network'
    ) {
      return candidate;
    }
  }
  return null;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new PaymentCancelledError());
      return;
    }

    let settled = false;
    const cleanup = () => {
      signal.removeEventListener('abort', onAbort);
    };
    const finish = (settle: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      settle();
    };
    const onAbort = () => {
      finish(() => reject(new PaymentCancelledError()));
    };
    const timer = window.setTimeout(() => {
      finish(resolve);
    }, ms);

    signal.addEventListener('abort', onAbort);
    if (signal.aborted) onAbort();
  });
}

function failureReason(random = Math.random()): string {
  const index = Math.min(
    FAILURE_REASONS.length - 1,
    Math.floor(random * FAILURE_REASONS.length),
  );
  return FAILURE_REASONS[index] ?? FAILURE_REASONS[0];
}

export async function processPayment(
  payload: PaymentPayload,
  signal: AbortSignal,
): Promise<GatewayResult> {
  if (!payload.transactionId) {
    throw new PaymentNetworkError();
  }

  const outcome = readForcedOutcome() ?? pickGatewayOutcome();
  await wait(DELAY_MS[outcome], signal);

  const processedAt = new Date().toISOString();
  if (outcome === 'network') throw new PaymentNetworkError();
  if (outcome === 'failed') {
    return {
      outcome: 'failed',
      transactionId: payload.transactionId,
      reason: failureReason(),
      processedAt,
    };
  }
  if (outcome === 'timeout') {
    return {
      outcome: 'timeout',
      transactionId: payload.transactionId,
      reason: TIMEOUT_MESSAGE,
      processedAt,
    };
  }
  return {
    outcome: 'success',
    transactionId: payload.transactionId,
    processedAt,
  };
}

export function isPaymentCancellation(error: unknown): boolean {
  return (
    error instanceof PaymentCancelledError ||
    (error instanceof DOMException && error.name === 'AbortError')
  );
}
