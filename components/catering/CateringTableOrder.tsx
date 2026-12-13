'use client';

// ============================================
// FILE: components/catering/CateringTableOrder.tsx
// The catering page while the catering offer is switched on (Admin > Pages >
// Catering offer): a top card on the cover photo with the discount code (copy
// button), three choices (salad bowls, the party table, a salad bar), extras,
// and one order form. Orders go to /api/catering/order and appear in
// Admin > Leads > Catering. Every price and the top texts come from the admin.
// ============================================

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { AlertCircle, Check, CheckCircle, Copy, Loader2, Snowflake } from 'lucide-react';
import HoneypotField from '@/components/shared/HoneypotField';
import { useRecaptcha } from '@/lib/useRecaptcha';
import { trackEvent } from '@/lib/track';
import {
  codeIsLive,
  codeMatches,
  estimateFor,
  euro,
  extraPrice,
  lisbonToday,
  maxSaladsFor,
  EXTRA_KEYS,
  type CateringExtra,
  type CateringOffer,
  type CateringOption,
  type CateringSalad,
} from '@/lib/catering-offer';

const PHOTOS = {
  hero: '/images/homepage/hero/hero-table.webp',
  bowls: '/images/menu/items/salads/madre-mia-best-v2.webp',
  party: '/images/menu/items/starters/0001730936106-Falafel-Bites.png',
  bar: '/images/menu/items/salads/MAKE-YOUR-OWN-SALAD.webp',
  falafel: '/images/menu/items/starters/0001730936106-Falafel-Bites.png',
  hummus: '/images/menu/items/starters/SUPER-HUMMUS-HD.webp',
  sweets: '/images/menu/items/desserts/date-snickers-bar-prato.webp',
};
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w';

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-brand-secondary-dark bg-white text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-accent';

