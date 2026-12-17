import type { TransactionStatus } from '../types/payment';

const STYLES: Record<TransactionStatus, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  failed: 'bg-rose-50 text-rose-700 ring-rose-200',
  timeout: 'bg-amber-50 text-amber-700 ring-amber-200',
  processing: 'bg-sky-50 text-sky-700 ring-sky-200',
};

const LABELS: Record<TransactionStatus, string> = {
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timeout',
  processing: 'Processing',
};

interface StatusBadgeProps {
  status: TransactionStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-[0.68rem] font-bold tracking-wide ring-1 ring-inset ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
