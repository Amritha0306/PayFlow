import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { PaymentFormValues, StoredCardNetwork } from '../types/payment';
import { networkLabel } from '../utils/cardUtils';
import { formatMoney } from '../utils/formatters';
import { validateField } from '../utils/validation';
import { PaymentCard } from './PaymentCard';

interface CardPreviewProps {
  network: StoredCardNetwork;
  values: PaymentFormValues;
  onChangeCard: () => void;
}

export function CardPreview({ network, values, onChangeCard }: CardPreviewProps) {
  const amountError = validateField('amount', values);
  const amountLabel = amountError ? '—' : formatMoney(Number(values.amount), values.currency);

  return (
    <div className="space-y-5 lg:sticky lg:top-28">
      <PaymentCard
        network={network}
        number={values.cardNumber}
        name={values.cardholderName}
        expiry={values.expiry}
      />
      <section className="payflow-glass rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-bold text-slate-900">Payment summary</h2>
          </div>
          <button
            type="button"
            onClick={onChangeCard}
            className="rounded-lg px-2 py-1 text-xs font-bold text-teal-700 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            Change card
          </button>
        </div>
        <dl className="mt-4 space-y-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Amount</dt>
            <dd className="font-bold text-slate-900">{amountLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Card</dt>
            <dd className="font-semibold text-slate-800">{networkLabel(network)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Merchant</dt>
            <dd className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              PayFlow <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </dd>
          </div>
        </dl>
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-teal-50/80 px-3 py-2.5 text-xs font-medium text-teal-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          Only receipt details are saved to payment history.
        </div>
      </section>
    </div>
  );
}
