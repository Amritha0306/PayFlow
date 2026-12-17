import { Calendar, CreditCard, Lock, UserRound, Wallet } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { usePayment } from '../hooks/usePayment';
import { usePaymentStore } from '../store/paymentStore';
import type { FieldErrors, PaymentField, PaymentFormValues, StoredCardNetwork, TouchedMap } from '../types/payment';
import { currencySymbol } from '../utils/formatters';
import { CardInput } from './CardInput';
import { ConfirmDialog } from './ConfirmDialog';
import { CurrencySelector } from './CurrencySelector';
import { textInputClass } from './inputClass';
import { LoadingIndicator } from './LoadingIndicator';

interface PaymentFormProps {
  values: PaymentFormValues;
  errors: FieldErrors;
  touched: TouchedMap;
  isValid: boolean;
  resetCount: number;
  onChange: (field: PaymentField, value: string) => void;
  onBlur: (field: PaymentField) => void;
  onValidate: () => boolean;
  cardType: StoredCardNetwork;
}

export function PaymentForm({
  values,
  errors,
  touched,
  isValid,
  resetCount,
  onChange,
  onBlur,
  onValidate,
  cardType,
}: PaymentFormProps) {
  const baseId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const closeCancel = useCallback(() => setConfirmCancel(false), []);
  const { start, cancel } = usePayment();
  const status = usePaymentStore((state) => state.status);
  const processing = status === 'processing';

  useEffect(() => {
    if (resetCount > 0) nameRef.current?.focus();
  }, [resetCount]);

  const messageFor = (field: PaymentField) => (touched[field] ? errors[field] : undefined);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (processing) return;
    if (!onValidate()) {
      nameRef.current?.focus();
      return;
    }
    start(values, cardType);
  };

  return (
    <form
      noValidate
      autoComplete="off"
      aria-busy={processing}
      onSubmit={handleSubmit}
      className="payflow-glass rounded-[1.75rem] p-5 sm:p-7"
    >
      <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
          <CreditCard className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="payflow-eyebrow !text-[0.62rem]">Payment details</p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-950">Card information</h2>
        </div>
        <span className="ml-auto hidden rounded-full bg-orange-50 px-3 py-1 text-[0.68rem] font-bold text-orange-800 ring-1 ring-orange-100 sm:inline-flex">
          CARD PAYMENT
        </span>
      </div>
      <p className="-mt-2 mb-5 text-sm text-slate-500">
        The card you selected is shown beside this form.
      </p>

      <fieldset disabled={processing} className="min-w-0 space-y-4 border-0 p-0">
        <div>
          <label
            htmlFor={`${baseId}-name`}
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Cardholder Name
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
            <input
              ref={nameRef}
              id={`${baseId}-name`}
              value={values.cardholderName}
              placeholder="Ada Lovelace"
              autoComplete="off"
              aria-invalid={messageFor('cardholderName') ? true : undefined}
              aria-describedby={messageFor('cardholderName') ? `${baseId}-name-error` : undefined}
              onBlur={() => onBlur('cardholderName')}
              onChange={(event) => onChange('cardholderName', event.target.value)}
              className={`${textInputClass(Boolean(messageFor('cardholderName')))} pr-3 pl-10`}
            />
          </div>
          {messageFor('cardholderName') ? (
            <p id={`${baseId}-name-error`} className="mt-1.5 text-sm text-[#DC2626]">
              {messageFor('cardholderName')}
            </p>
          ) : null}
        </div>

        <CardInput
          id={`${baseId}-number`}
          value={values.cardNumber}
          disabled={processing}
          error={messageFor('cardNumber')}
          onBlur={() => onBlur('cardNumber')}
          onChange={(value) => onChange('cardNumber', value)}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${baseId}-expiry`} className="mb-1.5 block text-sm font-semibold text-slate-700">
              Expiry Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id={`${baseId}-expiry`}
                value={values.expiry}
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                placeholder="MM/YY"
                aria-invalid={messageFor('expiry') ? true : undefined}
                aria-describedby={messageFor('expiry') ? `${baseId}-expiry-error` : undefined}
                onBlur={() => onBlur('expiry')}
                onChange={(event) => onChange('expiry', event.target.value)}
                className={`${textInputClass(Boolean(messageFor('expiry')))} pr-3 pl-10`}
              />
            </div>
            {messageFor('expiry') ? (
              <p id={`${baseId}-expiry-error`} className="mt-1.5 text-sm text-[#DC2626]">
                {messageFor('expiry')}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${baseId}-cvv`} className="mb-1.5 block text-sm font-semibold text-slate-700">
              CVV
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id={`${baseId}-cvv`}
                value={values.cvv}
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                maxLength={3}
                placeholder="123"
                aria-invalid={messageFor('cvv') ? true : undefined}
                aria-describedby={messageFor('cvv') ? `${baseId}-cvv-error` : `${baseId}-cvv-hint`}
                onBlur={() => onBlur('cvv')}
                onChange={(event) => onChange('cvv', event.target.value)}
                className={`${textInputClass(Boolean(messageFor('cvv')))} pr-3 pl-10`}
              />
            </div>
            <p id={`${baseId}-cvv-hint`} className="mt-1.5 text-sm text-[#64748B]">
              Security code on the card.
            </p>
            {messageFor('cvv') ? (
              <p id={`${baseId}-cvv-error`} className="mt-1 text-sm text-[#DC2626]">
                {messageFor('cvv')}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
          <div>
            <label htmlFor={`${baseId}-amount`} className="mb-1.5 block text-sm font-semibold text-slate-700">
              Amount
            </label>
            <div className="relative">
              <Wallet className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <span className="pointer-events-none absolute top-1/2 left-9 -translate-y-1/2 text-sm text-[#64748B]">
                {currencySymbol(values.currency)}
              </span>
              <input
                id={`${baseId}-amount`}
                value={values.amount}
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                placeholder="0.00"
                aria-invalid={messageFor('amount') ? true : undefined}
                aria-describedby={messageFor('amount') ? `${baseId}-amount-error` : undefined}
                onBlur={() => onBlur('amount')}
                onChange={(event) => onChange('amount', event.target.value)}
                className={`${textInputClass(Boolean(messageFor('amount')))} pr-3 pl-14`}
              />
            </div>
            {messageFor('amount') ? (
              <p id={`${baseId}-amount-error`} className="mt-1.5 text-sm text-[#DC2626]">
                {messageFor('amount')}
              </p>
            ) : null}
          </div>
          <CurrencySelector
            id={`${baseId}-currency`}
            value={values.currency}
            disabled={processing}
            error={messageFor('currency')}
            onBlur={() => onBlur('currency')}
            onChange={(value) => onChange('currency', value)}
          />
        </div>
      </fieldset>

      <div className="mt-6 space-y-3">
        {processing ? (
          <LoadingIndicator />
        ) : (
          <button
            type="submit"
            disabled={!isValid}
            className="h-12 w-full rounded-2xl bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#128C82] text-sm font-bold text-white shadow-[0_10px_24px_rgba(13,116,110,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(13,116,110,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
          >
            Pay Now
          </button>
        )}

        {!processing && !isValid ? (
          <p className="text-center text-sm text-slate-500">Enter valid payment details to continue.</p>
        ) : null}

        {processing ? (
          <button
            type="button"
            onClick={() => setConfirmCancel(true)}
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white/70 text-sm font-semibold text-slate-700 transition hover:border-teal-200 hover:bg-teal-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            Cancel payment
          </button>
        ) : null}
      </div>

      {confirmCancel ? (
        <ConfirmDialog
          title="Cancel this payment?"
          message="The in-progress request will be stopped. The details you entered will stay filled in so you can start a new payment."
          confirmLabel="Cancel payment"
          cancelLabel="Keep processing"
          onClose={closeCancel}
          onConfirm={() => {
            setConfirmCancel(false);
            cancel();
          }}
        />
      ) : null}
    </form>
  );
}
