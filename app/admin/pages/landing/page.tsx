'use client';

// ============================================
// FILE: app/admin/pages/landing/page.tsx
// Admin screen for the ad landing pages (/visita and /en/visit):
// the in-store offer, the pickup button, the photos and the four dishes.
// Everything is stored as settings with a "visit_" prefix.
// ============================================

import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Toggle, SaveButton, SectionCard, ImageUpload, UrlField } from '@/components/admin/shared';

interface LandingSettings {
  visit_offer_active: boolean;
  visit_offer_text_pt: string;
  visit_offer_text_en: string;
  visit_offer_code: string;
  visit_pickup_active: boolean;
  visit_pickup_url: string;
  visit_entrance_image: string;
  visit_hero_image: string;
}

interface MenuOption {
  id: string;
  name_en: string;
  price: number;
  available: boolean;
  category?: { name_en?: string } | null;
}

const DEFAULTS: LandingSettings = {
  visit_offer_active: false,
  visit_offer_text_pt: '',
  visit_offer_text_en: '',
  visit_offer_code: '',
  visit_pickup_active: false,
  visit_pickup_url: 'https://order.thehappysalad.com',
  visit_entrance_image: '',
  visit_hero_image: '',
};

const DISH_SLOTS = 4;
const inputClass =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent';

const asBool = (value: unknown) => value === true || value === 'true';
const asText = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);

