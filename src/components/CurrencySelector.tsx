import type { Currency } from '../types/payment';
import { isCurrency } from '../types/payment';
import { textInputClass } from './inputClass';

interface CurrencySelectorProps {
  id: string;
  value: Currency;
  onChange: (value: Currency) => void;
  onBlur: () => void;
  disabled?: boolean;
  error?: string;
}

export function CurrencySelector({
  id,
  value,
  onChange,
  onBlur,
  disabled = false,
  error,
}: CurrencySelectorProps) {
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        Currency
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onBlur={onBlur}
        onChange={(event) => {
          if (isCurrency(event.target.value)) onChange(event.target.value);
        }}
        className={`${textInputClass(Boolean(error))} px-3`}
      >
        <option value="INR">INR — Indian Rupee</option>
        <option value="USD">USD — US Dollar</option>
      </select>
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-[#DC2626]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
