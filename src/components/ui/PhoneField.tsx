/**
 * Mobile number input used by the contact and careers forms: a country-code box (default +91)
 * beside the number box, with per-field errors and an optional hint.
 */
export function PhoneField({
  idPrefix,
  label = 'Mobile',
  countryCode,
  mobile,
  onCountryCode,
  onMobile,
  errors,
  readOnly,
  hint,
}: {
  idPrefix: string;
  label?: string;
  countryCode: string;
  mobile: string;
  onCountryCode: (v: string) => void;
  onMobile: (v: string) => void;
  errors: { countryCode?: string; mobile?: string };
  readOnly?: boolean;
  hint?: string;
}) {
  const ccId = `${idPrefix}-countryCode`;
  const mId = `${idPrefix}-mobile`;
  const describedBy = [errors.countryCode && `${ccId}-error`, errors.mobile && `${mId}-error`, hint && `${mId}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={mId}>{label}</label>
      <div className="phone-input">
        <input
          id={ccId}
          name="countryCode"
          type="tel"
          aria-label="Country code"
          autoComplete="tel-country-code"
          inputMode="tel"
          maxLength={5}
          required
          readOnly={readOnly}
          value={countryCode}
          onChange={(e) => onCountryCode(e.target.value && !e.target.value.startsWith('+') ? '+' + e.target.value : e.target.value)}
          aria-invalid={errors.countryCode ? true : undefined}
          aria-describedby={errors.countryCode ? `${ccId}-error` : undefined}
        />
        <input
          id={mId}
          name="mobile"
          type="tel"
          autoComplete="tel-national"
          inputMode="numeric"
          maxLength={15}
          placeholder={countryCode.trim() === '+91' ? '98765 43210' : ''}
          required
          readOnly={readOnly}
          value={mobile}
          onChange={(e) => onMobile(e.target.value)}
          aria-invalid={errors.mobile ? true : undefined}
          aria-describedby={describedBy}
        />
      </div>
      {errors.countryCode && (
        <span id={`${ccId}-error`} className="field__error">
          {errors.countryCode}
        </span>
      )}
      {errors.mobile && (
        <span id={`${mId}-error`} className="field__error">
          {errors.mobile}
        </span>
      )}
      {hint && (
        <span id={`${mId}-hint`} className="field__hint">
          {hint}
        </span>
      )}
    </div>
  );
}
