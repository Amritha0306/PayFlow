import { ReceiptText, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { usePaymentStore } from '../store/paymentStore';
import { TransactionHistory } from './TransactionHistory';

interface TransactionDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function TransactionDrawer({ open, onClose }: TransactionDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (usePaymentStore.getState().selectedTransactionId) return;
      onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Close transactions"
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="transactions-drawer-title"
        className="payflow-drawer absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-white/80 bg-[#F7F8FD]/95 shadow-[-24px_0_70px_rgba(30,41,59,0.18)] backdrop-blur-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-200/70 bg-white/75 px-5 py-5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-teal-500 text-white shadow-lg shadow-teal-800/20">
              <ReceiptText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="payflow-eyebrow !text-[0.62rem]">Your activity</p>
              <h2 id="transactions-drawer-title" className="text-lg font-bold tracking-tight text-slate-950">
                Transactions
              </h2>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close transactions panel"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <TransactionHistory />
        </div>
      </aside>
    </div>
  );
}
