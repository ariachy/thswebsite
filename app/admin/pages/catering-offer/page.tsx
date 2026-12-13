'use client';

// ============================================
// FILE: app/admin/pages/catering-offer/page.tsx
// Admin screen for the catering table offer (the full table):
// price per person, group size, texts, discount code and the "from" prices
// of the other offers. Stored as settings with the prefix "catering_offer_".
// Orders arrive in Leads > Catering.
// ============================================

import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Toggle, SaveButton, SectionCard } from '@/components/admin/shared';
import { OFFER_DEFAULTS, OFFER_KEYS, offerFromSettings, estimateFor, euro, codeIsLive, type CateringOffer, CATERING_NOTIFY_DEFAULT, CATERING_NOTIFY_KEY, parseEmailList } from '@/lib/catering-offer';

const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent';
const labelClass = 'block text-sm font-medium text-gray-700';

export default function CateringOfferAdmin() {
  const [offer, setOffer] = useState<CateringOffer>(OFFER_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [notify, setNotify] = useState(CATERING_NOTIFY_DEFAULT.join(', '));

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/settings');
        const settings = res.ok ? await res.json() : {};
        setOffer(offerFromSettings(settings));
        const saved = parseEmailList(settings?.[CATERING_NOTIFY_KEY]);
        if (saved.length) setNotify(saved.join(', '));
      } catch {
        setError('Could not load the current settings. Reload the page and try again.');
      }
      setLoading(false);
    })();
  }, []);

  const set = <K extends keyof CateringOffer>(key: K, value: CateringOffer[K]) => {
    setOffer((o) => ({ ...o, [key]: value }));
    setSaved(false);
  };
  const setNum = (
    key: 'price' | 'min' | 'max' | 'codePercent' | 'saladsFrom' | 'saladDiscount' | 'saladBarFrom' | 'extraFalafel' | 'extraHummus' | 'extraSweets',
    raw: string
  ) => {
    const n = parseFloat(raw.replace(',', '.'));
    set(key, Number.isFinite(n) ? n : 0);
  };

  const problems: string[] = [];
  if (offer.price <= 0) problems.push('The price per person must be more than 0.');
  if (offer.min < 1 || offer.max < offer.min) problems.push('The maximum number of people must be at least the minimum.');
  if (offer.codeActive && !offer.code.trim()) problems.push('The discount is on but the code is empty.');
  if (parseEmailList(notify).length === 0) problems.push('Add at least one valid email address for new orders.');

  const handleSave = async () => {
    if (problems.length) {
      setError(problems[0]);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const body: Record<string, unknown> = {};
      (Object.keys(OFFER_KEYS) as (keyof CateringOffer)[]).forEach((k) => {
        const v = offer[k];
        body[OFFER_KEYS[k]] = k === 'code' ? String(v).trim().toUpperCase() : v;
      });
      body[CATERING_NOTIFY_KEY] = parseEmailList(notify).join(', ');
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('save failed');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Could not save. Check that you are still logged in and try again.');
    }
    setSaving(false);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  const example = estimateFor(offer, 'party', 10, [], false);
  const exampleCode = estimateFor(offer, 'party', 10, [], true);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#013036] mb-1">Catering offer</h1>
        <p className="text-sm text-gray-500">
          The catering page with its three choices and order form. Orders arrive in Catering orders and by email.
          Changes show on the site as soon as you save.
        </p>
        <div className="flex flex-wrap gap-4 mt-3 text-sm">
          <a href="/pt/catering#order" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#013036] font-medium underline">
            Portuguese page <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a href="/en/catering#order" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#013036] font-medium underline">
            English page <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a href="/admin/leads" className="inline-flex items-center gap-1 text-[#013036] font-medium underline">
            See orders in Leads
          </a>
        </div>
      </div>

      <SectionCard title="Top of the page" description="The white card on the cover photo. The discount code box appears next to its button when the code is on.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(['pt', 'en'] as const).map((l) => (
            <div key={l} className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{l === 'pt' ? 'Portuguese' : 'English'}</p>
              <div className="space-y-1">
                <label className={labelClass}>Small line above the title</label>
                <input value={offer[`heroBadge_${l}`]} onChange={(e) => set(`heroBadge_${l}`, e.target.value)} className={inputClass} />
              </div>
              <div className="space-y-1">
                <label className={labelClass}>Title</label>
                <input value={offer[`heroTitle_${l}`]} onChange={(e) => set(`heroTitle_${l}`, e.target.value)} className={inputClass} />
              </div>
              <div className="space-y-1">
                <label className={labelClass}>Text</label>
                <textarea rows={2} value={offer[`heroText_${l}`]} onChange={(e) => set(`heroText_${l}`, e.target.value)} className={inputClass} />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="The party table" description="The highlighted middle card. Switch the offer off to go back to the normal catering page.">
        <Toggle label="Show the offer page (all three choices and the order form)" checked={offer.active} onChange={(v) => set('active', v)} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Price per person (€, VAT included)</label>
            <input type="number" step="0.10" min="0" value={offer.price} onChange={(e) => setNum('price', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Minimum people</label>
            <input type="number" step="1" min="1" value={offer.min} onChange={(e) => setNum('min', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Maximum people</label>
            <input type="number" step="1" min="1" value={offer.max} onChange={(e) => setNum('max', e.target.value)} className={inputClass} />
          </div>
        </div>
        <p className="text-sm text-gray-600">
          Example: 10 people = <strong>{euro(example.total)}</strong>
          {codeIsLive(offer) && <> ({euro(exampleCode.total)} with the code)</>}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Name (Portuguese)</label>
            <input value={offer.name_pt} onChange={(e) => set('name_pt', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Name (English)</label>
            <input value={offer.name_en} onChange={(e) => set('name_en', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Card text (Portuguese)</label>
            <textarea rows={3} value={offer.text_pt} onChange={(e) => set('text_pt', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Card text (English)</label>
            <textarea rows={3} value={offer.text_en} onChange={(e) => set('text_en', e.target.value)} className={inputClass} />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="New order emails"
        description="Every catering request is emailed here at once, marked high priority, with a button to open it in Catering orders."
      >
        <div className="space-y-1">
          <label className={labelClass}>Send new orders to (separate with commas)</label>
          <input
            value={notify}
            onChange={(e) => {
              setNotify(e.target.value);
              setSaved(false);
            }}
            className={inputClass}
          />
          <p className="text-xs text-gray-500">
            Will be sent to: {parseEmailList(notify).join(', ') || 'no valid address yet'}
          </p>
        </div>
      </SectionCard>

      <SectionCard title="Discount code" description="Shown in the top card with a copy button, and checked in the order form. Valid codes are marked in the order you receive.">
        <Toggle label="Discount code on" checked={offer.codeActive} onChange={(v) => set('codeActive', v)} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Code</label>
            <input value={offer.code} onChange={(e) => set('code', e.target.value.toUpperCase())} placeholder="NATAL10" className={`${inputClass} font-mono tracking-widest`} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Discount (%)</label>
            <input type="number" step="1" min="0" max="100" value={offer.codePercent} onChange={(e) => setNum('codePercent', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Last day (optional)</label>
            <input type="date" value={offer.codeUntil} onChange={(e) => set('codeUntil', e.target.value)} className={inputClass} />
          </div>
        </div>
        <p className="text-xs text-gray-500">After the last day the code stops working and its box disappears by itself.</p>
      </SectionCard>

      <SectionCard title="Other choices and extras" description="The salad bowls and salad bar cards, and the extras customers can add.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Lowest salad price (€ per person)</label>
            <input type="number" step="0.10" min="0" value={offer.saladsFrom} onChange={(e) => setNum('saladsFrom', e.target.value)} className={inputClass} />
            <p className="text-xs text-gray-500">Also what the party table includes; dearer salads add the difference.</p>
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Salads for groups: % off the menu price</label>
            <input type="number" step="1" min="0" max="90" value={offer.saladDiscount} onChange={(e) => setNum('saladDiscount', e.target.value)} className={inputClass} />
            <p className="text-xs text-gray-500">
              Rounded to the nearest 0,50 €. Today: 13,50 € on the menu = {euro(Math.max(offer.saladsFrom, Math.round(13.5 * (1 - offer.saladDiscount / 100) * 2) / 2))} pp;
              16,80 € = {euro(Math.max(offer.saladsFrom, Math.round(16.8 * (1 - offer.saladDiscount / 100) * 2) / 2))} pp. Menu prices come from Menu &gt; Items.
            </p>
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Salad bar, from (€ per person)</label>
            <input type="number" step="0.10" min="0" value={offer.saladBarFrom} onChange={(e) => setNum('saladBarFrom', e.target.value)} className={inputClass} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Falafel Bites tray (€)</label>
            <input type="number" step="0.10" min="0" value={offer.extraFalafel} onChange={(e) => setNum('extraFalafel', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Super Hummus to share (€)</label>
            <input type="number" step="0.10" min="0" value={offer.extraHummus} onChange={(e) => setNum('extraHummus', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>12 sweet bites (€)</label>
            <input type="number" step="0.10" min="0" value={offer.extraSweets} onChange={(e) => setNum('extraSweets', e.target.value)} className={inputClass} />
          </div>
        </div>
      </SectionCard>

      {problems.length > 0 && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{problems.join(' ')}</p>
      )}
      <div className="flex items-center gap-3">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </div>
  );
}
