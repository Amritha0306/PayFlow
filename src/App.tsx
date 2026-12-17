import { CreditCard, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CardPicker } from './components/CardPicker';
import { CardPreview } from './components/CardPreview';
import { Navbar } from './components/Navbar';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { Toast } from './components/Toast';
import { TransactionDetails } from './components/TransactionDetails';
import { TransactionDrawer } from './components/TransactionDrawer';
import { usePayment } from './hooks/usePayment';
import { usePaymentValidation } from './hooks/usePaymentValidation';
import { usePaymentStore } from './store/paymentStore';
import type { PaymentStatus, StoredCardNetwork } from './types/payment';
import { networkLabel } from './utils/cardUtils';

const PAGE_TITLES: Record<PaymentStatus, string> = {
  idle: 'PayFlow — Complete your payment',
  processing: 'PayFlow — Processing payment',
  success: 'PayFlow — Payment successful',
  failed: 'PayFlow — Payment failed',
  timeout: 'PayFlow — Payment timed out',
};

export default function App() {
  const [selectedCard, setSelectedCard] = useState<StoredCardNetwork | null>(null);
  const [transactionsOpen, setTransactionsOpen] = useState(false);
  const form = usePaymentValidation();
  const { startNew } = usePayment();
  const status = usePaymentStore((state) => state.status);
  const showResult = status === 'success' || status === 'failed' || status === 'timeout';
  const closeTransactions = useCallback(() => setTransactionsOpen(false), []);

  useEffect(() => {
    document.title = selectedCard ? PAGE_TITLES[status] : 'PayFlow — Choose your card';
  }, [selectedCard, status]);

  const handleNewPayment = () => {
    startNew();
    form.reset();
    setTransactionsOpen(false);
  };

  const changeCard = () => {
    if (status === 'processing') return;
    startNew();
    form.reset();
    setSelectedCard(null);
    setTransactionsOpen(false);
  };

  return (
    <div className="payflow-app relative isolate">
      <div className="payflow-page-wash pointer-events-none fixed inset-0 -z-10" />
      <a
        href="#payment"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to payment
      </a>
      <Navbar
        transactionsOpen={transactionsOpen}
        onDashboard={() => setTransactionsOpen(false)}
        onTransactions={() => setTransactionsOpen(true)}
      />
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        {selectedCard ? (
          <div id="payment">
            <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
              <div className="max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white/80 px-3 py-1.5 shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span className="payflow-eyebrow !text-[0.65rem] !tracking-[0.14em]">Payment checkout</span>
                  <span className="h-1 w-1 rounded-full bg-teal-200" />
                  <span className="text-xs font-semibold text-slate-600">{networkLabel(selectedCard)}</span>
                </div>
                <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-cyan-600 text-white shadow-lg shadow-teal-800/20">
                    <CreditCard className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">Complete your payment</span>
                </h1>
                <p className="mt-3 text-base leading-7 text-slate-600">
                  Enter the payment details for the card you selected.
                </p>
              </div>
            </header>
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.95fr)]">
              <div className="order-2 min-w-0 lg:order-1">
                {showResult ? (
                  <StatusScreen
                    onNewPayment={handleNewPayment}
                    onDone={changeCard}
                  />
                ) : (
                  <PaymentForm
                    cardType={selectedCard}
                    values={form.values}
                    errors={form.errors}
                    touched={form.touched}
                    isValid={form.isValid}
                    resetCount={form.resetCount}
                    onChange={form.setField}
                    onBlur={form.blurField}
                    onValidate={form.validateAll}
                  />
                )}
              </div>
              <div className="order-1 min-w-0 lg:order-2">
                <CardPreview network={selectedCard} values={form.values} onChangeCard={changeCard} />
              </div>
            </div>
          </div>
        ) : (
          <CardPicker onSelect={setSelectedCard} />
        )}
      </main>
      <TransactionDrawer open={transactionsOpen} onClose={closeTransactions} />
      <TransactionDetails />
      <Toast />
    </div>
  );
}
