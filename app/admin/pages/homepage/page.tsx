'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, GripVertical } from 'lucide-react';
import { TabBar, LangFields, ImageUpload, Toggle, SaveButton, Modal, SectionCard, StatusBadge, EmptyState, UrlField } from '@/components/admin/shared';

// ============================================
// HOMEPAGE ADMIN PAGE
// ============================================

export default function HomepagePage() {
  const [tab, setTab] = useState(0);
  const tabs = ['Hero Slides', 'Tagline', 'Concept Teaser', 'Why Us', 'Delivery'];

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-[#013036] mb-1">Homepage</h1>
      <p className="text-sm text-gray-500 mb-6">Manage all sections of the homepage</p>
      <TabBar tabs={tabs} active={tab} onChange={setTab} />
      {tab === 0 && <HeroSlidesTab />}
      {tab === 1 && <TaglineTab />}
      {tab === 2 && <ConceptTeaserTab />}
      {tab === 3 && <FeatureCardsTab />}
      {tab === 4 && <DeliveryTab />}
    </div>
  );
}

// ============================================
// HELPER: fetch/save PageSection
// ============================================

async function fetchSection(page: string, section: string) {
  const res = await fetch(`/api/admin/pages/sections?page=${page}`);
  const sections = await res.json();
  return Array.isArray(sections) ? sections.find((s: any) => s.section === section) || null : null;
}

async function saveSection(page: string, section: string, data: any) {
  const res = await fetch('/api/admin/pages/sections', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page, section, ...data }),
  });
  return res.json();
}

// ============================================
// TAB 1: HERO SLIDES
// ============================================

