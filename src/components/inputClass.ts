export function textInputClass(invalid: boolean): string {
  return [
    'h-12 w-full rounded-2xl border bg-white/80 text-sm font-medium text-slate-800 shadow-[0_2px_8px_rgba(30,41,59,0.03)] outline-none transition',
    'placeholder:text-slate-400',
    'focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-500/10',
    'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400',
    invalid
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10'
      : 'border-slate-200',
  ].join(' ');
}
