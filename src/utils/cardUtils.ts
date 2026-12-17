import type { CardNetwork, StoredCardNetwork } from '../types/payment';

export type PrefixKind = StoredCardNetwork | 'incomplete' | 'unsupported';

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function classifyPrefix(digits: string): PrefixKind {
  if (digits.length === 0) return 'incomplete';
  if (digits.startsWith('4')) return 'visa';

  if (
    digits.startsWith('60') ||
    digits.startsWith('508') ||
    digits.startsWith('81') ||
    digits.startsWith('82')
  ) {
    return 'rupay';
  }
  if (digits.startsWith('6521') || digits.startsWith('6522')) return 'rupay';
  if (
    digits === '6' ||
    digits === '65' ||
    digits === '652' ||
    digits === '5' ||
    digits === '50' ||
    digits === '8'
  ) {
    return 'incomplete';
  }

  if (/^5[1-5]/.test(digits)) return 'mastercard';

  if (digits.startsWith('2')) {
    if (digits.length < 4) {
      const low = Number(digits.padEnd(4, '0'));
      const high = Number(digits.padEnd(4, '9'));
      if (high < 2221 || low > 2720) return 'unsupported';
      return 'incomplete';
    }
    const bin = Number(digits.slice(0, 4));
    if (bin >= 2221 && bin <= 2720) return 'mastercard';
    return 'unsupported';
  }

  return 'unsupported';
}

export function detectCardNetwork(digits: string): CardNetwork {
  const kind = classifyPrefix(digits);
  if (kind === 'rupay' || kind === 'visa' || kind === 'mastercard') return kind;
  return 'unknown';
}

export function maxCardDigits(_digits: string): number {
  return 16;
}

export function acceptedLengths(network: CardNetwork): number[] {
  if (network === 'rupay') return [16];
  if (network === 'visa') return [13, 16, 19];
  if (network === 'mastercard') return [16, 19];
  return [];
}

export function formatLooseCardNumber(value: string): string {
  const digits = digitsOnly(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatCardNumber(value: string): string {
  const digits = digitsOnly(value).slice(0, maxCardDigits(digitsOnly(value)));
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function luhnCheck(digits: string): boolean {
  if (!/^\d+$/.test(digits) || digits.length < 13) return false;
  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let current = Number(digits[index]);
    if (doubleDigit) {
      current *= 2;
      if (current > 9) current -= 9;
    }
    sum += current;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}

export function expectedCvvLength(network: CardNetwork): number | null {
  if (network === 'rupay' || network === 'visa' || network === 'mastercard') return 3;
  return null;
}

export function networkLabel(network: CardNetwork): string {
  switch (network) {
    case 'rupay':
      return 'RuPay';
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    default:
      return 'Card';
  }
}

export function isStoredNetwork(network: CardNetwork): network is StoredCardNetwork {
  return network === 'rupay' || network === 'visa' || network === 'mastercard';
}

export function cardPlaceholder(_network: CardNetwork): string {
  return '•••• •••• •••• ••••';
}