function HeroSlidesTab() {
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/pages/hero-slides');
    const data = await res.json();
    setSlides(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const openNew = () => {
    setEditing(null);
    setForm({ backgroundImage: '', headline_en: '', active: true, button1Active: true, button2Active: true });
    setModal(true);
  };

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({ ...s });
    setModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const url = editing ? `/api/admin/pages/hero-slides/${editing.id}` : '/api/admin/pages/hero-slides';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModal(false);
    await load();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this slide?')) return;
    await fetch(`/api/admin/pages/hero-slides/${id}`, { method: 'DELETE' });
    await load();
  };

  if (loading) return <p className="text-gray-500">Loading slides...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{slides.length} slide{slides.length !== 1 && 's'}</p>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#F9AF17] text-[#013036] font-medium rounded-lg hover:bg-[#e09e10]">
          <Plus className="w-4 h-4" /> Add Slide
        </button>
      </div>

      {slides.length === 0 ? (
        <EmptyState message="No hero slides yet" action="Add First Slide" onClick={openNew} />
      ) : (
        <div className="space-y-3">
          {slides.map((s) => (
            <div key={s.id} className="flex items-center gap-4 bg-white rounded-xl shadow-sm border p-4">
              <GripVertical className="w-4 h-4 text-gray-300" />
              {s.backgroundImage && <img src={s.backgroundImage} alt="" className="w-20 h-14 rounded-lg object-cover" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[#013036] truncate">{s.headline_en || 'Untitled'}</p>
                <p className="text-xs text-gray-400">Order: {s.order}</p>
              </div>
              <StatusBadge active={s.active} />
              <button onClick={() => openEdit(s)} className="p-2 hover:bg-gray-100 rounded-lg"><Edit2 className="w-4 h-4 text-gray-500" /></button>
              <button onClick={() => handleDelete(s.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4 text-red-400" /></button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Slide' : 'New Slide'} wide>
        <div className="space-y-5">
          <ImageUpload label="Background Image" value={form.backgroundImage} onChange={(v) => set('backgroundImage', v)} onClear={() => set('backgroundImage', '')} />
          <LangFields label="Headline" field="headline" data={form} onChange={set} />
          <LangFields label="Description Line 1" field="description1" data={form} onChange={set} />
          <LangFields label="Description Line 2" field="description2" data={form} onChange={set} />

          <div className="grid grid-cols-2 gap-6 pt-4 border-t">
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Button 1 (Primary)</h4>
              <Toggle label="Show Button" checked={form.button1Active ?? true} onChange={(v) => set('button1Active', v)} />
              <LangFields label="Button Text" field="button1Label" data={form} onChange={set} />
              <UrlField label="Button URL" value={form.button1Link || ''} onChange={(v) => set('button1Link', v)} placeholder="/menu" />
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Button 2 (Secondary)</h4>
              <Toggle label="Show Button" checked={form.button2Active ?? true} onChange={(v) => set('button2Active', v)} />
              <LangFields label="Button Text" field="button2Label" data={form} onChange={set} />
              <UrlField label="Button URL" value={form.button2Link || ''} onChange={(v) => set('button2Link', v)} placeholder="https://ubereats.com/..." />
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t">
            <Toggle label="Active" checked={form.active ?? true} onChange={(v) => set('active', v)} />
            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">Order</label>
              <input type="number" value={form.order ?? 0} onChange={(e) => set('order', parseInt(e.target.value) || 0)} className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button onClick={() => setModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <SaveButton saving={saving} onClick={handleSave} label={editing ? 'Update Slide' : 'Create Slide'} />
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============================================
// TAB 2: TAGLINE
// ============================================

function TaglineTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSection('homepage', 'tagline').then((s) => { setData(s || {}); setLoading(false); });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSection('homepage', 'tagline', data);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Tagline Bar" description="The scrolling text beneath the hero section">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />
      <LangFields label="Tagline Text" field="title" data={data} onChange={set} />
      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}

// ============================================
// TAB 3: CONCEPT TEASER - NOW WITH ALL FIELDS!
// ============================================

function ConceptTeaserTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSection('homepage', 'concept_teaser').then((s) => { setData(s || {}); setLoading(false); });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSection('homepage', 'concept_teaser', data);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Concept Teaser" description="The philosophy section with 4-image grid">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />

      {/* Badge */}
      <LangFields label="Badge Text" field="badge" data={data} onChange={set} placeholder="e.g. Our Philosophy" />

      {/* Title - THE MAIN HEADING */}
      <LangFields label="Title" field="title" data={data} onChange={set} placeholder="e.g. Satisfy Your Cravings, Not Your Guilt" />

      {/* Description/Content */}
      <LangFields
        label="Description"
        field="content"
        data={data}
        onChange={set}
        textarea
        rows={4}
        placeholder="e.g. We believe eating well should never feel like a compromise..."
      />

      {/* Button Text */}
      <LangFields label="Button Text" field="subtitle" data={data} onChange={set} placeholder="e.g. Discover Our Story" />

      {/* Button URL - Single field, not multilingual */}
      <UrlField
        label="Button URL"
        value={data.extra1_en || ''}
        onChange={(v) => set('extra1_en', v)}
        placeholder="/concept"
      />

      {/* Images */}
      <div className="pt-4 border-t">
        <p className="text-sm font-medium text-gray-700 mb-3">Images (4-image grid)</p>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <ImageUpload
              key={i}
              label={`Image ${i}`}
              value={data[`image${i}`]}
              onChange={(v) => set(`image${i}`, v)}
              onClear={() => set(`image${i}`, null)}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}

// ============================================
// TAB 4: WHY US (FEATURE CARDS)
// ============================================

function FeatureCardsTab() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/pages/features?section=why_us');
    const data = await res.json();
    setCards(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const openNew = () => { setEditing(null); setForm({ section: 'why_us', icon: '🥗', active: true }); setModal(true); };
  const openEdit = (c: any) => { setEditing(c); setForm({ ...c }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    const url = editing ? `/api/admin/pages/features/${editing.id}` : '/api/admin/pages/features';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModal(false);
    await load();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this card?')) return;
    await fetch(`/api/admin/pages/features/${id}`, { method: 'DELETE' });
    await load();
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{cards.length} card{cards.length !== 1 && 's'} · max ~6 recommended</p>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#F9AF17] text-[#013036] font-medium rounded-lg hover:bg-[#e09e10]">
          <Plus className="w-4 h-4" /> Add Card
        </button>
      </div>

      {cards.length === 0 ? (
        <EmptyState message="No Why Us cards yet" action="Add First Card" onClick={openNew} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border p-4">
              <div className="flex items-start justify-between mb-2">
                <span className="text-2xl">{c.icon || '📌'}</span>
                <StatusBadge active={c.active} />
              </div>
              <p className="font-medium text-[#013036] mb-1">{c.title_en || 'Untitled'}</p>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{c.description_en || ''}</p>
              <div className="flex gap-2">
                <button onClick={() => openEdit(c)} className="text-xs text-gray-500 hover:text-[#013036]">Edit</button>
                <button onClick={() => handleDelete(c.id)} className="text-xs text-red-400 hover:text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Card' : 'New Card'}>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Icon (emoji)</label>
            <input type="text" value={form.icon || ''} onChange={(e) => set('icon', e.target.value)} className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-2xl text-center" />
          </div>
          <LangFields label="Title" field="title" data={form} onChange={set} />
          <LangFields label="Description" field="description" data={form} onChange={set} textarea rows={2} />
          <div className="flex items-center gap-4">
            <Toggle label="Active" checked={form.active ?? true} onChange={(v) => set('active', v)} />
            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">Order</label>
              <input type="number" value={form.order ?? 0} onChange={(e) => set('order', parseInt(e.target.value) || 0)} className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button onClick={() => setModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <SaveButton saving={saving} onClick={handleSave} label={editing ? 'Update' : 'Create'} />
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============================================
// TAB 5: DELIVERY
// ============================================

function DeliveryTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSection('homepage', 'delivery').then((s) => { setData(s || {}); setLoading(false); });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSection('homepage', 'delivery', data);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Delivery Section" description="The delivery/ordering section. Uber Eats URL and other settings are managed in Settings → General.">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />

      {/* Rotating Text - MULTILINGUAL */}
      <LangFields 
        label="Rotating Text" 
        field="rotatingText" 
        data={data} 
        onChange={set} 
        placeholder="e.g. • FRESH DAILY • ORDER NOW • HAPPY SALAD • DELIVERED FAST •"
      />
      <p className="text-xs text-gray-500 -mt-2 ml-1">
        Text that spins around the bowl image. Use • as separators between phrases.
      </p>

      {/* Optional: Badge text */}
      <LangFields label="Badge Text (optional)" field="badge" data={data} onChange={set} placeholder="e.g. Delivery Available" />

      {/* Optional: Title override */}
      <LangFields label="Title (optional)" field="title" data={data} onChange={set} placeholder="Leave empty to use default" />

      {/* Center image */}
      <ImageUpload label="Center Image (bowl/dish)" value={data.image1} onChange={(v) => set('image1', v)} onClear={() => set('image1', null)} />

      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}
