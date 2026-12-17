import { AlertTriangle, Check, CircleX, WifiOff } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { usePayment } from '../hooks/usePayment';
import { usePaymentStore } from '../store/paymentStore';
import { formatDateTime, formatMoney } from '../utils/formatters';
import { ConfirmDialog } from './ConfirmDialog';

interface StatusScreenProps {
  onNewPayment: () => void;
  onDone: () => void;
}

export function StatusScreen({ onNewPayment, onDone }: StatusScreenProps) {
  const status = usePaymentStore((state) => state.status);
  const result = usePaymentStore((state) => state.result);
  const selectTransaction = usePaymentStore((state) => state.selectTransaction);
  const { retry, canRetry } = usePayment();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const messageId = useId();
  const [confirmNew, setConfirmNew] = useState(false);
  const closeConfirm = useCallback(() => setConfirmNew(false), []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [result?.kind, result?.attempt, status]);

  if (!result || (status !== 'success' && status !== 'failed' && status !== 'timeout')) {
    return null;
  }

  const isSuccess = result.kind === 'success';
  const isTimeout = result.kind === 'timeout';
  const isNetwork = result.kind === 'network';

  const heading = isSuccess
    ? 'Payment Successful!'
    : isTimeout
      ? 'Payment Taking Longer Than Expected'
      : isNetwork
        ? 'Connection Problem'
        : 'Payment Failed';

  const message = isSuccess
    ? 'Your payment has been processed successfully.'
    : isTimeout
      ? result.reason
      : isNetwork
        ? result.reason
        : result.reason;

  const Icon = isSuccess ? Check : isTimeout ? AlertTriangle : isNetwork ? WifiOff : CircleX;
  const iconClass = isSuccess
    ? 'bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-[0_12px_30px_rgba(22,163,74,0.28)] ring-8 ring-emerald-50'
    : isTimeout
      ? 'bg-amber-50 text-[#D97706]'
      : 'bg-red-50 text-[#DC2626]';

  const viewTransaction = () => {
    selectTransaction(result.transactionId);
  };

  const requestNewPayment = () => {
    if (canRetry) {
      setConfirmNew(true);
      return;
    }
    onNewPayment();
  };

  return (
    <div
      className={
        isSuccess
          ? 'fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4'
          : ''
      }
    >
      <section
        role={isSuccess ? 'dialog' : undefined}
        aria-modal={isSuccess ? true : undefined}
        aria-labelledby={isSuccess ? headingId : undefined}
        aria-describedby={isSuccess ? messageId : undefined}
        aria-live={isSuccess ? undefined : 'polite'}
        className="payflow-in payflow-glass max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-[2rem] p-6 sm:p-8"
      >
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full ${iconClass} ${
            isSuccess ? 'mx-auto' : ''
          }`}
        >
          <Icon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className={`mt-5 text-2xl font-semibold tracking-tight text-[#0F172A] outline-none ${
            isSuccess ? 'text-center' : ''
          }`}
        >
          {heading}
        </h2>
        {message ? (
          <p
            id={messageId}
            className={`mt-2 text-sm leading-6 text-[#64748B] ${isSuccess ? 'text-center' : ''}`}
          >
            {message}
          </p>
        ) : null}

        <dl className="mt-6 space-y-3 rounded-2xl bg-slate-50/90 p-4 text-sm ring-1 ring-slate-100">
          {isSuccess ? (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#64748B]">Amount paid</dt>
              <dd className="font-semibold text-[#0F172A]">
                {formatMoney(result.amount, result.currency)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-start justify-between gap-4">
            <dt className="text-[#64748B]">Transaction ID</dt>
            <dd className="max-w-[14rem] text-right font-mono text-xs break-all text-[#0F172A]">
              {result.transactionId}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[#64748B]">Date and time</dt>
            <dd className="text-right font-medium text-[#0F172A]">
              {formatDateTime(result.processedAt)}
            </dd>
          </div>
        </dl>

        {!isSuccess && !canRetry ? (
          <p className="mt-4 text-sm font-medium text-[#DC2626]">
            This payment cannot be retried. Start a new payment to continue.
          </p>
        ) : null}
        {!isSuccess && canRetry ? (
          <p className="mt-4 text-sm text-[#64748B]">
            You can retry this payment. Retries reuse this transaction ID.
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3">
          {isSuccess ? (
            <>
              <button
                type="button"
                onClick={onDone}
                className="h-12 rounded-2xl bg-gradient-to-r from-teal-700 to-teal-500 text-sm font-bold text-white shadow-[0_10px_24px_rgba(13,116,110,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(13,116,110,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                Done
              </button>
              <button
                type="button"
                onClick={viewTransaction}
                className="h-12 rounded-2xl border border-slate-200 bg-white/70 text-sm font-bold text-slate-700 transition hover:border-teal-200 hover:bg-teal-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                View Transaction
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={retry}
                disabled={!canRetry}
                className="h-12 rounded-2xl bg-gradient-to-r from-teal-700 to-teal-500 text-sm font-bold text-white shadow-[0_10px_24px_rgba(13,116,110,0.22)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={requestNewPayment}
                className="h-12 rounded-2xl border border-slate-200 bg-white/70 text-sm font-bold text-slate-700 transition hover:border-teal-200 hover:bg-teal-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                Make Another Payment
              </button>
            </>
          )}
        </div>

        {confirmNew ? (
          <ConfirmDialog
            title="Start a new payment?"
            message="This transaction will stay in your history. A new payment uses a new transaction ID, so this one can no longer be retried."
            confirmLabel="Start new payment"
            cancelLabel="Keep this transaction"
            onClose={closeConfirm}
            onConfirm={() => {
              setConfirmNew(false);
              onNewPayment();
            }}
          />
        ) : null}
      </section>
    </div>
  );
}
