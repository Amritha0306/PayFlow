import { LoaderCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function LoadingIndicator() {
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    statusRef.current?.focus();
  }, []);

  return (
    <div
      ref={statusRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
    >
      <LoaderCircle className="h-5 w-5 shrink-0 motion-safe:animate-spin text-teal-700" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-[#0F172A]">Processing payment</p>
        <p className="text-sm text-[#64748B]">
          This usually takes a couple of seconds.
        </p>
      </div>
    </div>
  );
}
