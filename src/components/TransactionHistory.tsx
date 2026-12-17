import { ArrowUpRight, ReceiptText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePaymentStore } from '../store/paymentStore';
import type { TransactionStatus } from '../types/payment';
import { formatDateTime, formatMoney, shortenId } from '../utils/formatters';
import { paymentMethodLabel } from '../utils/transactionUtils';
import { StatusBadge } from './StatusBadge';

const FILTERS: { id: 'all' | TransactionStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'success', label: 'Success' },
  { id: 'failed', label: 'Failed' },
  { id: 'timeout', label: 'Timeout' },
  { id: 'processing', label: 'Processing' },
];

export function TransactionHistory() {
  const history = usePaymentStore((state) => state.history);
  const hasHydrated = usePaymentStore((state) => state.hasHydrated);
  const selectedId = usePaymentStore((state) => state.selectedTransactionId);
  const selectTransaction = usePaymentStore((state) => state.selectTransaction);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? history : history.filter((item) => item.status === filter)),
    [filter, history],
  );

  return (
    <section id="transactions" className="scroll-mt-24">
      <div className="mb-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="payflow-eyebrow !text-[0.62rem]">Payment history</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Recent transactions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Saved on this device. Newest activity appears first.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter transactions">
          {FILTERS.map((item) => {
            const count =
              item.id === 'all'
                ? history.length
                : history.filter((transaction) => transaction.status === item.id).length;
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(item.id)}
                className={`h-9 rounded-full px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
                  selected
                    ? 'bg-gradient-to-r from-teal-700 to-teal-500 text-white shadow-md shadow-teal-800/15'
                    : 'bg-white/80 text-slate-500 ring-1 ring-slate-200 hover:text-slate-900'
                }`}
              >
                {item.label}
                <span className={selected ? 'text-indigo-100' : 'text-[#94A3B8]'}> {count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!hasHydrated ? (
        <p className="rounded-2xl border border-slate-200 bg-white/80 px-5 py-8 text-sm text-slate-500">
          Loading saved transactions…
        </p>
      ) : history.length === 0 ? (
        <div className="rounded-[1.75rem] border border-dashed border-teal-200 bg-white/75 px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-teal-50 to-orange-50 text-teal-700 ring-1 ring-teal-100">
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-bold text-slate-900">No transactions yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Complete a payment to see it here. Only safe receipt details are saved.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white/80 px-5 py-8 text-sm text-slate-500">
          No transactions match this filter.
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((transaction) => {
            const selected = transaction.id === selectedId;
            return (
              <article
                key={transaction.id}
                className={`rounded-[1.5rem] border bg-white/85 p-4 shadow-[0_12px_32px_rgba(30,41,59,0.06)] backdrop-blur transition ${
                  selected ? 'border-teal-300 ring-2 ring-teal-100' : 'border-white hover:border-teal-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-slate-950">
                      {formatMoney(transaction.amount, transaction.currency)}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {paymentMethodLabel(transaction.cardType, transaction.last4)}
                    </p>
                  </div>
                  <StatusBadge status={transaction.status} />
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Transaction ID</dt>
                    <dd className="max-w-[60%] truncate text-right font-mono text-xs text-slate-800" title={transaction.id}>
                      {shortenId(transaction.id)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Date & Time</dt>
                    <dd className="text-right text-slate-800">{formatDateTime(transaction.timestamp)}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => selectTransaction(transaction.id)}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-teal-100 bg-teal-50/70 text-sm font-bold text-teal-800 transition hover:border-teal-200 hover:bg-teal-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                >
                  View details <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
