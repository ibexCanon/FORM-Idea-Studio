import React from 'react';
import { useLegal } from '../context/LegalContext.tsx';

interface ConsentCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
}

export const ConsentCheckbox: React.FC<ConsentCheckboxProps> = ({
  id,
  checked,
  onChange,
  required = true
}) => {
  const { openLegalModal } = useLegal();

  return (
    <div className="flex items-start gap-2.5 pt-1">
      <input
        id={id}
        type="checkbox"
        required={required}
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border border-[#6B6964] accent-[#121211] cursor-pointer"
      />
      <label htmlFor={id} className="text-[11px] leading-relaxed text-[#525650] cursor-pointer">
        I agree to the{' '}
        <button
          type="button"
          onClick={e => {
            e.preventDefault();
            openLegalModal('terms');
          }}
          className="font-semibold text-[#1D4ED8] underline underline-offset-2 hover:text-[#121211]"
        >
          Terms &amp; Conditions
        </button>{' '}
        and{' '}
        <button
          type="button"
          onClick={e => {
            e.preventDefault();
            openLegalModal('privacy');
          }}
          className="font-semibold text-[#1D4ED8] underline underline-offset-2 hover:text-[#121211]"
        >
          Privacy Policy
        </button>
        .
      </label>
    </div>
  );
};
