import type { RefObject } from 'react';
import { digits } from '@/lib/validation';

/** The WhatsApp code box with "Resend code" (after a countdown) and "Change details". */
export function OtpField({
  id,
  inputRef,
  length,
  value,
  onChange,
  error,
  resendIn,
  busy,
  onResend,
  onEdit,
}: {
  id: string;
  inputRef: RefObject<HTMLInputElement | null>;
  length: number;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  resendIn: number;
  busy: boolean;
  onResend: () => void;
  onEdit: () => void;
}) {
  return (
    <div className="field otp-field">
      <label htmlFor={id}>WhatsApp code</label>
      <input
        id={id}
        ref={inputRef}
        name="otp"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d*"
        maxLength={length}
        placeholder={'•'.repeat(length)}
        value={value}
        onChange={(e) => onChange(digits(e.target.value).slice(0, length))}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <span id={`${id}-error`} className="field__error">
          {error}
        </span>
      )}
      <span className="otp-field__actions">
        <button type="button" className="link-button" onClick={onResend} disabled={busy || resendIn > 0}>
          {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
        </button>
        <button type="button" className="link-button" onClick={onEdit} disabled={busy}>
          Change details
        </button>
      </span>
    </div>
  );
}