export default function LandingPageAdmin() {
  const [data, setData] = useState<LandingSettings>(DEFAULTS);
  const [dishes, setDishes] = useState<string[]>(Array(DISH_SLOTS).fill(''));
  const [menu, setMenu] = useState<MenuOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [settingsRes, menuRes] = await Promise.all([
          fetch('/api/admin/settings'),
          fetch('/api/admin/menu/items'),
        ]);
        const s = settingsRes.ok ? await settingsRes.json() : {};
        const items = menuRes.ok ? await menuRes.json() : [];

        setData({
          visit_offer_active: asBool(s.visit_offer_active),
          visit_offer_text_pt: asText(s.visit_offer_text_pt),
          visit_offer_text_en: asText(s.visit_offer_text_en),
          visit_offer_code: asText(s.visit_offer_code),
          visit_pickup_active: asBool(s.visit_pickup_active),
          visit_pickup_url: asText(s.visit_pickup_url) || DEFAULTS.visit_pickup_url,
          visit_entrance_image: asText(s.visit_entrance_image),
          visit_hero_image: asText(s.visit_hero_image),
        });

        const ids: string[] = Array.isArray(s.visit_top_seller_ids)
          ? s.visit_top_seller_ids.filter((id: unknown) => typeof id === 'string')
          : [];
        setDishes(Array.from({ length: DISH_SLOTS }, (_, i) => ids[i] || ''));

        if (Array.isArray(items)) {
          setMenu(
            items
              .filter((item: MenuOption) => item.available)
              .sort((a: MenuOption, b: MenuOption) =>
                `${a.category?.name_en || ''} ${a.name_en}`.localeCompare(
                  `${b.category?.name_en || ''} ${b.name_en}`
                )
              )
          );
        }
      } catch {
        setError('Could not load the current settings. Reload the page and try again.');
      }
      setLoading(false);
    };
    load();
  }, []);

  const set = <K extends keyof LandingSettings>(key: K, value: LandingSettings[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const setDish = (slot: number, id: string) => {
    setDishes((prev) => prev.map((current, i) => (i === slot ? id : current)));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const uniqueDishes = dishes.filter((id, i) => id && dishes.indexOf(id) === i);
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          visit_offer_code: data.visit_offer_code.trim(),
          visit_top_seller_ids: uniqueDishes,
        }),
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

  const offerIncomplete =
    data.visit_offer_active && (!data.visit_offer_text_pt.trim() || !data.visit_offer_text_en.trim());

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#013036] mb-1">Ad landing page</h1>
        <p className="text-sm text-gray-500">
          The page people land on from Google Ads. It has no site menu and no delivery links.
          Changes show on the site as soon as you save.
        </p>
        <div className="flex flex-wrap gap-4 mt-3 text-sm">
          <a href="/visita" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#013036] font-medium underline">
            Portuguese page: /visita <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a href="/en/visit" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#013036] font-medium underline">
            English page: /en/visit <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* ── In-store offer ── */}
      <SectionCard
        title="In-store offer"
        description="A highlighted box under the headline. Shown only on the landing pages, never on the rest of the site."
      >
        <Toggle
          label="Show the offer"
          checked={data.visit_offer_active}
          onChange={(v) => set('visit_offer_active', v)}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Offer text (Portuguese)</label>
            <input
              type="text"
              value={data.visit_offer_text_pt}
              onChange={(e) => set('visit_offer_text_pt', e.target.value)}
              placeholder="10% de desconto na sua primeira visita"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Offer text (English)</label>
            <input
              type="text"
              value={data.visit_offer_text_en}
              onChange={(e) => set('visit_offer_text_en', e.target.value)}
              placeholder="10% off your first visit"
              className={inputClass}
            />
          </div>
        </div>
        <div className="space-y-1 max-w-xs">
          <label className="block text-sm font-medium text-gray-700">Code to show at the counter</label>
          <input
            type="text"
            value={data.visit_offer_code}
            onChange={(e) => set('visit_offer_code', e.target.value.toUpperCase())}
            placeholder="HAPPY10"
            className={`${inputClass} font-mono tracking-widest`}
          />
          <p className="text-xs text-gray-500">Leave empty for an offer without a code.</p>
        </div>
        {offerIncomplete && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            The offer only appears in a language that has its text filled in.
          </p>
        )}
      </SectionCard>

      {/* ── Pickup button ── */}
      <SectionCard
        title="Pickup button"
        description="Adds an “Order for pickup” button next to “Find us”. Keep it off until Click & Collect is confirmed."
      >
        <Toggle
          label="Show the “Order for pickup” button"
          checked={data.visit_pickup_active}
          onChange={(v) => set('visit_pickup_active', v)}
        />
        <UrlField
          label="Pickup ordering address"
          value={data.visit_pickup_url}
          onChange={(v) => set('visit_pickup_url', v)}
          placeholder="https://order.thehappysalad.com"
        />
      </SectionCard>

      {/* ── Photos ── */}
      <SectionCard
        title="Photos"
        description="The entrance photo helps people recognise the door from the street."
      >
        <ImageUpload
          label="Street entrance photo"
          value={data.visit_entrance_image}
          onChange={(v) => set('visit_entrance_image', v)}
          onClear={() => set('visit_entrance_image', '')}
        />
        <p className="text-xs text-gray-500 -mt-2">Until a photo is added, the page shows the address and the map side by side.</p>
        <ImageUpload
          label="Background photo behind the headline"
          value={data.visit_hero_image}
          onChange={(v) => set('visit_hero_image', v)}
          onClear={() => set('visit_hero_image', '')}
        />
        <p className="text-xs text-gray-500 -mt-2">Leave empty to use the homepage banner photo.</p>
      </SectionCard>

      {/* ── Dishes ── */}
      <SectionCard
        title="Top sellers"
        description="Up to four dishes. Name, photo, description and price come from the menu, so they stay in step with it."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dishes.map((selected, slot) => (
            <div key={slot} className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Dish {slot + 1}</label>
              <select
                value={selected}
                onChange={(e) => setDish(slot, e.target.value)}
                className={inputClass}
              >
                <option value="">— none —</option>
                {menu.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.category?.name_en ? `${item.category.name_en}: ` : ''}
                    {item.name_en} ({item.price.toFixed(2)} €)
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500">
          If all four are empty, the page shows the Make Your Own and Kalius Caesar salads and wraps.
        </p>
      </SectionCard>

      <div className="flex items-center gap-3 pb-8">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </div>
  );
}
