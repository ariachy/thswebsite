'use client';

// "Join us" application form. Sends multipart data to /api/join with the same
// spam protection as the contact form (honeypot, time check, reCAPTCHA v3).

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { AlertCircle, Check, CheckCircle, FileText, Loader2, Send, Upload, X } from 'lucide-react';
import HoneypotField from '@/components/shared/HoneypotField';
import { useRecaptcha } from '@/lib/useRecaptcha';
import { trackEvent } from '@/lib/track';
import { JOB_POSITIONS, type JobPosition } from '@/lib/job-positions';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
const ALLOWED = /\.(pdf|docx?|jpe?g|png)$/i;
// Stored in English so the admin list reads the same whatever the language
const AVAILABILITY = ['Full-time', 'Part-time', 'Weekends', 'Flexible'] as const;
const AVAILABILITY_KEYS: Record<(typeof AVAILABILITY)[number], string> = {
  'Full-time': 'availFull',
  'Part-time': 'availPart',
  Weekends: 'availWeekends',
  Flexible: 'availFlexible',
};

// Positions: applicants tick one or more (list in lib/job-positions.ts)
const POSITION_KEYS: Record<JobPosition, string> = {
  Kitchen: 'posKitchen',
  'Front of House': 'posFront',
  Bar: 'posBar',
  Cleaning: 'posCleaning',
  Admin: 'posAdmin',
};

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function JoinForm() {
  const t = useTranslations('join');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', availability: '', message: '' });
  const [positions, setPositions] = useState<string[]>([]);
  const [sentWithEmail, setSentWithEmail] = useState(false);
  const [consent, setConsent] = useState(false);
  const [cv, setCv] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [honeypot, setHoneypot] = useState('');
  const loadedAt = useRef(Date.now());
  const { executeRecaptcha } = useRecaptcha();

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setError('');
    if (!file) return setCv(null);
    if (!ALLOWED.test(file.name)) {
      setError(t('cvWrongType'));
      e.target.value = '';
      return setCv(null);
    }
    if (file.size > MAX_BYTES) {
      setError(t('cvTooBig'));
      e.target.value = '';
      return setCv(null);
    }
    setCv(file);
  };

  const togglePosition = (value: string) => {
    setError('');
    setPositions((list) => (list.includes(value) ? list.filter((p) => p !== value) : [...list, value]));
  };

  const clearFile = () => {
    setCv(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (positions.length === 0) {
      setStatus('error');
      setError(t('positionRequired'));
      document.getElementById('join-positions')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setStatus('loading');
    setError('');
    try {
      const recaptchaToken = await executeRecaptcha('join');
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      positions.forEach((p) => data.append('positions', p));
      data.append('consent', consent ? 'true' : 'false');
      data.append('locale', locale);
      data.append('recaptchaToken', recaptchaToken || '');
      data.append('_hp', honeypot);
      data.append('_timestamp', String(loadedAt.current));
      if (cv) data.append('cv', cv);

      const res = await fetch('/api/join', { method: 'POST', body: data });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || t('errorGeneric'));
      }
      setSentWithEmail(form.email.trim() !== '');
      setStatus('success');
      trackEvent('job_application', { form_type: 'join_us', with_cv: !!cv, positions: positions.join(', ') });
      setForm({ name: '', email: '', phone: '', availability: '', message: '' });
      setPositions([]);
      setConsent(false);
      clearFile();
      loadedAt.current = Date.now();
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : t('errorGeneric'));
    }
  };

  if (status === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="heading-sm text-green-800 mb-2">{t('successTitle')}</h3>
        <p className="text-green-700">{t(sentWithEmail ? 'successMessage' : 'successMessageNoEmail')}</p>
        <button onClick={() => setStatus('idle')} className="mt-6 text-sm text-green-600 hover:text-green-800 underline">
          {t('another')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate={false}>
      <HoneypotField value={honeypot} onChange={setHoneypot} />

      <div>
        <label htmlFor="join-name" className="form-label">
          {t('name')} <span className="text-red-500">*</span>
        </label>
        <input id="join-name" name="name" type="text" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={onChange} className="form-input" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="join-phone" className="form-label">
            {t('phone')} <span className="text-red-500">*</span>
          </label>
          <input id="join-phone" name="phone" type="tel" required minLength={6} maxLength={30} autoComplete="tel" value={form.phone} onChange={onChange} className="form-input" />
        </div>
        <div>
          <label htmlFor="join-email" className="form-label">
            {t('email')}
          </label>
          <input id="join-email" name="email" type="email" maxLength={255} autoComplete="email" value={form.email} onChange={onChange} className="form-input" />
        </div>
      </div>

      <fieldset id="join-positions">
        <legend className="form-label">
          {t('position')} <span className="text-red-500">*</span>
        </legend>
        <p className="-mt-1 mb-2 text-xs text-gray-500">{t('positionHint')}</p>
        <div className="flex flex-wrap gap-2">
          {JOB_POSITIONS.map((p) => {
            const on = positions.includes(p);
            return (
              <label
                key={p}
                className={`inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-brand-accent ${
                  on ? 'border-brand-primary bg-brand-primary text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-brand-primary'
                }`}
              >
                <input type="checkbox" name="positions" value={p} checked={on} onChange={() => togglePosition(p)} className="sr-only" />
                {on && <Check className="h-4 w-4" />}
                {t(POSITION_KEYS[p])}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="join-availability" className="form-label">
          {t('availability')}
        </label>
        <select id="join-availability" name="availability" value={form.availability} onChange={onChange} className="form-input">
          <option value="">{t('availChoose')}</option>
          {AVAILABILITY.map((v) => (
            <option key={v} value={v}>
              {t(AVAILABILITY_KEYS[v])}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="join-message" className="form-label">
          {t('message')}
        </label>
        <textarea id="join-message" name="message" rows={4} maxLength={2000} value={form.message} onChange={onChange} className="form-input resize-none" placeholder={t('messagePlaceholder')} />
      </div>

      <div>
        <span className="form-label">{t('cv')}</span>
        {cv ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <span className="flex items-center gap-2 min-w-0 text-sm text-gray-700">
              <FileText className="w-4 h-4 flex-shrink-0 text-brand-primary" />
              <span className="truncate">{cv.name}</span>
            </span>
            <button type="button" onClick={clearFile} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600">
              <X className="w-4 h-4" />
              {t('remove')}
            </button>
          </div>
        ) : (
          <label htmlFor="join-cv" className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-5 text-sm text-gray-600 hover:border-brand-accent hover:text-brand-primary transition-colors">
            <Upload className="w-4 h-4" />
            {t('chooseFile')}
          </label>
        )}
        <input ref={fileRef} id="join-cv" name="cv" type="file" accept={ACCEPT} onChange={pickFile} className="sr-only" />
        <p className="mt-1.5 text-xs text-gray-500">{t('cvHint')}</p>
      </div>

      <label className="flex items-start gap-3 text-sm text-gray-700">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 flex-shrink-0 accent-brand-primary" />
        <span>
          {t('consent')}{' '}
          <Link href={`/${locale}/privacy`} className="underline underline-offset-2 text-brand-primary font-medium">
            {t('privacyLink')}
          </Link>
          .
        </span>
      </label>

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <button type="submit" disabled={status === 'loading' || !consent} className="btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-not-allowed">
        {status === 'loading' ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {t('sending')}
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            {t('submit')}
          </>
        )}
      </button>
    </form>
  );
}
