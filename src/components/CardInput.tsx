import { CreditCard } from 'lucide-react';
import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { formatLooseCardNumber } from '../utils/cardUtils';
import { textInputClass } from './inputClass';

interface CardInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  disabled?: boolean;
  error?: string;
}

export function CardInput({
  id,
  value,
  onChange,
  onBlur,
  disabled = false,
  error,
}: CardInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const hint = 'Enter the number printed on your card.';

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const cursor = input.selectionStart ?? input.value.length;
    const digitsBeforeCursor = input.value.slice(0, cursor).replace(/\D/g, '').length;
    const formatted = formatLooseCardNumber(input.value);
    onChange(formatted);
    requestAnimationFrame(() => {
      const element = inputRef.current;
      if (!element) return;
      if (digitsBeforeCursor === 0) {
        element.setSelectionRange(0, 0);
        return;
      }
      let seen = 0;
      let position = formatted.length;
      for (let index = 0; index < formatted.length; index += 1) {
        if (/\d/.test(formatted[index] ?? '')) seen += 1;
        if (seen >= digitsBeforeCursor) {
          position = index + 1;
          break;
        }
      }
      element.setSelectionRange(position, position);
    });
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        Card Number
      </label>
      <div className="relative">
        <CreditCard
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          value={value}
          disabled={disabled}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          maxLength={19}
          placeholder="4242 4242 4242 4242"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          onBlur={onBlur}
          onChange={handleChange}
          className={`${textInputClass(Boolean(error))} pr-3 pl-10 font-mono tracking-wide`}
        />
      </div>
      <p id={hintId} className="mt-1.5 text-sm text-slate-500">
        {hint}
      </p>
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-[#DC2626]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