export default function CateringTableOrder({ offer, salads = [] }: { offer: CateringOffer; salads?: CateringSalad[] }) {
  const t = useTranslations('catering.xmas');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const isPt = locale === 'pt';
  const codeLive = codeIsLive(offer);

  const [option, setOption] = useState<CateringOption>('party');
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [people, setPeople] = useState(String(Math.max(offer.min, 10)));
  const [extras, setExtras] = useState<CateringExtra[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [fulfilment, setFulfilment] = useState<'pickup' | 'delivery'>('pickup');
  const [form, setForm] = useState({ name: '', phone: '', email: '', company: '', nif: '', date: '', time: '', address: '', code: '', note: '' });
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const loadTime = useRef(Date.now());
  const { executeRecaptcha } = useRecaptcha();

  const peopleNum = Math.max(0, parseInt(people, 10) || 0);
  const codeOk = codeMatches(offer, form.code);
  const maxSalads = maxSaladsFor(peopleNum);
  const chosen = useMemo(
    () =>
      picked
        .map((slug) => salads.find((s) => s.slug === slug))
        .filter((s): s is CateringSalad => !!s)
        .slice(0, maxSalads),
    [picked, salads, maxSalads],
  );
  const wantsSalads = option !== 'bar' && salads.length > 0;
  const est = useMemo(
    () => estimateFor(offer, option, peopleNum, extras, codeOk, chosen.map((s) => s.price)),
    [offer, option, peopleNum, extras, codeOk, chosen],
  );
  const saladName = (s: CateringSalad) => (isPt ? s.name_pt : s.name_en);
  const dearer = chosen.filter((s) => s.price > offer.saladsFrom);
  const toggleSalad = (slug: string) => {
    setError('');
    setPicked((list) => {
      const current = list.slice(0, maxSalads);
      if (current.includes(slug)) return current.filter((x) => x !== slug);
      return current.length < maxSalads ? [...current, slug] : current;
    });
  };

  const optionLabel = (o: CateringOption) => (o === 'party' ? (isPt ? offer.name_pt : offer.name_en) : t(o === 'bowls' ? 'bowlsTitle' : 'barTitle'));

  const openForm = (o: CateringOption) => {
    setOption(o);
    setFormOpen(true);
    setStatus('idle');
    setTimeout(() => document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(offer.code);
    } catch {
      // Older browsers: fall back to selecting a temporary field
      const el = document.createElement('textarea');
      el.value = offer.code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };
  const toggleExtra = (x: CateringExtra) =>
    setExtras((list) => (list.includes(x) ? list.filter((e) => e !== x) : [...list, x]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (peopleNum < offer.min || peopleNum > offer.max) {
      setError(t('peopleRange', { min: offer.min, max: offer.max }));
      return;
    }
    if (wantsSalads && chosen.length === 0) {
      setError(t('saladsNeeded'));
      document.getElementById('salad-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setStatus('sending');
    setError('');
    try {
      const recaptchaToken = await executeRecaptcha('catering_order');
      const res = await fetch('/api/catering/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          option,
          extras,
          salads: option === 'bar' ? [] : chosen.map((s) => s.slug),
          people: peopleNum,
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
        setStatus('idle');
        return;
      }
      trackEvent('generate_lead', { form_type: `catering_${option}`, people: peopleNum, value: est.total, currency: 'EUR' });
      setStatus('done');
    } catch {
      setError(t('error'));
      setStatus('idle');
    }
  };

  const cards: { key: CateringOption; title: string; text: string; price: string; from: boolean; photo: string; featured?: boolean; cta: string }[] = [
    { key: 'bowls', title: t('bowlsTitle'), text: t('bowlsText'), price: euro(offer.saladsFrom), from: true, photo: PHOTOS.bowls, cta: t('bowlsCta') },
    {
      key: 'party',
      title: isPt ? offer.name_pt : offer.name_en,
      text: isPt ? offer.text_pt : offer.text_en,
      price: euro(offer.price),
      from: false,
      photo: PHOTOS.party,
      featured: true,
      cta: t('partyCta'),
    },
    { key: 'bar', title: t('barTitle'), text: t('barText'), price: euro(offer.saladBarFrom), from: true, photo: PHOTOS.bar, cta: t('barCta') },
  ];

  return (
    <>
      {/* ===== Top: cover photo with a card ===== */}
      <section className="relative bg-white">
        <div className="relative h-[360px] sm:h-[480px] lg:h-[560px]">
          <Image src={PHOTOS.hero} alt={t('heroAlt')} fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="section-container relative">
          <div className="relative -mt-24 sm:-mt-36 max-w-2xl bg-white rounded-[28px] p-6 sm:p-10 shadow-[0_18px_50px_rgba(1,48,54,0.18)]">
            <p className="inline-flex items-center gap-2 font-bold text-sm text-[#C8102E] mb-3">
              <Snowflake className="w-4 h-4" />
              {isPt ? offer.heroBadge_pt : offer.heroBadge_en}
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold text-brand-primary leading-tight mb-4">
              {isPt ? offer.heroTitle_pt : offer.heroTitle_en}
            </h1>
            <p className="text-lg text-gray-600 mb-7">{isPt ? offer.heroText_pt : offer.heroText_en}</p>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#tables" className="btn-primary text-lg">
                {t('pickTable')}
              </a>
              {codeLive && (
                <div className="inline-flex items-center gap-3 border-2 border-dashed border-[#C8102E] rounded-2xl pl-4 pr-2 py-2">
                  <p className="text-sm leading-snug">
                    <strong className="text-[#C8102E]">{t('codeOffer', { percent: offer.codePercent })}</strong>{' '}
                    {t('withCode')} <strong className="font-mono tracking-wider">{offer.code}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={copyCode}
                    aria-label={t('copyCode')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary text-white text-xs font-bold px-3 py-2 hover:bg-brand-primary-light transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? t('copied') : t('copy')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="h-12 sm:h-16" aria-hidden="true" />
      </section>

      {/* ===== Pick your table ===== */}
      <section id="tables" className="bg-white pb-16 scroll-mt-24">
        <div className="section-container">
          <h2 className="heading-lg text-brand-primary text-center mb-8">{t('pickTable')}</h2>
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {cards.map((c) => (
              <article
                key={c.key}
                className={`relative rounded-[26px] overflow-hidden flex flex-col ${
                  c.featured ? 'order-first md:order-none bg-brand-primary text-white shadow-[0_18px_40px_rgba(1,48,54,0.22)]' : 'bg-[#f7f9f5]'
                }`}
              >
                {c.featured && (
                  <span className="absolute top-4 left-4 z-10 bg-brand-accent text-brand-primary font-bold text-xs px-3 py-1.5 rounded-full">
                    {t('ourPick')}
                  </span>
                )}
                <div className="relative aspect-[4/3]">
                  <Image src={c.photo} alt={c.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                </div>
                <div className="p-6 flex flex-col gap-2.5 flex-1">
                  <h3 className={`text-2xl font-bold ${c.featured ? 'text-white' : 'text-brand-primary'}`}>{c.title}</h3>
                  <p className={`flex-1 ${c.featured ? 'text-brand-secondary' : 'text-gray-600'}`}>{c.text}</p>
                  <p className={`mt-1 mb-3 ${c.featured ? 'text-brand-secondary' : 'text-gray-600'}`}>
                    {c.from ? `${t('from')} ` : ''}
                    <strong className={`text-2xl ${c.featured ? 'text-white' : 'text-brand-primary'}`}>{c.price}</strong> {t('perPerson')}
                  </p>
                  <button
                    type="button"
                    onClick={() => openForm(c.key)}
                    className={
                      c.featured
                        ? 'w-full rounded-full bg-brand-accent text-brand-primary font-bold py-3.5 hover:brightness-95 transition'
                        : 'w-full rounded-full border-2 border-brand-primary text-brand-primary font-bold py-3 hover:bg-brand-primary hover:text-white transition-colors'
                    }
                  >
                    {c.cta}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap justify-center gap-x-10 gap-y-3 font-semibold text-brand-primary">
            {[t('sameDay'), t('pickupDelivery'), t('fromPeople', { min: offer.min })].map((line) => (
              <p key={line} className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-700" />
                {line}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Extras ===== */}
      <section className="bg-[#f7f9f5] py-14">
        <div className="section-container">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary mb-6">{t('extrasTitle')}</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {EXTRA_KEYS.map((x) => (
              <div key={x} className="flex items-center gap-4 bg-white rounded-2xl p-3.5">
                <Image src={PHOTOS[x]} alt="" width={84} height={84} className="w-[84px] h-[84px] rounded-full object-cover flex-shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-bold text-brand-primary">{t(`extra_${x}`)}</h3>
                  <p className="text-sm text-gray-600">
                    {t(`extra_${x}_sub`)} · <strong className="text-brand-primary whitespace-nowrap">{euro(extraPrice(offer, x))}</strong>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Order form ===== */}
      {formOpen && (
        <section className="bg-[#f7f9f5] py-14">
          <div className="section-container max-w-6xl">
            {status === 'done' ? (
              <div role="status" className="bg-brand-primary text-white rounded-[30px] p-8 sm:p-10 text-center flex flex-col items-center gap-3 max-w-3xl mx-auto">
                <CheckCircle className="w-12 h-12 text-brand-accent" />
                <h2 className="text-2xl sm:text-3xl font-bold">{t('doneTitle')}</h2>
                <p className="text-brand-secondary text-lg max-w-xl">
                  {t(option === 'bar' ? 'doneTextQuote' : 'doneText', { option: optionLabel(option), people: peopleNum })}
                </p>
              </div>
            ) : (
              <form id="order-form" onSubmit={submit} className="scroll-mt-28">
                <HoneypotField value={honeypot} onChange={setHoneypot} />
                <h2 className="text-3xl sm:text-4xl font-bold text-brand-primary mb-6">{t('formTitle')}</h2>
                <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-7 items-start">
                  {/* Left: the choices and the details */}
                  <div className="bg-white rounded-[30px] shadow-brand p-6 sm:p-9 flex flex-col gap-6 min-w-0">
                    <fieldset className="flex flex-col gap-2">
                      <legend className="form-label mb-2">{t('whatTitle')}</legend>
                      <div className="flex flex-wrap gap-3">
                        {(['bowls', 'party', 'bar'] as CateringOption[]).map((o) => (
                          <label
                            key={o}
                            className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border-2 cursor-pointer font-semibold ${
                              option === o ? 'border-brand-primary bg-brand-primary text-white' : 'border-brand-primary text-brand-primary'
                            }`}
                          >
                            <input type="radio" name="option" value={o} checked={option === o} onChange={() => setOption(o)} className="sr-only" />
                            {option === o && <Check className="w-4 h-4" />}
                            {optionLabel(o)}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <label className="form-label flex flex-col gap-1.5 max-w-[220px]">
                      {t('people')} *
                      <input
                        required
                        type="number"
                        inputMode="numeric"
                        min={offer.min}
                        max={offer.max}
                        value={people}
                        onChange={(e) => {
                          setPeople(e.target.value);
                          setError('');
                        }}
                        className={inputClass}
                      />
                    </label>

                    {wantsSalads && (
                      <fieldset id="salad-picker" className="flex flex-col gap-3 scroll-mt-28">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <legend className="text-xl font-bold text-brand-primary">{t('saladsTitle')}</legend>
                          <p className="text-sm font-bold text-green-700" aria-live="polite">
                            {t('saladsPicked', { n: chosen.length, max: maxSalads })}
                          </p>
                        </div>
                        <p className="text-gray-600 -mt-1">{t(option === 'party' ? 'saladsHintParty' : 'saladsHintBowls', { max: maxSalads })}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {salads.map((s) => {
                            const on = chosen.some((c) => c.slug === s.slug);
                            const full = !on && chosen.length >= maxSalads;
                            const up = s.price - offer.saladsFrom;
                            return (
                              <button
                                key={s.slug}
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggleSalad(s.slug)}
                                className={`relative text-left rounded-2xl bg-white p-1.5 border-[3px] transition ${
                                  on ? 'border-brand-primary' : 'border-[#e5efe1] hover:border-brand-secondary-dark'
                                } ${full ? 'opacity-45' : ''}`}
                              >
                                <span className="relative block aspect-square rounded-xl overflow-hidden bg-brand-secondary-light">
                                  {s.image && (
                                    <Image src={s.image} alt="" fill sizes="(min-width: 768px) 160px, 45vw" className="object-cover" />
                                  )}
                                  {on && (
                                    <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-brand-primary flex items-center justify-center">
                                      <Check className="w-4 h-4 text-brand-accent" strokeWidth={3} />
                                    </span>
                                  )}
                                </span>
                                <span className="block px-1 pt-2 font-bold text-brand-primary leading-tight">{saladName(s)}</span>
                                <span className={`block px-1 pb-1 text-sm font-semibold ${up > 0 ? 'text-amber-800' : 'text-green-700'}`}>
                                  {option === 'party'
                                    ? up > 0
                                      ? `+${euro(up)} ${t('pp')}`
                                      : t('included')
                                    : `${euro(s.price)} ${t('pp')}`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}

                    {option === 'bar' && (
                      <p className="rounded-2xl bg-brand-secondary-light px-5 py-4 text-brand-primary">{t('barExplain', { price: euro(offer.saladBarFrom) })}</p>
                    )}

                    <fieldset className="flex flex-col gap-2">
                      <legend className="form-label mb-2">{t('extrasPick')}</legend>
                      <div className="flex flex-wrap gap-3">
                        {EXTRA_KEYS.map((x) => (
                          <label
                            key={x}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 cursor-pointer text-sm font-semibold ${
                              extras.includes(x) ? 'border-brand-primary bg-brand-primary text-white' : 'border-gray-300 text-brand-primary'
                            }`}
                          >
                            <input type="checkbox" checked={extras.includes(x)} onChange={() => toggleExtra(x)} className="sr-only" />
                            {extras.includes(x) && <Check className="w-4 h-4" />}
                            {t(`extra_${x}`)} · {euro(extraPrice(offer, x))}
                          </label>
                        ))}
                      </div>
                    </fieldset>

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
                      <label className="form-label flex flex-col gap-1.5 sm:col-span-2">
                        {t('email')}
                        <input name="email" type="email" maxLength={255} autoComplete="email" value={form.email} onChange={change} className={inputClass} />
                      </label>
                      <label className="form-label flex flex-col gap-1.5">
                        {t('company')}
                        <input name="company" maxLength={120} autoComplete="organization" value={form.company} onChange={change} className={inputClass} />
                      </label>
                      <label className="form-label flex flex-col gap-1.5">
                        {t('nif')}
                        <input
                          name="nif"
                          maxLength={20}
                          inputMode="text"
                          pattern="[A-Za-z0-9 .\-]*"
                          value={form.nif}
                          onChange={change}
                          className={`${inputClass} uppercase`}
                        />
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
                            <input type="radio" name="fulfilment" value={opt} checked={fulfilment === opt} onChange={() => setFulfilment(opt)} className="sr-only" />
                            {fulfilment === opt && <Check className="w-4 h-4" />}
                            {t(opt)}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <label className="form-label flex flex-col gap-1.5">
                      {fulfilment === 'delivery' ? `${t('address')} *` : t('addressOptional')}
                      <input
                        required={fulfilment === 'delivery'}
                        minLength={fulfilment === 'delivery' ? 5 : undefined}
                        maxLength={300}
                        name="address"
                        autoComplete="street-address"
                        value={form.address}
                        onChange={change}
                        className={inputClass}
                      />
                      {fulfilment === 'delivery' && <span className="text-sm font-normal text-gray-500">{t('deliveryNote')}</span>}
                    </label>

                    <label className="form-label flex flex-col gap-1.5 max-w-sm">
                      {t('code')}
                      <input name="code" maxLength={40} value={form.code} onChange={change} className={`${inputClass} uppercase`} />
                      {form.code && (
                        <span className={`text-sm font-semibold ${codeOk ? 'text-green-700' : 'text-red-700'}`}>
                          {codeOk ? `✓ ${t('codeOk', { percent: offer.codePercent })}` : t('codeNo')}
                        </span>
                      )}
                    </label>

                    <label className="form-label flex flex-col gap-1.5">
                      {t('note')}
                      <textarea name="note" rows={3} maxLength={2000} value={form.note} onChange={change} placeholder={t('notePlaceholder')} className={`${inputClass} resize-y`} />
                    </label>
                  </div>

                  {/* Right: what they get and the price, with the send button */}
                  <aside aria-label={t('summaryTitle')} className="lg:sticky lg:top-28 bg-brand-primary text-white rounded-[30px] p-6 sm:p-8 flex flex-col gap-4">
                    <h3 className="text-2xl font-bold text-white">{t('summaryTitle')}</h3>
                    <p className="text-brand-secondary">{t('summaryFor', { option: optionLabel(option), people: peopleNum })}</p>

                    {wantsSalads && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-1">{t('summarySalads')}</p>
                        <p>{chosen.length ? chosen.map(saladName).join(', ') : t('summaryNoSalads', { max: maxSalads })}</p>
                      </div>
                    )}
                    {option === 'party' && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-1">{t('summaryIncluded')}</p>
                        <p>{t('partyIncludes')}</p>
                      </div>
                    )}
                    {extras.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-1">{t('summaryExtras')}</p>
                        <p>{extras.map((x) => t(`extra_${x}`)).join(', ')}</p>
                      </div>
                    )}

                    <dl className="border-t border-white/20 pt-4 flex flex-col gap-2 text-[15px]">
                      {option === 'party' && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-brand-secondary">{t('lineTable', { people: peopleNum, price: euro(offer.price) })}</dt>
                          <dd className="font-bold whitespace-nowrap">{euro(Math.round(offer.price * peopleNum * 100) / 100)}</dd>
                        </div>
                      )}
                      {option === 'party' && est.saladUp > 0 && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-brand-secondary">{t('lineDearer', { names: dearer.map(saladName).join(', ') })}</dt>
                          <dd className="font-bold whitespace-nowrap">+{euro(est.saladUp)}</dd>
                        </div>
                      )}
                      {option === 'bowls' && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-brand-secondary">{t('lineBowls', { people: peopleNum, price: euro(est.perPerson) })}</dt>
                          <dd className="font-bold whitespace-nowrap">{euro(est.base)}</dd>
                        </div>
                      )}
                      {option === 'bar' && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-brand-secondary">{t('lineBar', { price: euro(offer.saladBarFrom) })}</dt>
                          <dd className="font-bold whitespace-nowrap">{t('weSend')}</dd>
                        </div>
                      )}
                      {extras.map((x) => (
                        <div key={x} className="flex justify-between gap-3">
                          <dt className="text-brand-secondary">{t(`extra_${x}`)}</dt>
                          <dd className="font-bold whitespace-nowrap">{euro(extraPrice(offer, x))}</dd>
                        </div>
                      ))}
                      {codeOk && est.discount > 0 && (
                        <div className="flex justify-between gap-3 text-brand-accent">
                          <dt>{t('lineCode', { code: offer.code, percent: offer.codePercent })}</dt>
                          <dd className="font-bold whitespace-nowrap">-{euro(est.discount)}</dd>
                        </div>
                      )}
                    </dl>

                    {codeLive && !codeOk && (
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, code: offer.code }))}
                        className="self-start inline-flex items-center gap-2 rounded-full border-2 border-dashed border-brand-accent text-brand-accent font-bold text-sm px-4 py-2 hover:bg-white/5"
                      >
                        <Snowflake className="w-4 h-4" />
                        {t('applyCode', { code: offer.code, percent: offer.codePercent })}
                      </button>
                    )}

                    {!(option === 'bar' && extras.length === 0) && (
                      <div className="border-t border-white/20 pt-4 flex items-baseline justify-between gap-3">
                        <span className="text-lg font-bold">{t(option === 'bar' ? 'extrasTotal' : 'estimate')}</span>
                        <span className="text-3xl font-bold text-brand-accent whitespace-nowrap">{euro(est.total)}</span>
                      </div>
                    )}
                    {fulfilment === 'delivery' && <p className="text-sm text-brand-secondary -mt-2">{t('plusDelivery')}</p>}
                    <p className="text-sm text-brand-secondary">{t('priceNote')}</p>

                    {error && (
                      <p className="flex items-center gap-2 text-red-800 bg-red-50 rounded-xl px-4 py-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        {error}
                      </p>
                    )}
                    <button type="submit" disabled={status === 'sending'} className="btn-primary text-lg justify-center disabled:opacity-60">
                      {status === 'sending' ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                      {t(option === 'bar' ? 'sendQuote' : 'send')}
                    </button>
                    <p className="text-sm text-brand-secondary">{t('nothingToPay')}</p>
                  </aside>
                </div>
              </form>
            )}
          </div>
        </section>
      )}

      {/* ===== Closing band ===== */}
      <section className="bg-brand-accent">
        <div className="section-container py-12 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary mb-2">{t('bandTitle')}</h2>
            <p className="text-brand-primary text-lg">{t('bandText')}</p>
          </div>
          <button type="button" onClick={() => openForm(option)} className="rounded-full bg-brand-primary text-white font-bold text-lg px-8 py-4 hover:bg-brand-primary-light transition-colors">
            {t('bandCta')}
          </button>
        </div>
      </section>

      <section className="bg-brand-primary">
        <div className="section-container py-9 flex flex-wrap items-center justify-between gap-5">
          <p className="text-white text-xl font-semibold">{t('hungry')}</p>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
            {tCommon('findUs')}
          </a>
        </div>
      </section>
    </>
  );
}
