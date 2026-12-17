import { useEffect } from 'react';
import { usePaymentStore } from '../store/paymentStore';

const TONE_CLASS = {
  info: 'border-indigo-100 bg-white/95 text-slate-800',
  success: 'border-emerald-200 bg-white/95 text-slate-800',
  error: 'border-rose-200 bg-white/95 text-slate-800',
  warning: 'border-amber-200 bg-white/95 text-slate-800',
} as const;

export function Toast() {
  const toast = usePaymentStore((state) => state.toast);
  const dismissToast = usePaymentStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const currentId = toast.id;
    const timer = window.setTimeout(() => {
      if (usePaymentStore.getState().toast?.id === currentId) dismissToast();
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [dismissToast, toast]);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-40 flex justify-end sm:left-auto">
      <div
        role="status"
        aria-live="polite"
        className={`payflow-in pointer-events-auto w-full max-w-sm rounded-2xl border px-4 py-3.5 text-sm font-semibold shadow-[0_18px_44px_rgba(30,41,59,0.16)] backdrop-blur-xl ${TONE_CLASS[toast.tone]}`}
      >
        {toast.message}
      </div>
    </div>
  );
}
