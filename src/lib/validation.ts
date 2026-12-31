/**
 * Field rules shared by the contact and careers forms. The PHP endpoints apply the same rules
 * (public/api/_shared.php → person()), so the browser and server always agree.
 */
export const digits = (v: string) => v.replace(/\D/g, '');
export const normaliseCode = (v: string) => '+' + digits(v).slice(0, 4);

const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]*$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function checkName(value: string): string | undefined {
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name) return 'Enter your name.';
  if (name.length < 2 || name.length > 60 || !NAME_RE.test(name)) return 'Enter your full name (letters only).';
}

export function checkEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return 'Enter your email address.';
  if (email.length > 254 || !EMAIL_RE.test(email)) return 'Enter a valid email address, e.g. name@company.com.';
}

/** Country code (+1 to +9999) and mobile number: 10 digits starting 6–9 for +91, else 6–14 digits. */
export function checkPhone(countryCode: string, mobile: string): { countryCode?: string; mobile?: string } {
  const cc = normaliseCode(countryCode);
  const n = digits(mobile);
  if (!/^\+[1-9]\d{0,3}$/.test(cc)) return { countryCode: 'Enter a valid country code, e.g. +91.' };
  if (!n) return { mobile: 'Enter your mobile number.' };
  const bad = cc === '+91' ? !/^[6-9]\d{9}$/.test(n) : !/^\d{6,14}$/.test(n) || cc.length - 1 + n.length > 15;
  if (bad) return { mobile: cc === '+91' ? 'Enter a valid 10-digit mobile number.' : 'Enter a valid mobile number.' };
  return {};
}

/** Response shape of the PHP form endpoints. */
export interface ApiResult {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
  resendIn?: number;
  retryAfter?: number;
  expired?: boolean;
  restart?: boolean;
  /** reCAPTCHA outcome when a submission was rejected: missing, expired, failed or low_score. */
  recaptcha?: string;
}

/**
 * Posts a form to a PHP endpoint. With `recaptchaAction` (e.g. 'contact_form'), a fresh reCAPTCHA v3 token
 * is attached as `recaptchaToken`; if the server reports it expired or already used, it retries once with a new one.
 */
export async function postForm(
  url: string,
  body: Record<string, unknown> | FormData,
  recaptchaAction?: string,
): Promise<ApiResult> {
  for (let attempt = 0; ; attempt++) {
    if (recaptchaAction) {
      const { recaptchaToken } = await import('./recaptcha');
      const token = await recaptchaToken(recaptchaAction);
      if (body instanceof FormData) body.set('recaptchaToken', token);
      else body = { ...body, recaptchaToken: token };
    }
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      ...(body instanceof FormData ? { body } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    let result: ApiResult;
    try {
      result = (await res.json()) as ApiResult;
    } catch {
      result = { ok: false, error: res.status === 413 ? 'Your file is too large.' : '' };
    }
    if (recaptchaAction && result.recaptcha === 'expired' && attempt === 0) continue;
    return result;
  }
}
