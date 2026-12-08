'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { TabBar, LangFields, ImageUpload, Toggle, SaveButton, Modal, SectionCard, StatusBadge, EmptyState } from '@/components/admin/shared';

// ============================================
// CONCEPT PAGE ADMIN
// ============================================

export default function ConceptPage() {
  const [tab, setTab] = useState(0);
  const tabs = ['Hero', 'Our Story', 'Values', 'Carbon'];

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-[#013036] mb-1">Concept Page</h1>
      <p className="text-sm text-gray-500 mb-6">Your brand story and values</p>
      <TabBar tabs={tabs} active={tab} onChange={setTab} />
      {tab === 0 && <HeroTab />}
      {tab === 1 && <StoryTab />}
      {tab === 2 && <ValuesTab />}
      {tab === 3 && <CarbonTab />}
    </div>
  );
}

// ============================================
// HELPERS
// ============================================

async function fetchSection(page: string, section: string) {
  const res = await fetch(`/api/admin/pages/sections?page=${page}`);
  const sections = await res.json();
  return Array.isArray(sections) ? sections.find((s: any) => s.section === section) || null : null;
}

async function saveSection(page: string, section: string, data: any) {
  return fetch('/api/admin/pages/sections', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page, section, ...data }),
  }).then(r => r.json());
}

// ============================================
// TAB 1: HERO
// ============================================

function HeroTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSection('concept', 'hero').then((s) => { setData(s || {}); setLoading(false); });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSection('concept', 'hero', data);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Hero Section" description="Background image, badge, title and subtitle">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />
      <ImageUpload label="Background Image" value={data.backgroundImage} onChange={(v) => set('backgroundImage', v)} onClear={() => set('backgroundImage', null)} />
      <LangFields label="Badge Text" field="badge" data={data} onChange={set} />
      <LangFields label="Title" field="title" data={data} onChange={set} />
      <LangFields label="Subtitle" field="subtitle" data={data} onChange={set} />
      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}

// ============================================
// TAB 2: OUR STORY
// ============================================

function StoryTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSection('concept', 'story').then((s) => { setData(s || {}); setLoading(false); });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSection('concept', 'story', data);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Our Story" description="Brand story text and grid images">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />
      <LangFields label="Section Title" field="title" data={data} onChange={set} />
      <LangFields label="Paragraph 1" field="content" data={data} onChange={set} textarea rows={3} />
      <LangFields label="Paragraph 2" field="extra1" data={data} onChange={set} textarea rows={3} />
      <LangFields label="Paragraph 3" field="extra2" data={data} onChange={set} textarea rows={3} />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <ImageUpload key={i} label={`Story Image ${i}`} value={data[`image${i}`]} onChange={(v) => set(`image${i}`, v)} onClear={() => set(`image${i}`, null)} />
        ))}
      </div>
      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}

// ============================================
// TAB 3: VALUES (FEATURE CARDS)
// ============================================

function ValuesTab() {
  // Section header (title/subtitle for the values section)
  const [header, setHeader] = useState<any>({});
  const [headerLoading, setHeaderLoading] = useState(true);

  // Value cards
  const [cards, setCards] = useState<any[]>([]);
  const [cardsLoading, setCardsLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);
  const [headerSaved, setHeaderSaved] = useState(false);

  useEffect(() => {
    fetchSection('concept', 'values_header').then((s) => { setHeader(s || {}); setHeaderLoading(false); });
  }, []);

  const loadCards = useCallback(async () => {
    const res = await fetch('/api/admin/pages/features?section=concept_values');
    const data = await res.json();
    setCards(Array.isArray(data) ? data : []);
    setCardsLoading(false);
  }, []);

  useEffect(() => { loadCards(); }, [loadCards]);

  const setH = (key: string, val: any) => { setHeader((p: any) => ({ ...p, [key]: val })); setHeaderSaved(false); };
  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const saveHeader = async () => {
    setHeaderSaving(true);
    await saveSection('concept', 'values_header', header);
    setHeaderSaving(false);
    setHeaderSaved(true);
    setTimeout(() => setHeaderSaved(false), 2000);
  };

  const openNew = () => { setEditing(null); setForm({ section: 'concept_values', icon: '🌱', active: true }); setModal(true); };
  const openEdit = (c: any) => { setEditing(c); setForm({ ...c }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    const url = editing ? `/api/admin/pages/features/${editing.id}` : '/api/admin/pages/features';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModal(false);
    await loadCards();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this value?')) return;
    await fetch(`/api/admin/pages/features/${id}`, { method: 'DELETE' });
    await loadCards();
  };

  if (headerLoading || cardsLoading) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <SectionCard title="Section Header" description="Title and subtitle for the Values section">
        <LangFields label="Section Title" field="title" data={header} onChange={setH} />
        <LangFields label="Section Subtitle" field="subtitle" data={header} onChange={setH} />
        <div className="flex items-center gap-3 pt-4">
          <SaveButton saving={headerSaving} onClick={saveHeader} />
          {headerSaved && <span className="text-sm text-green-600">✓ Saved</span>}
        </div>
      </SectionCard>

      {/* Value Cards */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-[#013036]">Value Cards</h3>
          <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#F9AF17] text-[#013036] font-medium rounded-lg hover:bg-[#e09e10]">
            <Plus className="w-4 h-4" /> Add Value
          </button>
        </div>

        {cards.length === 0 ? (
          <EmptyState message="No values yet" action="Add First Value" onClick={openNew} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Value' : 'New Value'}>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Icon (emoji or Lucide name)</label>
            <input type="text" value={form.icon || ''} onChange={(e) => setF('icon', e.target.value)} className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-2xl text-center" />
          </div>
          <LangFields label="Title" field="title" data={form} onChange={setF} />
          <LangFields label="Description" field="description" data={form} onChange={setF} textarea rows={3} />
          <div className="flex items-center gap-4">
            <Toggle label="Active" checked={form.active ?? true} onChange={(v) => setF('active', v)} />
            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">Order</label>
              <input type="number" value={form.order ?? 0} onChange={(e) => setF('order', parseInt(e.target.value) || 0)} className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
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
// TAB 4: CARBON FOOTPRINT
// ============================================

function CarbonTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSection('concept', 'carbon').then((s) => { setData(s || {}); setLoading(false); });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSection('concept', 'carbon', data);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Carbon Footprint" description="Sustainability section showing carbon impact of menu items">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />
      <LangFields label="Badge Text" field="badge" data={data} onChange={set} />
      <LangFields label="Section Title" field="title" data={data} onChange={set} />
      <LangFields label="Description" field="content" data={data} onChange={set} textarea rows={4} />
      <ImageUpload label="Section Image" value={data.image1} onChange={(v) => set('image1', v)} onClear={() => set('image1', null)} />
      <div className="border-t pt-4 mt-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Carbon Level Labels</h4>
        <LangFields label="Low Carbon Label" field="extra1" data={data} onChange={set} />
        <LangFields label="Medium Label" field="extra2" data={data} onChange={set} />
        <LangFields label="Higher Label" field="rotatingText" data={data} onChange={set} />
      </div>
      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}
