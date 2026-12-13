'use client';

// ============================================
// FILE: app/admin/pages/catering-offer/page.tsx
// Admin screen for the catering table offer (e.g. the Christmas table):
// price per person, group size, texts, discount code and the "from" prices
// of the other offers. Stored as settings with the prefix "catering_offer_".
// Orders arrive in Leads > Catering.
// ============================================

import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Toggle, SaveButton, SectionCard } from '@/components/admin/shared';
import { OFFER_DEFAULTS, OFFER_KEYS, offerFromSettings, priceFor, euro, codeIsLive, type CateringOffer } from '@/lib/catering-offer';

const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent';
const labelClass = 'block text-sm font-medium text-gray-700';

export default function CateringOfferAdmin() {
  const [offer, setOffer] = useState<CateringOffer>(OFFER_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/settings');
        setOffer(offerFromSettings(res.ok ? await res.json() : {}));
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
  const setNum = (key: 'price' | 'min' | 'max' | 'codePercent' | 'saladsFrom' | 'saladBarFrom', raw: string) => {
    const n = parseFloat(raw.replace(',', '.'));
    set(key, Number.isFinite(n) ? n : 0);
  };

  const problems: string[] = [];
  if (offer.price <= 0) problems.push('The price per person must be more than 0.');
  if (offer.min < 1 || offer.max < offer.min) problems.push('The maximum number of people must be at least the minimum.');
  if (offer.codeActive && !offer.code.trim()) problems.push('The discount is on but the code is empty.');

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

  const example = priceFor(offer, 10, false);
  const exampleCode = priceFor(offer, 10, true);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#013036] mb-1">Catering offer</h1>
        <p className="text-sm text-gray-500">
          The table offer with its order form on the catering page. Orders arrive in Leads &gt; Catering and by email.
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

      <SectionCard title="The offer" description="Switch it off to hide the offer and the order form. The normal quote form stays.">
        <Toggle label="Show the offer and order form" checked={offer.active} onChange={(v) => set('active', v)} />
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
            <label className={labelClass}>Short text (Portuguese)</label>
            <textarea rows={3} value={offer.text_pt} onChange={(e) => set('text_pt', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Short text (English)</label>
            <textarea rows={3} value={offer.text_en} onChange={(e) => set('text_en', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>What is included (Portuguese, one per line)</label>
            <textarea rows={4} value={offer.includes_pt} onChange={(e) => set('includes_pt', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>What is included (English, one per line)</label>
            <textarea rows={4} value={offer.includes_en} onChange={(e) => set('includes_en', e.target.value)} className={inputClass} />
          </div>
        </div>
        <p className="text-xs text-gray-500">
          The first four lines get a photo: salad, Falafel Bites, Super Hummus, dessert. Further lines get a tick.
        </p>
      </SectionCard>

      <SectionCard title="Discount code" description="Shown in a box above the order button, and checked when the order is sent.">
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

      <SectionCard title="Other offers" description="Shown in one line under the offer, with a link to the quote form.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Salads only, from (€ per person)</label>
            <input type="number" step="0.10" min="0" value={offer.saladsFrom} onChange={(e) => setNum('saladsFrom', e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Salad bar, from (€ per person)</label>
            <input type="number" step="0.10" min="0" value={offer.saladBarFrom} onChange={(e) => setNum('saladBarFrom', e.target.value)} className={inputClass} />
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
