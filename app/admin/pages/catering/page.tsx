'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { TabBar, LangFields, ImageUpload, Toggle, SaveButton, Modal, SectionCard, StatusBadge, EmptyState } from '@/components/admin/shared';

// ============================================
// CATERING PAGE ADMIN
// ============================================

export default function CateringPage() {
  const [tab, setTab] = useState(0);
  const tabs = ['Hero', 'Description', 'Features'];

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-[#013036] mb-1">Catering Page</h1>
      <p className="text-sm text-gray-500 mb-6">Manage the catering landing page</p>
      <TabBar tabs={tabs} active={tab} onChange={setTab} />
      {tab === 0 && <HeroTab />}
      {tab === 1 && <DescriptionTab />}
      {tab === 2 && <FeaturesTab />}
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

async function saveSec(page: string, section: string, data: any) {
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

  useEffect(() => { fetchSection('catering', 'hero').then((s) => { setData(s || {}); setLoading(false); }); }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSec('catering', 'hero', data);
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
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
// TAB 2: DESCRIPTION
// ============================================

function DescriptionTab() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetchSection('catering', 'description').then((s) => { setData(s || {}); setLoading(false); }); }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await saveSec('catering', 'description', data);
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Description Section" description="Main description text, preview image, and overlay text">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />
      <LangFields label="Title" field="title" data={data} onChange={set} />
      <LangFields label="Body Text" field="content" data={data} onChange={set} textarea rows={5} />
      <ImageUpload label="Preview Image" value={data.image1} onChange={(v) => set('image1', v)} onClear={() => set('image1', null)} />
      <LangFields label="Overlay Title" field="extra1" data={data} onChange={set} />
      <LangFields label="Overlay Subtitle" field="extra2" data={data} onChange={set} />
      <div className="flex items-center gap-3 pt-4">
        <SaveButton saving={saving} onClick={handleSave} />
        {saved && <span className="text-sm text-green-600">✓ Saved</span>}
      </div>
    </SectionCard>
  );
}

// ============================================
// TAB 3: FEATURES (CATERING FEATURE CARDS)
// ============================================

function FeaturesTab() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/pages/features?section=catering_features');
    const data = await res.json();
    setCards(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const openNew = () => { setEditing(null); setForm({ section: 'catering_features', icon: 'Utensils', active: true }); setModal(true); };
  const openEdit = (c: any) => { setEditing(c); setForm({ ...c }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    const url = editing ? `/api/admin/pages/features/${editing.id}` : '/api/admin/pages/features';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModal(false); await load(); setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this feature?')) return;
    await fetch(`/api/admin/pages/features/${id}`, { method: 'DELETE' });
    await load();
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{cards.length} feature{cards.length !== 1 && 's'} · max ~4 recommended</p>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#F9AF17] text-[#013036] font-medium rounded-lg hover:bg-[#e09e10]">
          <Plus className="w-4 h-4" /> Add Feature
        </button>
      </div>

      {cards.length === 0 ? (
        <EmptyState message="No catering features yet" action="Add First Feature" onClick={openNew} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((c) => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border p-4">
              <div className="flex items-start justify-between mb-2">
                <span className="text-lg font-mono text-gray-500">{c.icon || '—'}</span>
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

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Feature' : 'New Feature'}>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Icon (Lucide icon name, e.g. Utensils, Users, Calendar)</label>
            <input type="text" value={form.icon || ''} onChange={(e) => set('icon', e.target.value)} className="w-48 px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Utensils" />
          </div>
          <LangFields label="Title" field="title" data={form} onChange={set} />
          <LangFields label="Description" field="description" data={form} onChange={set} textarea rows={3} />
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
