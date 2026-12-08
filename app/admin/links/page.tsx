// ============================================
// FILE: app/admin/links/page.tsx
// Admin - Happy Links v5
// Tabs: Appearance | Buttons | Extras
// WiFi + Blog as reorderable link types
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Trash2, Eye, EyeOff, Save, ExternalLink,
  ChevronDown, ChevronUp, Pencil, X, Check,
  Palette, Link2, Settings2, Wifi, BookOpen,
} from 'lucide-react';
import Image from 'next/image';

interface HappyLink {
  id: string; type: string;
  title_en: string; title_pt: string; title_fr: string; title_it: string;
  url: string; icon: string | null; color: string; textColor: string;
  order: number; active: boolean; openNewTab: boolean;
}

const PRESET_COLORS = [
  { hex: '', label: 'Default' },
  { hex: '#F9AF17', label: 'Happy Yellow' },
  { hex: '#FFE162', label: 'Sunburst' },
  { hex: '#CCE3C3', label: 'Salad Green' },
  { hex: '#013036', label: 'Kale Green' },
  { hex: '#ffffff', label: 'White' },
];
const BG_PRESETS = [
  { hex: '#ffffff', label: 'White' }, { hex: '#fdfcfa', label: 'Cream' },
  { hex: '#f8faf6', label: 'Mint' }, { hex: '#f5f5f0', label: 'Warm Gray' },
  { hex: '#013036', label: 'Dark' }, { hex: '#1a1a1a', label: 'Black' },
];
const TEXT_PRESETS = [
  { hex: '#013036', label: 'Kale Green' }, { hex: '#1a1a1a', label: 'Near Black' },
  { hex: '#333333', label: 'Dark Gray' }, { hex: '#ffffff', label: 'White' },
];
const TEXT_COLOR_PRESETS = [
  { hex: '', label: 'Auto' }, { hex: '#ffffff', label: 'White' },
  { hex: '#013036', label: 'Kale Green' }, { hex: '#1a1a1a', label: 'Black' },
  { hex: '#F9AF17', label: 'Yellow' },
];

function isSep(type: string) { return type === 'header' || type === 'divider'; }
function isSpecial(type: string) { return type === 'wifi' || type === 'blog'; }
function typeLabel(type: string) {
  if (type === 'wifi') return 'WiFi Card';
  if (type === 'blog') return 'Blog Section';
  if (isSep(type)) return 'Separator';
  return 'Button';
}
function typeIcon(type: string) {
  if (type === 'wifi') return <Wifi className="w-3.5 h-3.5" />;
  if (type === 'blog') return <BookOpen className="w-3.5 h-3.5" />;
  return null;
}

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'buttons', label: 'Buttons', icon: Link2 },
  { id: 'extras', label: 'Extras', icon: Settings2 },
] as const;
type TabId = typeof TABS[number]['id'];

