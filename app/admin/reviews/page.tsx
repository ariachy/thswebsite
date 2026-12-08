// ============================================
// FILE: app/admin/reviews/page.tsx
// Admin — Review Platforms
// Tabs: Platforms | Messages
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Trash2, Eye, EyeOff, Save, ExternalLink,
  ChevronDown, ChevronUp, Pencil, X, Check, Star, Link2, MessageSquare,
} from 'lucide-react';

interface ReviewPlatform {
  id: string;
  name: string;
  url: string;
  icon: string | null;
  color: string;
  active: boolean;
  order: number;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
}

const TABS = [
  { id: 'platforms', label: 'Platforms', icon: Star },
  { id: 'messages', label: 'Shuffle Messages', icon: MessageSquare },
] as const;
type TabId = typeof TABS[number]['id'];

const PLATFORM_PRESETS = [
  { name: 'Google', icon: 'G', color: '#4285F4' },
  { name: 'TripAdvisor', icon: '🦉', color: '#34E0A1' },
  { name: 'TheFork', icon: '🍴', color: '#008659' },
  { name: 'Zomato', icon: '🍽️', color: '#E23744' },
  { name: 'Facebook', icon: 'f', color: '#1877F2' },
  { name: 'Yelp', icon: '★', color: '#D32323' },
];

