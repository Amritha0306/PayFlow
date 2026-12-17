import { ArrowDownRight, ShieldCheck, Sparkles } from 'lucide-react';
import type { StoredCardNetwork } from '../types/payment';
import { CARD_CHOICES, PaymentCard } from './PaymentCard';

interface CardPickerProps {
  onSelect: (network: StoredCardNetwork) => void;
}

export function CardPicker({ onSelect }: CardPickerProps) {
  return (
    <section className="payflow-in">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-teal-950/10 bg-gradient-to-br from-[#123c43] via-[#14545a] to-[#0d353c] px-5 py-6 shadow-[0_24px_65px_rgba(15,61,67,0.2)] sm:px-7 sm:py-7 lg:px-9 lg:py-8">
        <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 right-1/3 h-64 w-64 rounded-full bg-orange-400/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-orange-300" aria-hidden="true" />
              <span className="text-[0.64rem] font-extrabold tracking-[0.15em] text-teal-100 uppercase">A simpler way to pay</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-white sm:text-4xl lg:text-[2.65rem]">
              Choose your <span className="bg-gradient-to-r from-teal-200 via-lime-200 to-orange-200 bg-clip-text text-transparent">card</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50/80 sm:text-base">
              Select a card to continue to a secure, streamlined checkout.
            </p>
          </div>
          <div className="payflow-float hidden h-24 w-24 shrink-0 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-teal-300 via-lime-300 to-orange-300 text-[#123c43] shadow-2xl shadow-black/20 sm:flex">
            <div className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-[1.25rem] border border-white/45 bg-white/30">
              <ShieldCheck className="h-9 w-9" strokeWidth={1.7} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 mt-8 flex items-center justify-between px-1">
        <div>
          <p className="payflow-eyebrow">Available cards</p>
          <p className="mt-1 text-sm text-slate-500">Choose one to begin</p>
        </div>
        <ArrowDownRight className="h-5 w-5 text-orange-500" aria-hidden="true" />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        {CARD_CHOICES.map((card, index) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelect(card.id)}
            className="group rounded-[1.6rem] border border-white/90 bg-white/75 p-3 text-left shadow-[0_14px_36px_rgba(21,50,58,0.08)] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:bg-white hover:shadow-[0_24px_50px_rgba(13,116,110,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-4"
            style={{ transitionDelay: `${index * 40}ms` }}
          >
            <PaymentCard network={card.id} className="transition duration-300 group-hover:shadow-[0_28px_50px_rgba(15,23,42,0.28)]" />
            <div className="mt-4 flex items-center justify-between px-1.5 pb-1">
              <div>
                <p className="text-base font-bold tracking-tight text-[#15323a]">{card.name}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">Credit or debit</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#153f45] px-3.5 py-2 text-xs font-bold text-white transition group-hover:bg-[#0f766e]">
                Select <ArrowDownRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