export default function AdminLinksPage() {
  const [links, setLinks] = useState<HappyLink[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingLink, setEditingLink] = useState<HappyLink | null>(null);
  const [isNewLink, setIsNewLink] = useState(false);
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState<TabId>('appearance');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/links');
      const data = await res.json();
      setLinks(data.links || []); setSettings(data.settings || {});
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const st = (key: string, val: string) => setSettings(p => ({ ...p, [key]: val }));

  const saveLink = async (link: HappyLink) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/links', {
        method: isNewLink ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(link),
      });
      if (res.ok) { showToast(isNewLink ? 'Created!' : 'Updated!'); setEditingLink(null); setIsNewLink(false); fetchData(); }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const deleteLink = async (id: string) => {
    if (!confirm('Delete?')) return;
    await fetch(`/api/admin/links?id=${id}`, { method: 'DELETE' });
    showToast('Deleted'); fetchData();
  };

  const toggleActive = async (link: HappyLink) => {
    await fetch('/api/admin/links', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: link.id, active: !link.active }),
    });
    fetchData();
  };

  const moveLink = async (index: number, dir: 'up' | 'down') => {
    const sorted = [...links].sort((a, b) => a.order - b.order);
    const swap = dir === 'up' ? index - 1 : index + 1;
    if (swap < 0 || swap >= sorted.length) return;
    await fetch('/api/admin/links', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updateType: 'reorder', items: [
        { id: sorted[index].id, order: sorted[swap].order },
        { id: sorted[swap].id, order: sorted[index].order },
      ]}),
    });
    fetchData();
  };

  const addNew = (type: string) => {
    const maxOrder = links.reduce((m, l) => Math.max(m, l.order), 0);
    const defaults: Record<string, Partial<HappyLink>> = {
      wifi: { title_en: 'Free WiFi', title_pt: 'WiFi Grátis', title_fr: 'WiFi Gratuit', title_it: 'WiFi Gratuito' },
      blog: { title_en: 'From Our Blog', title_pt: 'Do Nosso Blog', title_fr: 'De Notre Blog', title_it: 'Dal Nostro Blog' },
    };
    setEditingLink({
      id: '', type, title_en: '', title_pt: '', title_fr: '', title_it: '',
      url: '', icon: null, color: '', textColor: '', order: maxOrder + 1, active: true, openNewTab: true,
      ...(defaults[type] || {}),
    });
    setIsNewLink(true);
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/links', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updateType: 'settings', settings }),
      });
      if (res.ok) showToast('Settings saved!');
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#013036]" /></div>;

  const sorted = [...links].sort((a, b) => a.order - b.order);
  const logoUrl = settings['links_logo'] || '/images/brand/logos/trademark-dark.png';
  const hasWifi = links.some(l => l.type === 'wifi');
  const hasBlog = links.some(l => l.type === 'blog');

  return (
    <div className="max-w-3xl pb-24">
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-green-50 text-green-700 text-sm rounded-xl border border-green-200 shadow-lg">
          <Check className="w-4 h-4" />{toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#013036]">The Happy Links</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your QR code landing page</p>
        </div>
        <a href="/thehappylinks" target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-[#013036] text-white rounded-lg text-sm hover:bg-[#013036]/90 transition-colors">
          <ExternalLink className="w-4 h-4" />Preview
        </a>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-white text-[#013036] shadow-sm' : 'text-gray-400 hover:text-gray-600'
            }`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {/* ═══ APPEARANCE ═══════════════════════════ */}
      {tab === 'appearance' && (
        <div className="space-y-6">
          <Section title="Page Title & SEO" desc="Shown in browser tab and search results.">
            <Field label="Page Title" value={settings['links_page_title'] || ''} onChange={v => st('links_page_title', v)} placeholder="The Happy Salad — Links" />
            <div className="mt-3">
              <Field label="Meta Description" value={settings['links_page_description'] || ''} onChange={v => st('links_page_description', v)} placeholder="All our links in one place..." />
            </div>
          </Section>

          <Section title="Logo" desc="Shown at the top of the page.">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl border border-gray-200 flex items-center justify-center bg-gray-50 flex-shrink-0 overflow-hidden">
                {logoUrl ? <Image src={logoUrl} alt="Logo" width={56} height={56} className="w-14 h-14 object-contain" /> : <span className="text-gray-300 text-xs">No logo</span>}
              </div>
              <div className="flex-1">
                <input type="text" value={settings['links_logo'] || ''} onChange={e => st('links_logo', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10 focus:border-[#013036]/30"
                  placeholder="/images/brand/logos/trademark-dark.png" />
                <p className="text-[11px] text-gray-400 mt-1">Path to your logo file</p>
              </div>
            </div>
          </Section>

          <Section title="Tagline" desc="Shown under the logo.">
            {['pt', 'en', 'fr', 'it'].map(lang => (
              <div key={lang} className="flex items-center gap-2 mb-2">
                <span className="text-sm w-7 text-center">{{ pt: '🇵🇹', en: '🇬🇧', fr: '🇫🇷', it: '🇮🇹' }[lang]}</span>
                <input type="text" value={settings[`links_tagline_${lang}`] || ''} onChange={e => st(`links_tagline_${lang}`, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10" placeholder={`Tagline (${lang.toUpperCase()})`} />
              </div>
            ))}
          </Section>

          <Section title="Background Color" desc="The page background.">
            <ColorPicker presets={BG_PRESETS} value={settings['links_bg_color'] || '#ffffff'} onChange={v => st('links_bg_color', v)} />
          </Section>

          <Section title="Text Color" desc="Main text and UI elements.">
            <ColorPicker presets={TEXT_PRESETS} value={settings['links_text_color'] || '#013036'} onChange={v => st('links_text_color', v)} />
          </Section>

          {/* Preview */}
          <Section title="Preview" desc="Live preview of the header.">
            <div className="rounded-xl p-6 text-center" style={{ backgroundColor: settings['links_bg_color'] || '#ffffff', color: settings['links_text_color'] || '#013036', border: '1px solid #e5e7eb' }}>
              {logoUrl && <Image src={logoUrl} alt="" width={48} height={48} className="w-12 h-12 object-contain mx-auto mb-1.5" />}
              <p className="text-[15px] font-bold">The Happy Salad</p>
              {settings['links_tagline_pt'] && <p className="text-[11px] mt-0.5 italic" style={{ opacity: 0.35 }}>{settings['links_tagline_pt']}</p>}
            </div>
          </Section>
        </div>
      )}

      {/* ═══ BUTTONS ══════════════════════════════ */}
      {tab === 'buttons' && (
        <div>
          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => addNew('button')} className="flex items-center gap-2 px-4 py-2.5 bg-[#f7faf5] border border-[#CCE3C3]/50 rounded-xl text-sm text-[#013036] font-medium hover:bg-[#CCE3C3]/20 transition-colors">
              <Plus className="w-4 h-4" />Button
            </button>
            <button onClick={() => addNew('header')} className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-500 font-medium hover:bg-gray-100 transition-colors">
              <Plus className="w-4 h-4" />Separator
            </button>
            {!hasWifi && (
              <button onClick={() => addNew('wifi')} className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-600 font-medium hover:bg-blue-100 transition-colors">
                <Wifi className="w-4 h-4" />WiFi Card
              </button>
            )}
            {!hasBlog && (
              <button onClick={() => addNew('blog')} className="flex items-center gap-2 px-4 py-2.5 bg-purple-50 border border-purple-200 rounded-xl text-sm text-purple-600 font-medium hover:bg-purple-100 transition-colors">
                <BookOpen className="w-4 h-4" />Blog Section
              </button>
            )}
          </div>

          {sorted.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <p className="text-sm text-gray-400">No links yet. Add a button to get started.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {sorted.map((link, i) => {
                const title = link.title_en || link.title_pt || link.title_fr || '';
                const sep = isSep(link.type);
                const special = isSpecial(link.type);

                return (
                  <div key={link.id} className={`flex items-center gap-2 rounded-xl p-3 transition-all ${
                    sep ? 'bg-transparent'
                    : special ? `bg-white border ${link.type === 'wifi' ? 'border-blue-200' : 'border-purple-200'} ${!link.active ? 'opacity-40' : ''}`
                    : link.active ? 'bg-white border border-gray-200' : 'bg-white border border-gray-100 opacity-40'
                  }`}>
                    <div className="flex flex-col gap-0.5 flex-shrink-0">
                      <button onClick={() => moveLink(i, 'up')} disabled={i === 0} className="p-0.5 text-gray-300 hover:text-gray-500 disabled:opacity-20"><ChevronUp className="w-3.5 h-3.5" /></button>
                      <button onClick={() => moveLink(i, 'down')} disabled={i === sorted.length - 1} className="p-0.5 text-gray-300 hover:text-gray-500 disabled:opacity-20"><ChevronDown className="w-3.5 h-3.5" /></button>
                    </div>

                    <div className="flex-1 min-w-0">
                      {sep ? (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-[1px] bg-gray-200" />
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{title || '—'}</span>
                          <div className="flex-1 h-[1px] bg-gray-200" />
                        </div>
                      ) : special ? (
                        <div className="flex items-center gap-2">
                          <span className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${link.type === 'wifi' ? 'text-blue-500 bg-blue-50' : 'text-purple-500 bg-purple-50'}`}>
                            {typeIcon(link.type)} {typeLabel(link.type)}
                          </span>
                          <span className="text-sm text-gray-500">{title}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2.5">
                          {link.color && <div className="w-4 h-4 rounded-full flex-shrink-0 border border-black/10" style={{ backgroundColor: link.color }} />}
                          {link.icon && <span className="text-base flex-shrink-0">{link.icon}</span>}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#013036] truncate">{title || <span className="text-gray-300 italic">(untitled)</span>}</p>
                            {link.url && <p className="text-[11px] text-gray-400 truncate">{link.url}</p>}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 flex-shrink-0">
                      {!sep && (
                        <button onClick={() => toggleActive(link)} className={`p-2 rounded-lg transition-colors ${link.active ? 'text-green-500 hover:bg-green-50' : 'text-gray-300 hover:bg-gray-50'}`}>
                          {link.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                      )}
                      <button onClick={() => { setEditingLink({ ...link }); setIsNewLink(false); }} className="p-2 text-gray-300 hover:text-[#013036] hover:bg-gray-50 rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => deleteLink(link.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ EXTRAS ═══════════════════════════════ */}
      {tab === 'extras' && (
        <div className="space-y-6">
          <Section title="WiFi Credentials" desc="Network name and password shown in the WiFi card.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Network Name" value={settings['links_wifi_name'] || ''} onChange={v => st('links_wifi_name', v)} placeholder="TheHappySalad" />
              <Field label="Password" value={settings['links_wifi_password'] || ''} onChange={v => st('links_wifi_password', v)} placeholder="WiFi password" />
            </div>
            <p className="text-[11px] text-gray-400 mt-2">WiFi card position is controlled in the Buttons tab. Leave password empty to hide the card.</p>
          </Section>

          <Section title="Blog Posts" desc="How many posts to show in the Blog section.">
            <div className="flex items-center gap-4">
              <select value={settings['links_blog_count'] || '2'} onChange={e => st('links_blog_count', e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#013036]/10">
                <option value="1">1 post</option><option value="2">2 posts</option><option value="3">3 posts</option>
              </select>
              <p className="text-[11px] text-gray-400">Blog section position is controlled in the Buttons tab.</p>
            </div>
          </Section>

          <Section title="Sister Restaurant" desc="Optional link at the bottom of the page.">
            <Toggle label="Show sister restaurant" checked={settings['links_sister_enabled'] === 'true'} onChange={v => st('links_sister_enabled', v ? 'true' : 'false')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 mb-4">
              <Field label="Restaurant Name" value={settings['links_sister_name'] || ''} onChange={v => st('links_sister_name', v)} placeholder="Maida" />
              <Field label="Website URL" value={settings['links_sister_url'] || ''} onChange={v => st('links_sister_url', v)} placeholder="https://maida.pt" />
            </div>
            <p className="text-xs text-gray-500 font-medium mb-2">Display text</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['pt', 'en', 'fr', 'it'].map(lang => (
                <div key={lang} className="flex items-center gap-2">
                  <span className="text-sm w-5 text-center">{{ pt: '🇵🇹', en: '🇬🇧', fr: '🇫🇷', it: '🇮🇹' }[lang]}</span>
                  <input type="text" value={settings[`links_sister_label_${lang}`] || ''} onChange={e => st(`links_sister_label_${lang}`, e.target.value)}
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#013036]/10" placeholder="Part of" />
                  <input type="text" value={settings[`links_sister_group_${lang}`] || ''} onChange={e => st(`links_sister_group_${lang}`, e.target.value)}
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#013036]/10" placeholder="The Happy Conceito" />
                </div>
              ))}
            </div>
          </Section>
        </div>
      )}

      {/* ═══ STICKY SAVE ═══ */}
      <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
        <div className="pointer-events-auto" style={{ marginLeft: '256px' }}>
          <div className="max-w-3xl px-6">
            <div className="bg-white/95 backdrop-blur-sm py-3 border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
              <button onClick={saveSettings} disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#013036] text-white rounded-lg text-sm font-medium hover:bg-[#013036]/90 disabled:opacity-50 transition-colors">
                <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save All Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ EDIT MODAL ═══ */}
      {editingLink && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) { setEditingLink(null); setIsNewLink(false); } }}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-[#013036]">
                {isNewLink ? `Add ${typeLabel(editingLink.type)}` : `Edit ${typeLabel(editingLink.type)}`}
              </h3>
              <button onClick={() => { setEditingLink(null); setIsNewLink(false); }} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div className="p-5 space-y-5">
              {/* Type selector (button/separator only — wifi/blog are fixed) */}
              {!isSpecial(editingLink.type) && (
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5 font-medium">Type</label>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingLink({ ...editingLink, type: 'button' })}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${!isSep(editingLink.type) ? 'bg-[#013036] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>Button</button>
                    <button onClick={() => setEditingLink({ ...editingLink, type: 'header' })}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${isSep(editingLink.type) ? 'bg-[#013036] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>Separator</button>
                  </div>
                </div>
              )}

              {/* Titles */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  {isSep(editingLink.type) ? 'Separator Text (optional)'
                    : editingLink.type === 'wifi' ? 'WiFi Card Label'
                    : editingLink.type === 'blog' ? 'Blog Section Title'
                    : 'Button Label'}
                </label>
                {[{ k: 'title_pt', f: '🇵🇹' }, { k: 'title_en', f: '🇬🇧' }, { k: 'title_fr', f: '🇫🇷' }, { k: 'title_it', f: '🇮🇹' }].map(({ k, f }) => (
                  <div key={k} className="flex items-center gap-2 mb-2">
                    <span className="text-sm w-7 text-center">{f}</span>
                    <input type="text" value={(editingLink as any)[k] || ''} onChange={e => setEditingLink({ ...editingLink, [k]: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10" />
                  </div>
                ))}
              </div>

              {/* Button-only fields */}
              {!isSep(editingLink.type) && !isSpecial(editingLink.type) && (
                <>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5 font-medium">URL</label>
                    <input type="text" value={editingLink.url} onChange={e => setEditingLink({ ...editingLink, url: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10" placeholder="https://... or /menu" />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5 font-medium">Icon (emoji)</label>
                    <input type="text" value={editingLink.icon || ''} onChange={e => setEditingLink({ ...editingLink, icon: e.target.value || null })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10" placeholder="🥗 🛵 ⭐ 📸" />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5 font-medium">Background Color</label>
                    <ColorPicker presets={PRESET_COLORS} value={editingLink.color || ''} onChange={v => setEditingLink({ ...editingLink, color: v })} />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5 font-medium">Text Color</label>
                    <p className="text-[11px] text-gray-400 mb-2">Auto = calculated from background. Override to set a specific color.</p>
                    <ColorPicker presets={TEXT_COLOR_PRESETS} value={editingLink.textColor || ''} onChange={v => setEditingLink({ ...editingLink, textColor: v })} />
                  </div>

                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={editingLink.openNewTab} onChange={e => setEditingLink({ ...editingLink, openNewTab: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-[#013036] focus:ring-[#013036]" />
                      <span className="text-sm text-gray-600">Open in new tab</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={editingLink.active} onChange={e => setEditingLink({ ...editingLink, active: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-[#013036] focus:ring-[#013036]" />
                      <span className="text-sm text-gray-600">Visible</span>
                    </label>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100">
              <button onClick={() => { setEditingLink(null); setIsNewLink(false); }} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-lg transition-colors">Cancel</button>
              <button onClick={() => saveLink(editingLink)} disabled={saving}
                className="flex items-center gap-2 px-5 py-2 bg-[#013036] text-white rounded-lg text-sm font-medium hover:bg-[#013036]/90 disabled:opacity-50 transition-colors">
                <Save className="w-4 h-4" />{saving ? 'Saving...' : isNewLink ? 'Create' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-2"><h2 className="text-sm font-bold text-[#013036]">{title}</h2><p className="text-xs text-gray-400">{desc}</p></div>
      <div className="bg-white rounded-xl border border-gray-200 p-5">{children}</div>
    </section>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1 font-medium">{label}</label>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#013036]/10 focus:border-[#013036]/30" />
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
        className="w-4 h-4 rounded border-gray-300 text-[#013036] focus:ring-[#013036]" />
      <span className="text-sm text-gray-600">{label}</span>
    </label>
  );
}

function ColorPicker({ presets, value, onChange }: { presets: { hex: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2.5">
        {presets.map(c => (
          <button key={c.hex} onClick={() => onChange(c.hex)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 text-xs transition-all ${
              value === c.hex ? 'border-[#013036] shadow-sm' : 'border-transparent hover:border-gray-200'
            }`}>
            <span className="w-4 h-4 rounded-full flex-shrink-0 border border-black/10" style={{ backgroundColor: c.hex || '#f7faf5' }} />
            <span className="text-gray-600">{c.label}</span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">Custom:</span>
        <input type="color" value={value || '#ffffff'} onChange={e => onChange(e.target.value)} className="w-8 h-8 rounded-lg border border-gray-200 cursor-pointer" />
        <input type="text" value={value} onChange={e => onChange(e.target.value)}
          className="w-24 px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#013036]/10" placeholder="#ffffff" />
      </div>
    </div>
  );
}
