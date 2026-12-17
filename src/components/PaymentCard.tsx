import { Wifi } from 'lucide-react';
import type { StoredCardNetwork } from '../types/payment';
import { networkLabel } from '../utils/cardUtils';

export const CARD_CHOICES: { id: StoredCardNetwork; name: string }[] = [
  { id: 'rupay', name: 'RuPay' },
  { id: 'visa', name: 'Visa' },
  { id: 'mastercard', name: 'Mastercard' },
];

const SHELL: Record<StoredCardNetwork, string> = {
  rupay: 'bg-gradient-to-br from-[#123B70] via-[#174E86] to-[#071D3C]',
  visa: 'bg-gradient-to-br from-[#0B1F4D] via-[#233B80] to-[#11133C]',
  mastercard: 'bg-gradient-to-br from-[#171717] via-[#333333] to-[#111111]',
};

const WASH: Record<StoredCardNetwork, string> = {
  rupay: 'bg-[#F28C28]',
  visa: 'bg-[#4338CA]',
  mastercard: 'bg-[#EB001B]',
};

function Chip() {
  return (
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <rect x="1" y="1" width="44" height="32" rx="7" fill="#F3D48A" stroke="#C6A24A" />
      <path d="M1 12h44M1 22h44M17 1v32M29 1v32" stroke="#C6A24A" />
    </svg>
  );
}

function Brand({ network }: { network: StoredCardNetwork }) {
  if (network === 'mastercard') {
    return (
      <span className="relative inline-block h-8 w-12" aria-hidden="true">
        <span className="absolute top-0 left-0 h-8 w-8 rounded-full bg-[#EB001B]" />
        <span className="absolute top-0 right-0 h-8 w-8 rounded-full bg-[#F79E1B]" />
      </span>
    );
  }

  return (
    <span className="text-sm font-semibold tracking-[0.22em] text-white">
      {network === 'rupay' ? 'RuPay' : 'VISA'}
    </span>
  );
}

interface PaymentCardProps {
  network: StoredCardNetwork;
  number?: string;
  name?: string;
  expiry?: string;
  className?: string;
}

export function PaymentCard({ network, number, name, expiry, className = '' }: PaymentCardProps) {
  return (
    <div
      className={`relative aspect-[1.7/1] overflow-hidden rounded-[1.55rem] p-5 text-white shadow-[0_24px_50px_rgba(15,23,42,0.22)] ring-1 ring-white/15 sm:p-6 ${SHELL[network]} ${className}`}
    >
      <div className={`absolute -top-20 -right-14 h-52 w-52 rounded-full opacity-70 blur-[1px] ${WASH[network]}`} />
      <div className="absolute -bottom-24 -left-14 h-48 w-48 rounded-full border border-white/10 bg-white/5" />
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/20" />
      <div className="relative flex items-start justify-between">
        <Chip />
        <div className="flex items-center gap-3">
          <Wifi className="h-5 w-5 rotate-90 text-white/80" aria-hidden="true" />
          <Brand network={network} />
        </div>
      </div>
      <p className="relative mt-8 font-mono text-[1.15rem] tracking-[0.18em] sm:text-xl">
        {number?.trim() || '•••• •••• •••• ••••'}
      </p>
      <div className="relative mt-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] tracking-[0.16em] text-white/60 uppercase">Cardholder</p>
          <p className="truncate text-sm font-semibold tracking-wide uppercase">
            {name?.trim() || 'Your name'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] tracking-[0.16em] text-white/60 uppercase">Expires</p>
          <p className="text-sm font-semibold tracking-wide">{expiry?.trim() || 'MM/YY'}</p>
        </div>
      </div>
      <p className="sr-only">{networkLabel(network)}</p>
    </div>
  );
}
