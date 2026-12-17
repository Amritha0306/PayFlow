import { useCallback, useMemo, useState } from 'react';
import type { PaymentField, PaymentFormValues, TouchedMap } from '../types/payment';
import { digitsOnly, formatExpiry, formatLooseCardNumber } from '../utils/cardUtils';
import { sanitizeAmount } from '../utils/formatters';
import { isFormValid, validateField, validateForm } from '../utils/validation';

export const INITIAL_PAYMENT_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

function applyField(
  current: PaymentFormValues,
  field: PaymentField,
  raw: string,
): PaymentFormValues {
  let value = raw;
  if (field === 'cardNumber') value = formatLooseCardNumber(raw);
  if (field === 'expiry') value = formatExpiry(raw);
  if (field === 'cardholderName') value = raw.slice(0, 40);
  if (field === 'amount') value = sanitizeAmount(raw);
  if (field === 'cvv') value = digitsOnly(raw).slice(0, 3);

  return { ...current, [field]: value };
}

export function usePaymentValidation() {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_PAYMENT_VALUES);
  const [errors, setErrors] = useState<Partial<Record<PaymentField, string>>>({});
  const [touched, setTouched] = useState<TouchedMap>({});
  const [resetCount, setResetCount] = useState(0);

  const setField = useCallback(
    (field: PaymentField, raw: string) => {
      const next = applyField(values, field, raw);
      setValues(next);
      if (!touched[field] && !(field === 'cardNumber' && touched.cvv)) return;
      setErrors((existing) => ({
        ...existing,
        ...(touched[field] ? { [field]: validateField(field, next) } : {}),
        ...(touched.cvv && (field === 'cardNumber' || field === 'cvv')
          ? { cvv: validateField('cvv', next) }
          : {}),
      }));
    },
    [touched, values],
  );

  const blurField = useCallback(
    (field: PaymentField) => {
      const next =
        field === 'cardholderName'
          ? {
              ...values,
              cardholderName: values.cardholderName.replace(/\s+/g, ' ').trim(),
            }
          : values;
      setTouched((current) => ({ ...current, [field]: true }));
      if (next !== values) setValues(next);
      setErrors((existing) => ({
        ...existing,
        [field]: validateField(field, next),
      }));
    },
    [values],
  );

  const validateAll = useCallback(() => {
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched({
      cardholderName: true,
      cardNumber: true,
      expiry: true,
      cvv: true,
      amount: true,
      currency: true,
    });
    return Object.keys(nextErrors).length === 0;
  }, [values]);

  const reset = useCallback(() => {
    setValues(INITIAL_PAYMENT_VALUES);
    setErrors({});
    setTouched({});
    setResetCount((count) => count + 1);
  }, []);

  const isValid = useMemo(() => isFormValid(values), [values]);

  return {
    values,
    errors,
    touched,
    isValid,
    resetCount,
    setField,
    blurField,
    validateAll,
    reset,
  };
}