export default function AdminReviewsPage() {
  const [platforms, setPlatforms] = useState<ReviewPlatform[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<ReviewPlatform | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState<TabId>('platforms');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/reviews');
      const data = await res.json();
      setPlatforms(data.platforms || []);
      setSettings(data.settings || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const setSetting = (key: string, val: string) =>
    setSettings((p) => ({ ...p, [key]: val }));

  const savePlatform = async (platform: ReviewPlatform) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(platform),
      });
      if (res.ok) {
        showToast(isNew ? 'Platform created!' : 'Platform updated!');
        setEditingPlatform(null);
        setIsNew(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const deletePlatform = async (id: string) => {
    if (!confirm('Delete this platform?')) return;
    await fetch(`/api/admin/reviews?id=${id}`, { method: 'DELETE' });
    showToast('Deleted');
    fetchData();
  };

  const toggleActive = async (platform: ReviewPlatform) => {
    await fetch('/api/admin/reviews', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: platform.id, active: !platform.active }),
    });
    fetchData();
  };

  const movePlatform = async (index: number, dir: 'up' | 'down') => {
    const sorted = [...platforms].sort((a, b) => a.order - b.order);
    const swap = dir === 'up' ? index - 1 : index + 1;
    if (swap < 0 || swap >= sorted.length) return;
    await fetch('/api/admin/reviews', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        updateType: 'reorder',
        items: [
          { id: sorted[index].id, order: sorted[swap].order },
          { id: sorted[swap].id, order: sorted[index].order },
        ],
      }),
    });
    fetchData();
  };

  const addNew = (preset?: typeof PLATFORM_PRESETS[number]) => {
    const maxOrder = platforms.reduce((m, p) => Math.max(m, p.order), 0);
    setEditingPlatform({
      id: '',
      name: preset?.name || '',
      url: '',
      icon: preset?.icon || null,
      color: preset?.color || '',
      active: true,
      order: maxOrder + 1,
      description_en: '',
      description_pt: '',
      description_fr: '',
      description_it: '',
    });
    setIsNew(true);
  };

  const saveMessages = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updateType: 'settings', settings }),
      });
      if (res.ok) showToast('Messages saved!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#013036]" />
      </div>
    );
  }

  const sorted = [...platforms].sort((a, b) => a.order - b.order);

  return (
    <div className="max-w-3xl pb-24">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-green-50 text-green-700 text-sm rounded-xl border border-green-200 shadow-lg">
          <Check className="w-4 h-4" />{toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#013036]">Reviews</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your review collection pages</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/review"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />Customer Page
          </a>
          <a
            href="/review/display"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-[#013036] text-white rounded-lg text-sm hover:bg-[#013036]/90 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />iPad Display
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-white text-[#013036] shadow-sm' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {/* ═══ PLATFORMS ═══════════════════════════════ */}
      {tab === 'platforms' && (
        <div>
          {/* Quick-add presets */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Quick add</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => addNew()}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#f7faf5] border border-[#CCE3C3]/50 rounded-xl text-sm text-[#013036] font-medium hover:bg-[#CCE3C3]/20 transition-colors"
              >
                <Plus className="w-4 h-4" />Custom
              </button>
              {PLATFORM_PRESETS.filter(
                (p) => !platforms.some((existing) => existing.name.toLowerCase() === p.name.toLowerCase())
              ).map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => addNew(preset)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 font-medium hover:bg-gray-50 transition-colors"
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                    style={{ backgroundColor: preset.color }}
                  >
                    {preset.icon.length === 1 ? preset.icon : '●'}
                  </span>
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Platform list */}
          {sorted.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
              <Star className="w-8 h-8 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No platforms yet. Add Google to get started.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {sorted.map((platform, i) => (
                <div
                  key={platform.id}
                  className={`flex items-center gap-2 rounded-xl p-3 bg-white border transition-all ${
                    platform.active ? 'border-gray-200' : 'border-gray-100 opacity-40'
                  }`}
                >
                  {/* Reorder */}
                  <div className="flex flex-col gap-0.5 flex-shrink-0">
                    <button
                      onClick={() => movePlatform(i, 'up')}
                      disabled={i === 0}
                      className="p-0.5 text-gray-300 hover:text-gray-500 disabled:opacity-20"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => movePlatform(i, 'down')}
                      disabled={i === sorted.length - 1}
                      className="p-0.5 text-gray-300 hover:text-gray-500 disabled:opacity-20"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Icon */}
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: platform.color || '#013036' }}
                  >
                    {platform.icon || platform.name[0]}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#013036] truncate">{platform.name}</p>
                    <p className="text-[11px] text-gray-400 truncate">{platform.url}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(platform)}
                      className={`p-2 rounded-lg transition-colors ${
                        platform.active ? 'text-green-500 hover:bg-green-50' : 'text-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {platform.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => { setEditingPlatform({ ...platform }); setIsNew(false); }}
                      className="p-2 text-gray-300 hover:text-[#013036] hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deletePlatform(platform.id)}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══ MESSAGES ════════════════════════════════ */}
      {tab === 'messages' && (
        <div className="space-y-6">
          <section>
            <div className="mb-2">
              <h2 className="text-sm font-bold text-[#013036]">Rotating Messages</h2>
              <p className="text-xs text-gray-400">
                Shown on the customer review page when fewer than 2 platforms are active. They shuffle every few seconds.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n}>
                  <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                    Message {n}
                  </label>
                  <input
                    type="text"
                    value={settings[`reviews_shuffle_${n}`] || ''}
                    onChange={(e) => setSetting(`reviews_shuffle_${n}`, e.target.value)}
                    placeholder={
                      n === 1 ? 'More ways to review coming soon 🌿'
                      : n === 2 ? 'Your kind words help us grow 🌱'
                      : "We're always working to do better ✨"
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#013036]/10 focus:border-[#013036]/30"
                  />
                </div>
              ))}
              <p className="text-[11px] text-gray-400">
                Tip: end with an emoji to keep them feeling friendly across all languages.
              </p>
            </div>
          </section>

          {/* NFC toggle */}
          <section>
            <div className="mb-2">
              <h2 className="text-sm font-bold text-[#013036]">Display Settings</h2>
              <p className="text-xs text-gray-400">
                Control what appears on the iPad kiosk display page.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#013036]">Show NFC instructions</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Show &ldquo;tap your phone to the bottom of this iPad&rdquo; and the NFC badge on the display page. Disable if you don&apos;t have an NFC tag set up.
                  </p>
                </div>
                <button
                  onClick={() => setSetting('nfc_enabled', settings['nfc_enabled'] === 'false' ? 'true' : 'false')}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    settings['nfc_enabled'] !== 'false' ? 'bg-[#013036]' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                      settings['nfc_enabled'] !== 'false' ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ═══ STICKY SAVE (messages tab only) ════════ */}
      {tab === 'messages' && (
        <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
          <div className="pointer-events-auto" style={{ marginLeft: '256px' }}>
            <div className="max-w-3xl px-6">
              <div className="bg-white/95 backdrop-blur-sm py-3 border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
                <button
                  onClick={saveMessages}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#013036] text-white rounded-lg text-sm font-medium hover:bg-[#013036]/90 disabled:opacity-50 transition-colors"
                >
                  <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Messages'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ EDIT MODAL ══════════════════════════════ */}
      {editingPlatform && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setEditingPlatform(null); setIsNew(false); } }}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-[#013036]">
                {isNew ? 'Add Platform' : 'Edit Platform'}
              </h3>
              <button
                onClick={() => { setEditingPlatform(null); setIsNew(false); }}
                className="p-1.5 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">Platform Name</label>
                <input
                  type="text"
                  value={editingPlatform.name}
                  onChange={(e) => setEditingPlatform({ ...editingPlatform, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10"
                  placeholder="Google"
                />
              </div>

              {/* URL */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">Review URL</label>
                <input
                  type="text"
                  value={editingPlatform.url}
                  onChange={(e) => setEditingPlatform({ ...editingPlatform, url: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10"
                  placeholder="https://g.page/r/..."
                />
                <p className="text-[11px] text-gray-400 mt-1">The direct link that opens the review form</p>
              </div>

              {/* Icon + Color row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5 font-medium">Icon (letter or emoji)</label>
                  <input
                    type="text"
                    value={editingPlatform.icon || ''}
                    onChange={(e) => setEditingPlatform({ ...editingPlatform, icon: e.target.value || null })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10"
                    placeholder="G"
                    maxLength={4}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5 font-medium">Brand Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={editingPlatform.color || '#013036'}
                      onChange={(e) => setEditingPlatform({ ...editingPlatform, color: e.target.value })}
                      className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer flex-shrink-0"
                    />
                    <input
                      type="text"
                      value={editingPlatform.color}
                      onChange={(e) => setEditingPlatform({ ...editingPlatform, color: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#013036]/10"
                      placeholder="#4285F4"
                    />
                  </div>
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                  Description <span className="text-gray-300">(shown under button label)</span>
                </label>
                {[
                  { k: 'description_pt', f: '🇵🇹' },
                  { k: 'description_en', f: '🇬🇧' },
                  { k: 'description_fr', f: '🇫🇷' },
                  { k: 'description_it', f: '🇮🇹' },
                ].map(({ k, f }) => (
                  <div key={k} className="flex items-center gap-2 mb-2">
                    <span className="text-sm w-7 text-center">{f}</span>
                    <input
                      type="text"
                      value={(editingPlatform as any)[k] || ''}
                      onChange={(e) => setEditingPlatform({ ...editingPlatform, [k]: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#013036]/10"
                      placeholder={k === 'description_en' ? 'Help others discover us on Google' : ''}
                    />
                  </div>
                ))}
              </div>

              {/* Active */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPlatform.active}
                  onChange={(e) => setEditingPlatform({ ...editingPlatform, active: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-[#013036] focus:ring-[#013036]"
                />
                <span className="text-sm text-gray-600">Visible on review page</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100">
              <button
                onClick={() => { setEditingPlatform(null); setIsNew(false); }}
                className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => savePlatform(editingPlatform)}
                disabled={saving || !editingPlatform.name || !editingPlatform.url}
                className="flex items-center gap-2 px-5 py-2 bg-[#013036] text-white rounded-lg text-sm font-medium hover:bg-[#013036]/90 disabled:opacity-50 transition-colors"
              >
                <Save className="w-4 h-4" />{saving ? 'Saving...' : isNew ? 'Create' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
