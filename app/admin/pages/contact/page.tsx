'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { TabBar, LangFields, ImageUpload, Toggle, SaveButton, Modal, SectionCard, StatusBadge, EmptyState } from '@/components/admin/shared';

// ============================================
// CONTACT PAGE ADMIN
// ============================================

export default function ContactPage() {
  const [tab, setTab] = useState(0);
  const tabs = ['Hero', 'FAQ'];

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-[#013036] mb-1">Contact Page</h1>
      <p className="text-sm text-gray-500 mb-6">Contact info is managed in Settings → General</p>
      <TabBar tabs={tabs} active={tab} onChange={setTab} />
      {tab === 0 && <HeroTab />}
      {tab === 1 && <FAQTab />}
    </div>
  );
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
    fetch('/api/admin/pages/sections?page=contact')
      .then(r => r.json())
      .then(sections => {
        const hero = Array.isArray(sections) ? sections.find((s: any) => s.section === 'hero') : null;
        setData(hero || {});
        setLoading(false);
      });
  }, []);

  const set = (key: string, val: any) => { setData((p: any) => ({ ...p, [key]: val })); setSaved(false); };

  const handleSave = async () => {
    setSaving(true);
    await fetch('/api/admin/pages/sections', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: 'contact', section: 'hero', ...data }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  return (
    <SectionCard title="Hero Section" description="Background image, badge, title and subtitle">
      <Toggle label="Show this section" checked={data.active ?? true} onChange={(v) => set('active', v)} />
      <ImageUpload label="Background Image" value={data.backgroundImage} onChange={(v) => set('backgroundImage', v)} onClear={() => set('backgroundImage', null)} />
      <p className="text-xs text-gray-500 -mt-2 ml-1">Leave empty to use the default solid dark background</p>
      <LangFields label="Badge Text" field="badge" data={data} onChange={set} placeholder="e.g. Get in Touch" />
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
// TAB 2: FAQ
// ============================================

function FAQTab() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/pages/faq');
    const data = await res.json();
    setFaqs(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const openNew = () => { setEditing(null); setForm({ active: true, question_en: '', answer_en: '' }); setModal(true); };
  const openEdit = (f: any) => { setEditing(f); setForm({ ...f }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    const url = editing ? `/api/admin/pages/faq/${editing.id}` : '/api/admin/pages/faq';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModal(false);
    await load();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this FAQ?')) return;
    await fetch(`/api/admin/pages/faq/${id}`, { method: 'DELETE' });
    await load();
  };

  if (loading) return <p className="text-gray-500">Loading FAQs...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{faqs.length} question{faqs.length !== 1 && 's'}</p>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#F9AF17] text-[#013036] font-medium rounded-lg hover:bg-[#e09e10]">
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      {faqs.length === 0 ? (
        <EmptyState message="No FAQs yet" action="Add First FAQ" onClick={openNew} />
      ) : (
        <div className="space-y-2">
          {faqs.map((f) => (
            <div key={f.id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setExpanded(expanded === f.id ? null : f.id)}>
                <span className="text-xs text-gray-400 w-6">{f.order}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#013036] truncate">{f.question_en || 'Untitled'}</p>
                </div>
                <StatusBadge active={f.active} />
                <button onClick={(e) => { e.stopPropagation(); openEdit(f); }} className="p-1.5 hover:bg-gray-100 rounded-lg">
                  <Edit2 className="w-4 h-4 text-gray-400" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(f.id); }} className="p-1.5 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
                {expanded === f.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </div>
              {expanded === f.id && (
                <div className="px-4 pb-4 pt-0 border-t">
                  <p className="text-sm text-gray-600 mt-3">{f.answer_en || 'No answer'}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit FAQ' : 'New FAQ'} wide>
        <div className="space-y-5">
          <LangFields label="Question" field="question" data={form} onChange={set} />
          <LangFields label="Answer" field="answer" data={form} onChange={set} textarea rows={4} />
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
