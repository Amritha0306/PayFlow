import { Copy, ReceiptText, X } from 'lucide-react';
import { useCallback } from 'react';
import { useDialogBehavior } from '../hooks/useDialogBehavior';
import { usePaymentStore } from '../store/paymentStore';
import type { Transaction } from '../types/payment';
import { formatDateTime, formatMoney } from '../utils/formatters';
import { paymentMethodLabel } from '../utils/transactionUtils';
import { StatusBadge } from './StatusBadge';

export function TransactionDetails() {
  const selectedId = usePaymentStore((state) => state.selectedTransactionId);
  const history = usePaymentStore((state) => state.history);
  const transaction = history.find((item) => item.id === selectedId);
  if (!transaction) return null;
  return <TransactionDialog transaction={transaction} />;
}

function TransactionDialog({ transaction }: { transaction: Transaction }) {
  const selectTransaction = usePaymentStore((state) => state.selectTransaction);
  const showToast = usePaymentStore((state) => state.showToast);
  const close = useCallback(() => selectTransaction(null), [selectTransaction]);
  const dialogRef = useDialogBehavior(close);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(transaction.id);
      showToast({ message: 'Transaction ID copied.', tone: 'info' });
    } catch {
      showToast({ message: 'Could not copy the transaction ID.', tone: 'error' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-4 backdrop-blur-sm sm:items-center"
      onClick={close}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-details-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="payflow-in payflow-glass max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] p-6 shadow-[0_24px_70px_rgba(15,23,42,0.2)] outline-none sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-orange-50 text-teal-800 ring-1 ring-teal-100">
              <ReceiptText className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id="transaction-details-title" className="text-xl font-bold tracking-tight text-slate-950">
              Transaction receipt
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Receipt metadata only. The card number is not stored.
            </p>
          </div>
          <button
            type="button"
            data-autofocus="true"
            onClick={close}
            aria-label="Close transaction details"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-500 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-teal-50 to-orange-50/70 p-4 ring-1 ring-teal-100/70">
          <p className="text-2xl font-extrabold tracking-tight text-slate-950">
            {formatMoney(transaction.amount, transaction.currency)}
          </p>
          <StatusBadge status={transaction.status} />
        </div>

        <dl className="mt-5 space-y-4 rounded-2xl border border-slate-100 bg-white/60 p-4 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="text-slate-500">Transaction ID</dt>
            <dd className="max-w-[16rem] text-right font-mono text-xs break-all text-slate-800">
              {transaction.id}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Payment method</dt>
            <dd className="font-semibold text-slate-800">
              {paymentMethodLabel(transaction.cardType, transaction.last4)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Date & time</dt>
            <dd className="font-semibold text-slate-800">{formatDateTime(transaction.timestamp)}</dd>
          </div>
          {transaction.failureReason ? (
            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Reason</dt>
              <dd className="max-w-[16rem] text-right font-medium text-slate-800">
                {transaction.failureReason}
              </dd>
            </div>
          ) : null}
        </dl>

        <button
          type="button"
          onClick={() => void copyId()}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white/75 px-4 text-sm font-bold text-slate-700 transition hover:border-teal-200 hover:bg-teal-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy transaction ID
        </button>
      </div>
    </div>
  );
}
