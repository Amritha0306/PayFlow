export type Currency = 'INR' | 'USD';

export type CardNetwork = 'rupay' | 'visa' | 'mastercard' | 'unknown';

export type StoredCardNetwork = Exclude<CardNetwork, 'unknown'>;

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type TransactionStatus = 'success' | 'failed' | 'timeout' | 'processing';

export type PaymentField = keyof PaymentFormValues;

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type FieldErrors = Partial<Record<PaymentField, string>>;

export type TouchedMap = Partial<Record<PaymentField, boolean>>;

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  cardType: StoredCardNetwork;
  attempt: number;
}

export interface GatewaySuccess {
  outcome: 'success';
  transactionId: string;
  processedAt: string;
}

export interface GatewayFailure {
  outcome: 'failed';
  transactionId: string;
  reason: string;
  processedAt: string;
}

export interface GatewayTimeout {
  outcome: 'timeout';
  transactionId: string;
  reason: string;
  processedAt: string;
}

export type GatewayResult = GatewaySuccess | GatewayFailure | GatewayTimeout;

export type ResultKind = 'success' | 'failed' | 'timeout' | 'network';

export interface PaymentResult {
  transactionId: string;
  amount: number;
  currency: Currency;
  processedAt: string;
  attempt: number;
  kind: ResultKind;
  reason?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  cardType: StoredCardNetwork;
  last4: string;
  status: TransactionStatus;
  timestamp: string;
  attemptCount: number;
  failureReason?: string;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error' | 'warning';
}

export function isCurrency(value: string): value is Currency {
  return value === 'INR' || value === 'USD';
}
