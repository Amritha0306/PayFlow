import type { FieldErrors, PaymentField, PaymentFormValues } from '../types/payment';
import { digitsOnly } from './cardUtils';

const NAME_PATTERN = /^[\p{L}][\p{L} .'-]*$/u;

function validateCardholderName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter the cardholder name.';
  if (name.length < 3) return 'Name must be at least 3 characters.';
  if (!NAME_PATTERN.test(name)) return 'Use letters, spaces, apostrophes, or hyphens.';
  return undefined;
}

function validateCardNumber(value: string): string | undefined {
  const digits = digitsOnly(value);
  if (!digits) return 'Enter the card number.';
  if (digits.length !== 16) return 'Enter a 16-digit card number.';
  return undefined;
}

function validateExpiry(value: string): string | undefined {
  const digits = digitsOnly(value);
  if (!digits) return 'Enter the expiry date.';
  if (digits.length !== 4) return 'Enter the expiry date as MM/YY.';
  const month = Number(digits.slice(0, 2));
  if (month < 1 || month > 12) return 'Enter a valid expiry month.';
  const year = 2000 + Number(digits.slice(2));
  const now = new Date();
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
    return 'This card has expired.';
  }
  return undefined;
}

function validateCvv(values: PaymentFormValues): string | undefined {
  const digits = digitsOnly(values.cvv);
  if (!digits) return 'Enter the security code.';
  if (digits.length !== 3) {
    return 'Enter a valid 3-digit security code.';
  }
  return undefined;
}

function validateAmount(value: string): string | undefined {
  const amount = value.trim();
  if (!amount) return 'Enter an amount.';
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount)) {
    return 'Enter a valid amount, such as 499 or 499.50.';
  }
  if (!(Number(amount) > 0)) return 'Amount must be greater than zero.';
  return undefined;
}

export function validateField(
  field: PaymentField,
  values: PaymentFormValues,
): string | undefined {
  switch (field) {
    case 'cardholderName':
      return validateCardholderName(values.cardholderName);
    case 'cardNumber':
      return validateCardNumber(values.cardNumber);
    case 'expiry':
      return validateExpiry(values.expiry);
    case 'cvv':
      return validateCvv(values);
    case 'amount':
      return validateAmount(values.amount);
    case 'currency':
      return values.currency === 'INR' || values.currency === 'USD'
        ? undefined
        : 'Choose INR or USD.';
    default:
      return undefined;
  }
}

export function validateForm(values: PaymentFormValues): FieldErrors {
  const fields: PaymentField[] = [
    'cardholderName',
    'cardNumber',
    'expiry',
    'cvv',
    'amount',
    'currency',
  ];
  const errors: FieldErrors = {};
  for (const field of fields) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

export function isFormValid(values: PaymentFormValues): boolean {
  return Object.keys(validateForm(values)).length === 0;
}
