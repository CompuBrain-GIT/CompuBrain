/**
 * Google's required wording when the floating reCAPTCHA badge is hidden (see .grecaptcha-badge in ui.css).
 */
export function RecaptchaNotice() {
  return (
    <p className="form__recaptcha">
      This site is protected by reCAPTCHA and the Google{' '}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
        Privacy Policy
      </a>{' '}
      and{' '}
      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
        Terms of Service
      </a>{' '}
      apply.
    </p>
  );
}
