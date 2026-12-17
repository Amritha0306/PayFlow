import type {
  Currency,
  StoredCardNetwork,
  Transaction,
  TransactionStatus,
} from '../types/payment';
import { networkLabel } from './cardUtils';

export const MAX_ATTEMPTS = 3;

export const TIMEOUT_MESSAGE =
  'The payment request timed out before we received a response. No money was charged.';

export const NETWORK_MESSAGE =
  'We could not reach the payment service. Please try again.';

export const CANCELLED_MESSAGE = 'Payment cancelled before the gateway responded.';

const STATUSES = new Set<TransactionStatus>(['success', 'failed', 'timeout', 'processing']);
const CURRENCIES = new Set<Currency>(['INR', 'USD']);
const CARDS = new Set<StoredCardNetwork>(['rupay', 'visa', 'mastercard']);

function scrubReason(value: string): string {
  return value.replace(/\d{12,19}/g, '••••').slice(0, 180);
}

export function paymentMethodLabel(cardType: StoredCardNetwork, last4: string): string {
  return `${networkLabel(cardType)} •••• ${last4}`;
}

export function upsertTransaction(history: Transaction[], next: Transaction): Transaction[] {
  return [next, ...history.filter((item) => item.id !== next.id)];
}

function readTransaction(value: unknown): Transaction | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== 'string' || record.id.trim().length < 8) return null;
  if (typeof record.amount !== 'number' || !Number.isFinite(record.amount) || record.amount <= 0) {
    return null;
  }
  if (typeof record.currency !== 'string' || !CURRENCIES.has(record.currency as Currency)) return null;
  if (typeof record.cardType !== 'string' || !CARDS.has(record.cardType as StoredCardNetwork)) {
    return null;
  }
  if (typeof record.last4 !== 'string' || !/^\d{1,4}$/.test(record.last4)) return null;
  if (typeof record.status !== 'string' || !STATUSES.has(record.status as TransactionStatus)) {
    return null;
  }
  if (typeof record.timestamp !== 'string' || Number.isNaN(Date.parse(record.timestamp))) return null;
  if (typeof record.attemptCount !== 'number' || !Number.isInteger(record.attemptCount)) return null;

  const attemptCount = Math.min(MAX_ATTEMPTS, Math.max(1, record.attemptCount));
  let status = record.status as TransactionStatus;
  let failureReason =
    typeof record.failureReason === 'string' ? scrubReason(record.failureReason) : undefined;

  if (status === 'processing') {
    status = 'timeout';
    failureReason = 'Payment processing was interrupted before it finished.';
  }

  if (status === 'success') failureReason = undefined;

  return {
    id: record.id,
    amount: record.amount,
    currency: record.currency as Currency,
    cardType: record.cardType as StoredCardNetwork,
    last4: record.last4,
    status,
    timestamp: record.timestamp,
    attemptCount,
    ...(failureReason ? { failureReason } : {}),
  };
}

export function sanitizeHistory(input: unknown): Transaction[] {
  if (!Array.isArray(input)) return [];
  const byId = new Map<string, Transaction>();
  for (const item of input) {
    const transaction = readTransaction(item);
    if (!transaction) continue;
    const existing = byId.get(transaction.id);
    if (!existing || Date.parse(transaction.timestamp) > Date.parse(existing.timestamp)) {
      byId.set(transaction.id, transaction);
    }
  }
  return [...byId.values()].sort(
    (left, right) => Date.parse(right.timestamp) - Date.parse(left.timestamp),
  );
}
