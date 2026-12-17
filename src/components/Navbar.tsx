import { CreditCard, LayoutDashboard, ReceiptText, UserRound } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

interface NavbarProps {
  transactionsOpen: boolean;
  onDashboard: () => void;
  onTransactions: () => void;
}

export function Navbar({ transactionsOpen, onDashboard, onTransactions }: NavbarProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  const itemClass = (selected: boolean) =>
    `inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 sm:flex-none ${
      selected
        ? 'bg-white text-[#0F766E] shadow-[0_4px_14px_rgba(13,116,110,0.14)]'
        : 'text-slate-500 hover:bg-white/65 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/70 shadow-[0_8px_24px_rgba(30,41,59,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onDashboard}
          className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#F08A65] text-white shadow-lg shadow-teal-900/20">
            <CreditCard className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
          </span>
          <span className="text-[1.05rem] font-extrabold tracking-tight text-slate-950">PayFlow</span>
        </button>

        <nav aria-label="Primary" className="order-3 flex w-full gap-1 rounded-2xl border border-white/70 bg-slate-100/80 p-1 sm:order-none sm:ml-auto sm:w-auto">
          <button type="button" aria-current={transactionsOpen ? undefined : 'page'} onClick={onDashboard} className={itemClass(!transactionsOpen)}>
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </button>
          <button
            type="button"
            aria-expanded={transactionsOpen}
            aria-current={transactionsOpen ? 'page' : undefined}
            onClick={onTransactions}
            className={itemClass(transactionsOpen)}
          >
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
            Transactions
          </button>
        </nav>

        <div className="relative ml-auto sm:ml-0" ref={accountRef}>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={accountOpen}
            aria-controls={menuId}
            aria-label="Account"
            onClick={() => setAccountOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-slate-600 shadow-sm transition hover:border-teal-200 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </button>
          {accountOpen ? (
            <div
              id={menuId}
              role="dialog"
              aria-label="Account"
              className="absolute right-0 mt-2 w-56 rounded-2xl border border-white bg-white/95 p-4 text-left shadow-[0_20px_50px_rgba(30,41,59,0.16)] backdrop-blur-xl"
            >
              <p className="text-sm font-semibold text-[#0F172A]">PayFlow account</p>
              <p className="mt-1 text-sm leading-5 text-[#64748B]">Personal payments</p>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
