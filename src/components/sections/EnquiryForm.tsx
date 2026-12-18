import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { company, contactForm } from '@/config/site';
import { checkEmail, checkName, checkPhone, digits, normaliseCode, postForm, type ApiResult } from '@/lib/validation';
import { PhoneField } from '@/components/ui/PhoneField';
import { OtpField } from '@/components/ui/OtpField';
import { RecaptchaNotice } from '@/components/ui/RecaptchaNotice';
import { loadRecaptcha } from '@/lib/recaptcha';

/**
 * Contact enquiry: Name, Email, Mobile (country code + number) and Message. The mobile number is
 * verified with a 6-digit OTP sent on WhatsApp (Interakt) before the enquiry is delivered.
 * Every check below is repeated on the server (public/api/contact.php).
 */
type Field = 'name' | 'email' | 'countryCode' | 'mobile' | 'message' | 'otp';
type Errors = Partial<Record<Field, string>>;
type Step = 'details' | 'otp' | 'done';

interface Values {
  name: string;
  email: string;
  countryCode: string;
  mobile: string;
  message: string;
}

export function validate(v: Values): Errors {
  const e: Errors = { name: checkName(v.name), email: checkEmail(v.email), ...checkPhone(v.countryCode, v.mobile) };

  const message = v.message.trim();
  if (!message) e.message = 'Write a short message.';
  else if (message.length < 10) e.message = 'Please add a little more detail (at least 10 characters).';
  else if (message.length > 1000) e.message = 'Please keep the message under 1,000 characters.';
  return Object.fromEntries(Object.entries(e).filter(([, x]) => x)) as Errors;
}

