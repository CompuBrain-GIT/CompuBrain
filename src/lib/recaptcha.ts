/**
 * Google reCAPTCHA v3 for the contact and careers forms. Invisible: no challenge, just a token per
 * submission that the PHP endpoint verifies with Google (public/api/_shared.php → recaptcha_check()).
 * Only the public site key lives here; the secret key stays in compubrain-config.php on the server.
 */
import { recaptcha } from '@/config/site';

interface Grecaptcha {
  ready(cb: () => void): void;
  execute(siteKey: string, options: { action: string }): Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

let loading: Promise<Grecaptcha> | null = null;

/** Loads Google's script once (forms call this on mount so the first submit doesn't wait for it). */
export function loadRecaptcha(): Promise<Grecaptcha> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (loading) return loading;
  loading = new Promise<Grecaptcha>((resolve, reject) => {
    const done = () => window.grecaptcha!.ready(() => resolve(window.grecaptcha!));
    if (window.grecaptcha?.execute) return done();
    const s = document.createElement('script');
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptcha.siteKey)}`;
    s.async = true;
    s.defer = true;
    s.onload = done;
    s.onerror = () => {
      loading = null; // allow a retry on the next submit
      reject(new Error('reCAPTCHA failed to load'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** A fresh token for this action (tokens expire after 2 minutes and work once). '' if Google can't be reached. */
export async function recaptchaToken(action: string): Promise<string> {
  try {
    const g = await loadRecaptcha();
    return await g.execute(recaptcha.siteKey, { action });
  } catch {
    return ''; // the server decides; it answers with a clear message
  }
}
