import { useEffect, useRef, useState, type FormEvent } from 'react';
import { careers, contactForm, departments } from '@/config/site';
import { checkEmail, checkName, checkPhone, digits, normaliseCode, postForm } from '@/lib/validation';
import { PhoneField } from '@/components/ui/PhoneField';
import { OtpField } from '@/components/ui/OtpField';
import { RecaptchaNotice } from '@/components/ui/RecaptchaNotice';
import { loadRecaptcha } from '@/lib/recaptcha';

/**
 * Career application: Name, Email, Phone (country code + number), Department, work experience,
 * education and CV upload (PDF / DOC / DOCX / JPG / PNG, up to careers.resumeMaxMb).
 * The phone number is verified with a WhatsApp OTP before the application and CV are emailed to HR
 * by public/api/careers.php, which repeats every check below.
 */
type Step = 'details' | 'otp' | 'done';
type Errors = Record<string, string | undefined>;

const GRADUATION = ['Under Graduation', 'Graduation', 'Post Graduation'];
const hr = departments.find((d) => d.id === 'hr')!;
const maxBytes = careers.resumeMaxMb * 1024 * 1024;
const typeList = 'PDF, DOC, DOCX, JPG or PNG';

const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export function ApplicationForm() {
  const [v, setV] = useState({
    name: '',
    email: '',
    countryCode: contactForm.defaultCountryCode,
    mobile: '',
    department: '',
    experience: 'fresher' as 'fresher' | 'experienced',
    expr: '',
    curdesg: '',
    curcompany: '',
    curctc: '',
    graduation: '',
    qualification: '',
    university: '',
  });
  const [resume, setResume] = useState<File | null>(null);
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<Step>('details');
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const otpInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const experienced = v.experience === 'experienced';
  const locked = step === 'otp';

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

  const set = (k: keyof typeof v) => (value: string) => {
    setV((x) => ({ ...x, [k]: value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const checkResume = (f: File | null): string | undefined => {
    if (!f) return 'Upload your CV.';
    const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
    if (!careers.resumeTypes.includes(ext)) return `Upload a ${typeList} file.`;
    if (f.size === 0) return 'This file is empty.';
    if (f.size > maxBytes) return `This file is ${formatSize(f.size)}. Please upload a file up to ${careers.resumeMaxMb} MB.`;
  };

  const validate = (): Errors => {
    const between = (s: string, min: number, max: number) => s.trim().length >= min && s.trim().length <= max;
    const e: Errors = {
      name: checkName(v.name),
      email: checkEmail(v.email),
      ...checkPhone(v.countryCode, v.mobile),
      department: careers.departments.includes(v.department) ? undefined : 'Choose the department you are interested in.',
      graduation: GRADUATION.includes(v.graduation) ? undefined : 'Choose your graduation level.',
      qualification: between(v.qualification, 2, 80) ? undefined : 'Enter your qualification.',
      university: between(v.university, 2, 120) ? undefined : 'Enter your institution.',
      resume: checkResume(resume),
    };
    if (experienced) {
      e.expr = /^\d{1,2}(\.\d{1,2})?$/.test(v.expr.trim()) ? undefined : 'Enter years and months as YY.MM, e.g. 03.06.';
      e.curdesg = between(v.curdesg, 2, 80) ? undefined : 'Enter your current designation.';
      e.curcompany = between(v.curcompany, 2, 100) ? undefined : 'Enter your current company.';
      e.curctc = between(v.curctc, 1, 40) ? undefined : 'Enter your current CTC.';
    }
    return Object.fromEntries(Object.entries(e).filter(([, x]) => x));
  };

  const person = () => ({
    name: v.name.trim().replace(/\s+/g, ' '),
    email: v.email.trim(),
    countryCode: normaliseCode(v.countryCode),
    mobile: digits(v.mobile),
    department: v.department,
    website: honeypot.current?.value ?? '',
  });

  const unreachable = `We could not reach our server. Please WhatsApp HR on ${hr.phone} instead.`;

  const sendCode = async () => {
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      setNotice('Please check the highlighted fields.');
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    if (inFlight.current) return; // one request at a time: a double click or Enter must not send two codes or two emails
    inFlight.current = true;
    setBusy(true);
    setNotice('');
    try {
      const d = await postForm(careers.endpoint, { action: 'send', ...person() }, 'career_form');
      if (d.ok) {
        setOtp('');
        setStep('otp');
        setResendIn(d.resendIn ?? 30);
        setInfo(`We have sent a ${contactForm.otpLength}-digit code on WhatsApp to ${normaliseCode(v.countryCode)} ${digits(v.mobile)}. It is valid for 5 minutes.`);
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

  const apply = async () => {
    if (!new RegExp(`^\\d{${contactForm.otpLength}}$`).test(otp)) {
      setErrors({ otp: `Enter the ${contactForm.otpLength}-digit code from WhatsApp.` });
      otpInput.current?.focus();
      return;
    }
    if (inFlight.current) return; // one request at a time: a double click or Enter must not send two codes or two emails
    inFlight.current = true;
    setBusy(true);
    setNotice('');
    try {
      const fd = new FormData();
      fd.set('action', 'apply');
      Object.entries({ ...person(), ...v, ...person() }).forEach(([k, x]) => fd.set(k, String(x).trim()));
      fd.set('otp', otp);
      fd.set('resume', resume!);
      const d = await postForm(careers.endpoint, fd, 'career_form');
      if (d.ok) {
        setStep('done');
      } else if (d.fields?.otp && !d.expired) {
        setErrors({ otp: d.error || d.fields.otp });
      } else {
        if (d.expired || d.restart) {
          setOtp('');
          setResendIn(0);
        }
        if (d.fields && !d.fields.otp) {
          // a detail failed on the server: go back so it can be corrected
          setErrors(d.fields);
          setStep('details');
        }
        setNotice(d.error || unreachable);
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
    else if (step === 'otp') void apply();
  };

  const edit = () => {
    setStep('details');
    setOtp('');
    setErrors({});
    setNotice('');
    setInfo('');
  };

  if (step === 'done') {
    return (
      <div className="form form--done" role="status">
        <p className="mono-label">Application sent</p>
        <p className="form__done-title">Thank you, {v.name.trim().split(' ')[0]}.</p>
        <p>
          Your application for {v.department} and your CV are with the CompuBrain HR team. We will contact you on {v.email.trim()} or{' '}
          {normaliseCode(v.countryCode)} {digits(v.mobile)} if there is a fit.
        </p>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <span id={`c-${k}-error`} className="field__error">
        {errors[k]}
      </span>
    ) : null;
  const a11y = (k: string) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `c-${k}-error` : undefined });
  const text = (k: keyof typeof v, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`c-${k}`}>{label}</label>
      <input id={`c-${k}`} name={k} readOnly={locked} value={v[k]} onChange={(e) => set(k)(e.target.value)} {...props} {...a11y(k)} />
      {err(k)}
    </div>
  );

  return (
    <form className="form careers-form" onSubmit={onSubmit} noValidate aria-busy={busy} aria-describedby="apply-note">
      <fieldset className="careers-form__group">
        <legend className="mono-label">About you</legend>
        {text('name', 'Name *', { autoComplete: 'name', maxLength: 60, required: true })}
        {text('email', 'Email *', { type: 'email', autoComplete: 'email', inputMode: 'email', maxLength: 254, required: true })}
        <PhoneField
          idPrefix="c"
          label="Phone number *"
          countryCode={v.countryCode}
          mobile={v.mobile}
          onCountryCode={set('countryCode')}
          onMobile={set('mobile')}
          errors={{ countryCode: errors.countryCode, mobile: errors.mobile }}
          readOnly={locked}
          hint="We will send a one-time code on WhatsApp to verify this number."
        />
        <div className="field">
          <label htmlFor="c-department">Department you are interested in *</label>
          <select id="c-department" name="department" required disabled={locked} value={v.department} onChange={(e) => set('department')(e.target.value)} {...a11y('department')}>
            <option value="" disabled>
              Select a department
            </option>
            {careers.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {err('department')}
        </div>
      </fieldset>

      <fieldset className="careers-form__group" disabled={locked}>
        <legend className="mono-label">Work experience *</legend>
        <div className="choice-row" role="radiogroup" aria-label="Work experience">
          {(['fresher', 'experienced'] as const).map((x) => (
            <label className="choice" key={x}>
              <input type="radio" name="experience" value={x} checked={v.experience === x} onChange={() => set('experience')(x)} />
              {x === 'fresher' ? 'Fresher' : 'Experienced'}
            </label>
          ))}
        </div>
        {experienced && (
          <>
            <div className="form__row">
              {text('expr', 'Experience (YY.MM) *', { inputMode: 'decimal', placeholder: 'e.g. 03.06', maxLength: 5 })}
              {text('curdesg', 'Current designation *', { autoComplete: 'organization-title', maxLength: 80 })}
            </div>
            <div className="form__row">
              {text('curcompany', 'Current company *', { autoComplete: 'organization', maxLength: 100 })}
              {text('curctc', 'Current CTC *', { placeholder: 'e.g. 1.5 lacs per year', maxLength: 40 })}
            </div>
          </>
        )}
      </fieldset>

      <fieldset className="careers-form__group" disabled={locked}>
        <legend className="mono-label">Education *</legend>
        <div className="choice-row" role="radiogroup" aria-label="Graduation level" aria-describedby={errors.graduation ? 'c-graduation-error' : undefined}>
          {GRADUATION.map((g, i) => (
            <label className="choice" key={g}>
              <input id={i === 0 ? 'c-graduation' : undefined} type="radio" name="graduation" value={g} checked={v.graduation === g} onChange={() => set('graduation')(g)} />
              {g}
            </label>
          ))}
        </div>
        {err('graduation')}
        <div className="form__row">
          {text('qualification', 'Qualification *', { placeholder: 'e.g. B.E. IT', maxLength: 80 })}
          {text('university', 'Institution *', { placeholder: 'e.g. Gujarat University', maxLength: 120 })}
        </div>
      </fieldset>

      <fieldset className="careers-form__group" disabled={locked}>
        <legend className="mono-label">Your CV *</legend>
        <div className="field">
          <label htmlFor="c-resume">Upload CV</label>
          <input
            id="c-resume"
            ref={fileInput}
            name="resume"
            type="file"
            accept={careers.resumeAccept}
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setResume(f);
              setErrors((x) => ({ ...x, resume: f ? checkResume(f) : undefined }));
            }}
            {...a11y('resume')}
          />
          {resume && !errors.resume && (
            <span className="field__hint">
              {resume.name} · {formatSize(resume.size)}
            </span>
          )}
          {err('resume')}
          <span className="field__hint">
            {typeList} — up to {careers.resumeMaxMb} MB.
          </span>
        </div>
      </fieldset>

      {/* Honeypot for bots: hidden from people and assistive technology */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" ref={honeypot} tabIndex={-1} autoComplete="off" />
      </div>

      {step === 'otp' && (
        <OtpField
          id="c-otp"
          inputRef={otpInput}
          length={contactForm.otpLength}
          value={otp}
          onChange={(x) => {
            setOtp(x);
            if (errors.otp) setErrors({});
          }}
          error={errors.otp}
          resendIn={resendIn}
          busy={busy}
          onResend={() => void sendCode()}
          onEdit={edit}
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
          {busy ? (step === 'otp' ? 'Submitting…' : 'Sending code…') : step === 'otp' ? 'Verify & submit application' : 'Send OTP on WhatsApp'}
        </button>
      </div>
      <p id="apply-note" className="field__hint">
        Your details and CV go only to the CompuBrain HR team and are used to assess your application.
      </p>
    </form>
  );
}