export function EnquiryForm() {
  const [params] = useSearchParams();
  const [values, setValues] = useState<Values>({ name: '', email: '', countryCode: contactForm.defaultCountryCode, mobile: '', message: '' });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<Step>('details');
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState(''); // error message
  const [info, setInfo] = useState(''); // e.g. "code sent"
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const otpInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);
  useEffect(() => {
    if (step === 'otp') otpInput.current?.focus();
  }, [step]);
  useEffect(() => {
    loadRecaptcha().catch(() => {}); // ready before the first submit
  }, []);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const call = (action: 'send' | 'verify'): Promise<ApiResult> =>
    postForm(contactForm.endpoint, {
      action,
      name: values.name.trim().replace(/\s+/g, ' '),
      email: values.email.trim(),
      countryCode: normaliseCode(values.countryCode),
      mobile: digits(values.mobile),
      message: values.message.trim(),
      otp: action === 'verify' ? otp : undefined,
      topic: params.get('topic') ?? '',
      dept: params.get('dept') ?? '',
      page: window.location.pathname + window.location.search,
      website: honeypot.current?.value ?? '',
    }, 'contact_form');

  const unreachable = `We could not reach our server. Please call ${company.phone} or WhatsApp ${company.whatsapp} instead.`;

  const sendCode = async () => {
    const e = validate(values);
    setErrors(e);
    if (Object.keys(e).length) {
      setNotice('');
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    if (inFlight.current) return; // one request at a time: a double click or Enter must not send two codes or two emails
    inFlight.current = true;
    setBusy(true);
    setNotice('');
    try {
      const d = await call('send');
      if (d.ok) {
        setOtp('');
        setStep('otp');
        setResendIn(d.resendIn ?? 30);
        setNotice('');
        setInfo(`We have sent a ${contactForm.otpLength}-digit code on WhatsApp to ${normaliseCode(values.countryCode)} ${digits(values.mobile)}. It is valid for 5 minutes.`);
      } else {
        if (d.fields) setErrors(d.fields);
        if (d.retryAfter) setResendIn(d.retryAfter);
        setNotice(d.error || unreachable);
      }
    } catch {
      setNotice(unreachable);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const verify = async () => {
    if (!new RegExp(`^\\d{${contactForm.otpLength}}$`).test(otp)) {
      setErrors({ otp: `Enter the ${contactForm.otpLength}-digit code from WhatsApp.` });
      otpInput.current?.focus();
      return;
    }
    if (inFlight.current) return; // one request at a time: a double click or Enter must not send two codes or two emails
    inFlight.current = true;
    setBusy(true);
    try {
      const d = await call('verify');
      if (d.ok) {
        setStep('done');
        setNotice('');
      } else {
        if (d.expired || d.restart) {
          setOtp('');
          setResendIn(0);
        }
        if (d.fields?.otp && !d.expired) {
          // one message, under the code field: "Incorrect code. 4 attempts left."
          setErrors({ otp: d.error || d.fields.otp });
          setNotice('');
        } else {
          setErrors({});
          setNotice(d.error || unreachable);
        }
      }
    } catch {
      setNotice(unreachable);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (step === 'details') void sendCode();
    else if (step === 'otp') void verify();
  };

  const changeNumber = () => {
    setStep('details');
    setOtp('');
    setErrors({});
    setNotice('');
    setInfo('');
    window.setTimeout(() => document.getElementById('f-mobile')?.focus(), 0);
  };

  if (step === 'done') {
    return (
      <div className="form form--done" role="status">
        <p className="mono-label">Enquiry sent</p>
        <p className="form__done-title">Thank you, {values.name.trim().split(' ')[0]}.</p>
        <p>
          Your mobile number is verified and your message has reached our team. We will reply on {values.email.trim()} or call you on{' '}
          {normaliseCode(values.countryCode)} {digits(values.mobile)}.
        </p>
      </div>
    );
  }

  const locked = step === 'otp';
  const err = (k: Field) =>
    errors[k] ? (
      <span id={`f-${k}-error`} className="field__error">
        {errors[k]}
      </span>
    ) : null;
  const a11y = (k: Field) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `f-${k}-error` : undefined });

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-busy={busy}>
      <div className="field">
        <label htmlFor="f-name">Name</label>
        <input id="f-name" name="name" autoComplete="name" maxLength={60} required readOnly={locked} value={values.name} onChange={set('name')} {...a11y('name')} />
        {err('name')}
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input
          id="f-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={254}
          required
          readOnly={locked}
          value={values.email}
          onChange={set('email')}
          {...a11y('email')}
        />
        {err('email')}
      </div>
      <PhoneField
        idPrefix="f"
        countryCode={values.countryCode}
        mobile={values.mobile}
        onCountryCode={(v) => set('countryCode')({ target: { value: v } })}
        onMobile={(v) => set('mobile')({ target: { value: v } })}
        errors={{ countryCode: errors.countryCode, mobile: errors.mobile }}
        readOnly={locked}
        hint="We will send a one-time code on WhatsApp to verify this number."
      />
      <div className="field">
        <label htmlFor="f-message">Message</label>
        <textarea id="f-message" name="message" rows={4} maxLength={1000} required readOnly={locked} value={values.message} onChange={set('message')} {...a11y('message')} />
        {err('message')}
      </div>

      {/* Honeypot for bots: hidden from people and assistive technology */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" ref={honeypot} tabIndex={-1} autoComplete="off" />
      </div>

      {step === 'otp' && (
        <OtpField
          id="f-otp"
          inputRef={otpInput}
          length={contactForm.otpLength}
          value={otp}
          onChange={(v) => {
            setOtp(v);
            if (errors.otp) setErrors({});
          }}
          error={errors.otp}
          resendIn={resendIn}
          busy={busy}
          onResend={() => void sendCode()}
          onEdit={changeNumber}
        />
      )}

      <RecaptchaNotice />

      {info && step === 'otp' && (
        <p role="status" className="form__notice">
          {info}
        </p>
      )}
      {notice && (
        <p role="alert" className="form__error">
          {notice}
        </p>
      )}

      <div className="btn-row">
        <button type="submit" className="btn btn--accent" disabled={busy}>
          {busy ? (step === 'otp' ? 'Verifying…' : 'Sending code…') : step === 'otp' ? 'Verify & send' : 'Send OTP on WhatsApp'}
        </button>
      </div>
    </form>
  );
}
