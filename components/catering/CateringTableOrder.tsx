'use client';

// ============================================
// FILE: components/catering/CateringTableOrder.tsx
// The catering table offer (e.g. Christmas table) on the catering page:
// what is included, a people counter with the live total, the discount code
// and a short order form. Orders go to /api/catering/order and appear in
// Admin > Leads > Catering. Prices and code come from Admin > Pages > Catering offer.
// ============================================

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Check, CheckCircle, Loader2, Minus, Plus, AlertCircle } from 'lucide-react';
import HoneypotField from '@/components/shared/HoneypotField';
import { useRecaptcha } from '@/lib/useRecaptcha';
import { trackEvent } from '@/lib/track';
import { codeIsLive, codeMatches, euro, priceFor, lisbonToday, type CateringOffer } from '@/lib/catering-offer';

// Photos beside the "what's included" lines, in order
const INCLUDE_PHOTOS = [
  '/images/menu/items/salads/madre-mia-best-v2.webp',
  '/images/menu/items/starters/0001730936106-Falafel-Bites.png',
  '/images/menu/items/starters/SUPER-HUMMUS-HD.webp',
  '/images/menu/items/desserts/date-snickers-bar-prato.webp',
];

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-brand-secondary-dark bg-white text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-accent';

export default function CateringTableOrder({ offer }: { offer: CateringOffer }) {
  const t = useTranslations('catering.order');
  const locale = useLocale();
  const isPt = locale === 'pt';
  const name = isPt ? offer.name_pt : offer.name_en;
  const intro = isPt ? offer.text_pt : offer.text_en;
  const includes = (isPt ? offer.includes_pt : offer.includes_en).split('\n').map((l) => l.trim()).filter(Boolean);
  const codeLive = codeIsLive(offer);

  const startPeople = Math.min(offer.max, Math.max(offer.min, 10));
  const [people, setPeople] = useState(startPeople);
  const [step, setStep] = useState<'pick' | 'form' | 'sending' | 'done'>('pick');
  const [form, setForm] = useState({ name: '', phone: '', email: '', date: '', time: '', address: '', code: '', note: '' });
  const [fulfilment, setFulfilment] = useState<'pickup' | 'delivery'>('pickup');
  const [error, setError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const loadTime = useRef(Date.now());
  const { executeRecaptcha } = useRecaptcha();

  const codeOk = codeMatches(offer, form.code);
  const price = useMemo(() => priceFor(offer, people, codeOk), [offer, people, codeOk]);

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('sending');
    setError('');
    try {
      const recaptchaToken = await executeRecaptcha('catering_order');
      const res = await fetch('/api/catering/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          people,
          fulfilment,
          locale,
          recaptchaToken,
          _hp: honeypot,
          _timestamp: loadTime.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('error'));
        setStep('form');
        return;
      }
      trackEvent('generate_lead', { form_type: 'catering_order', people, value: price.total, currency: 'EUR' });
      setStep('done');
    } catch {
      setError(t('error'));
      setStep('form');
    }
  };

  return (
    <section id="order" className="page-section bg-white">
      <div className="section-container max-w-5xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="heading-lg text-brand-primary mb-4">{name}</h2>
          <p className="text-lg text-gray-600">{intro}</p>
        </div>

        <div className="bg-white rounded-[30px] shadow-brand border border-brand-secondary-light p-6 sm:p-10 flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* What's included */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            <h3 className="text-2xl font-bold text-brand-primary">{t('includedTitle')}</h3>
            {includes.map((line, i) => (
              <div key={line + i} className="flex items-center gap-4">
                {INCLUDE_PHOTOS[i] ? (
                  <Image
                    src={INCLUDE_PHOTOS[i]}
                    alt=""
                    width={72}
                    height={72}
                    className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <span className="w-16 h-16 rounded-full bg-brand-secondary-light flex items-center justify-center flex-shrink-0">
                    <Check className="w-6 h-6 text-brand-primary" />
                  </span>
                )}
                <p className="text-lg text-brand-primary font-semibold">{line}</p>
              </div>
            ))}
          </div>

          {/* Counter and total */}
          <div className="flex-1 min-w-0 lg:max-w-sm bg-brand-secondary-light rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
            <p className="text-lg font-bold text-brand-primary">{t('howMany')}</p>
            <div className="flex items-center justify-between bg-white rounded-full p-2">
              <button
                type="button"
                onClick={() => setPeople((n) => Math.max(offer.min, n - 1))}
                disabled={people <= offer.min || step === 'sending' || step === 'done'}
                aria-label={t('less')}
                className="w-12 h-12 rounded-full bg-brand-primary text-white flex items-center justify-center disabled:opacity-40"
              >
                <Minus className="w-5 h-5" />
              </button>
              <p className="text-3xl font-bold text-brand-primary" aria-live="polite">{people}</p>
              <button
                type="button"
                onClick={() => setPeople((n) => Math.min(offer.max, n + 1))}
                disabled={people >= offer.max || step === 'sending' || step === 'done'}
                aria-label={t('more')}
                className="w-12 h-12 rounded-full bg-brand-primary text-white flex items-center justify-center disabled:opacity-40"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="text-center">
              {codeOk && <p className="text-gray-500 line-through">{euro(price.subtotal)}</p>}
              <p className="text-5xl font-bold text-brand-primary leading-tight">{euro(price.total)}</p>
              <p className="text-gray-600 mt-1">{t('perPerson', { price: euro(offer.price) })}</p>
            </div>
            {codeLive && (
              <p className="bg-white border-2 border-dashed border-[#C8102E] rounded-2xl px-4 py-3 text-center text-sm">
                <strong className="text-[#C8102E]">{t('codeOffer', { percent: offer.codePercent })}</strong>{' '}
                {t('withCode')} <strong className="font-mono tracking-wider">{offer.code}</strong>
              </p>
            )}
            {step === 'pick' && (
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setTimeout(() => document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
                }}
                className="btn-primary w-full justify-center text-lg"
              >
                {t('orderFor', { people })}
              </button>
            )}
            <p className="text-center text-sm text-gray-600">{t('pickupOrDelivery')}</p>
          </div>
        </div>

        {/* Order form */}
        {(step === 'form' || step === 'sending') && (
          <form
            id="order-form"
            onSubmit={submit}
            className="mt-8 bg-white rounded-[30px] shadow-brand border border-brand-secondary-light p-6 sm:p-10 flex flex-col gap-5 scroll-mt-28"
          >
            <HoneypotField value={honeypot} onChange={setHoneypot} />
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-2xl font-bold text-brand-primary">{t('formTitle')}</h3>
              <p className="text-gray-600">
                {name} · <strong className="text-brand-primary">{t('peopleCount', { people })} · {euro(price.total)}</strong>
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <label className="form-label flex flex-col gap-1.5">
                {t('name')} *
                <input required minLength={2} maxLength={100} name="name" autoComplete="name" value={form.name} onChange={change} className={inputClass} />
              </label>
              <label className="form-label flex flex-col gap-1.5">
                {t('phone')} *
                <input required minLength={6} maxLength={30} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={change} className={inputClass} />
              </label>
              <label className="form-label flex flex-col gap-1.5">
                {t('day')} *
                <input required name="date" type="date" min={lisbonToday()} value={form.date} onChange={change} className={inputClass} />
              </label>
              <label className="form-label flex flex-col gap-1.5">
                {t('time')}
                <input name="time" type="time" value={form.time} onChange={change} className={inputClass} />
              </label>
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="form-label mb-2">{t('howTitle')}</legend>
              <div className="flex flex-wrap gap-3">
                {(['pickup', 'delivery'] as const).map((opt) => (
                  <label
                    key={opt}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border-2 cursor-pointer font-semibold ${
                      fulfilment === opt ? 'border-brand-primary bg-brand-primary text-white' : 'border-brand-primary text-brand-primary'
                    }`}
                  >
                    <input
                      type="radio"
                      name="fulfilment"
                      value={opt}
                      checked={fulfilment === opt}
                      onChange={() => setFulfilment(opt)}
                      className="sr-only"
                    />
                    {fulfilment === opt && <Check className="w-4 h-4" />}
                    {t(opt)}
                  </label>
                ))}
              </div>
            </fieldset>
            {fulfilment === 'delivery' && (
              <label className="form-label flex flex-col gap-1.5">
                {t('address')} *
                <input required minLength={5} maxLength={300} name="address" autoComplete="street-address" value={form.address} onChange={change} className={inputClass} />
                <span className="text-sm font-normal text-gray-500">{t('deliveryNote')}</span>
              </label>
            )}
            <div className="grid sm:grid-cols-2 gap-5">
              <label className="form-label flex flex-col gap-1.5">
                {t('email')}
                <input name="email" type="email" maxLength={255} autoComplete="email" value={form.email} onChange={change} className={inputClass} />
              </label>
              <label className="form-label flex flex-col gap-1.5">
                {t('code')}
                <input name="code" maxLength={40} value={form.code} onChange={change} className={`${inputClass} uppercase`} />
                {form.code && (
                  <span className={`text-sm font-normal ${codeOk ? 'text-green-700' : 'text-gray-500'}`}>
                    {codeOk ? t('codeOk', { percent: offer.codePercent }) : t('codeNo')}
                  </span>
                )}
              </label>
            </div>
            <label className="form-label flex flex-col gap-1.5">
              {t('note')}
              <textarea name="note" rows={3} maxLength={2000} value={form.note} onChange={change} placeholder={t('notePlaceholder')} className={`${inputClass} resize-y`} />
            </label>
            {error && (
              <p className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </p>
            )}
            <div className="flex flex-col gap-2 items-start">
              <button type="submit" disabled={step === 'sending'} className="btn-primary text-lg disabled:opacity-60">
                {step === 'sending' ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {t('send')}
              </button>
              <p className="text-sm text-gray-600">{t('nothingToPay')}</p>
            </div>
          </form>
        )}

        {step === 'done' && (
          <div role="status" className="mt-8 bg-brand-primary text-white rounded-[30px] p-8 sm:p-10 text-center flex flex-col items-center gap-3">
            <CheckCircle className="w-12 h-12 text-brand-accent" />
            <h3 className="text-2xl sm:text-3xl font-bold">{t('doneTitle')}</h3>
            <p className="text-brand-secondary text-lg max-w-xl">{t('doneText', { name, people })}</p>
          </div>
        )}

        <p className="mt-8 text-center text-gray-600 text-lg leading-relaxed">
          {t('otherOffers', { salads: euro(offer.saladsFrom), bar: euro(offer.saladBarFrom) })}{' '}
          <a href="#quote" className="font-bold text-brand-primary underline underline-offset-2">
            {t('justAsk')}
          </a>
        </p>
      </div>
    </section>
  );
}
