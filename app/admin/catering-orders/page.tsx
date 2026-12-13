'use client';

// ============================================
// FILE: app/admin/catering-orders/page.tsx
// Catering orders: every catering request (order form and the old quote form),
// newest requests first, then by event date. Open one to call or WhatsApp the
// customer, move it through New > Contacted > Confirmed > Paid > Done (or
// Cancelled), and record the final price and notes. Uses the existing
// CateringLead table: the final price is kept as the first line of the notes.
// ============================================

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import { niceEventDate } from '@/lib/catering-offer';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  eventType: string | null;
  eventDate: string | null;
  guestCount: string | null;
  message: string | null;
  read: boolean;
  archived: boolean;
  status: string;
  notes: string | null;
  createdAt: string;
}

const STATUSES: { value: string; label: string; color: string }[] = [
  { value: 'new', label: 'New', color: 'bg-blue-100 text-blue-800' },
  { value: 'contacted', label: 'Contacted', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-green-100 text-green-800' },
  { value: 'paid', label: 'Paid', color: 'bg-emerald-200 text-emerald-900' },
  { value: 'done', label: 'Done', color: 'bg-gray-200 text-gray-700' },
  { value: 'declined', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
];
const OTHER_STATUS: Record<string, { label: string; color: string }> = {
  quoted: { label: 'Quoted', color: 'bg-purple-100 text-purple-800' },
};
const statusInfo = (s: string) =>
  STATUSES.find((x) => x.value === s) || { value: s, ...(OTHER_STATUS[s] || { label: s, color: 'bg-gray-100 text-gray-600' }) };

const FILTERS: { key: string; label: string; match: (s: string) => boolean }[] = [
  { key: 'active', label: 'Open', match: (s) => ['new', 'contacted', 'quoted', 'confirmed', 'paid'].includes(s) },
  { key: 'new', label: 'New', match: (s) => s === 'new' },
  { key: 'confirmed', label: 'Confirmed', match: (s) => s === 'confirmed' },
  { key: 'paid', label: 'Paid', match: (s) => s === 'paid' },
  { key: 'done', label: 'Done', match: (s) => s === 'done' },
  { key: 'declined', label: 'Cancelled', match: (s) => s === 'declined' },
  { key: 'all', label: 'All', match: () => true },
];

// Final price lives in the first line of the notes: "Final price: 185,00 €"
const FINAL_RE = /^Final price: ([0-9]+(?:[.,][0-9]{1,2})?) €[ \t]*(?:\r?\n|$)/;
function splitNotes(notes: string | null): { final: string; rest: string } {
  const n = notes || '';
  const m = n.match(FINAL_RE);
  return m ? { final: m[1], rest: n.slice(m[0].length) } : { final: '', rest: n };
}
function joinNotes(final: string, rest: string): string {
  const f = final.trim().replace('.', ',');
  return (f ? `Final price: ${f} €\n` : '') + rest.trim();
}

function details(lead: Lead) {
  const lines = (lead.message || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const first = lines[0] || '';
  const kind = first.startsWith('ORDER:') ? 'Order' : first.startsWith('QUOTE REQUEST:') ? 'Quote request' : 'Quote form';
  const total = lines.find((l) => l.startsWith('ESTIMATED TOTAL:') || l.startsWith('Extras total:'));
  const salads = lines.find((l) => l.startsWith('Salads:'));
  const place = lines.find((l) => l.startsWith('Pickup') || l.startsWith('Delivery'));
  return {
    lines,
    kind,
    total: total ? total.split(':').slice(1).join(':').trim() : '',
    salads: salads ? salads.replace(/^Salads:\s*/, '').replace(/\s*\([^)]*\)/g, '') : '',
    place: place || '',
  };
}

function eventKey(lead: Lead): number {
  const m = (lead.eventDate || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return Number.MAX_SAFE_INTEGER;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 23, m[5] ? +m[5] : 59);
}

function lisbonTodayKey(): number {
  const d = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Lisbon' });
  const [y, mo, da] = d.split('-').map(Number);
  return Date.UTC(y, mo - 1, da);
}

function whatsappNumber(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length === 9 ? `351${digits}` : digits;
}

export default function CateringOrdersPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('active');
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ final: string; rest: string }>({ final: '', rest: '' });
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/leads/catering', { cache: 'no-store' });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setLeads(Array.isArray(data.leads) ? data.leads : []);
      setError('');
    } catch {
      setError('Could not load the orders. Check that you are still logged in.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [load]);

  // Opened from the email button: /admin/catering-orders?id=...
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    if (id) {
      setFilter('all');
      setOpenId(id);
    }
  }, []);

  const update = async (id: string, data: Partial<Pick<Lead, 'status' | 'read' | 'archived' | 'notes'>>) => {
    setLeads((list) => list.map((l) => (l.id === id ? { ...l, ...data } : l)));
    try {
      const res = await fetch(`/api/admin/leads/catering/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      return true;
    } catch {
      setError('Could not save the change. Reload the page and try again.');
      load();
      return false;
    }
  };

  const remove = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/leads/catering/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setLeads((list) => list.filter((l) => l.id !== id));
      setOpenId(null);
    } catch {
      setError('Could not delete. Reload the page and try again.');
    }
    setConfirmDelete(null);
  };

  const open = useMemo(() => leads.find((l) => l.id === openId) || null, [leads, openId]);

  // When an order opens: load its notes into the editor and mark it read
  useEffect(() => {
    if (!open) return;
    setDraft(splitNotes(open.notes));
    if (!open.read) update(open.id, { read: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open?.id]);

  const visible = useMemo(() => {
    const f = FILTERS.find((x) => x.key === filter) || FILTERS[0];
    return leads
      .filter((l) => f.match(l.status) || l.id === openId)
      .sort((a, b) => {
        const an = a.status === 'new' ? 0 : 1;
        const bn = b.status === 'new' ? 0 : 1;
        if (an !== bn) return an - bn;
        const ae = eventKey(a);
        const be = eventKey(b);
        if (ae !== be) return ae - be;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [leads, filter, openId]);

  const count = (key: string) => {
    const f = FILTERS.find((x) => x.key === key)!;
    return leads.filter((l) => f.match(l.status)).length;
  };
  const today = lisbonTodayKey();

  const saveNotes = async (lead: Lead) => {
    setSaving(true);
    const ok = await update(lead.id, { notes: joinNotes(draft.final, draft.rest) });
    setSaving(false);
    if (ok) {
      setSavedId(lead.id);
      setTimeout(() => setSavedId(null), 2500);
    }
  };

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#013036] mb-1">Catering orders</h1>
          <p className="text-sm text-gray-500">
            Every catering request from the website. New ones first, then by event date. Prices from the website are indicative:
            confirm with the customer and write the final price here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border ${
              filter === f.key ? 'bg-[#013036] text-white border-[#013036]' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {f.label} <span className="opacity-70">({count(f.key)})</span>
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>}
      {loading && leads.length === 0 && <p className="text-gray-500">Loading...</p>}
      {!loading && visible.length === 0 && (
        <p className="text-gray-500 bg-white rounded-xl border border-gray-200 px-5 py-8 text-center">Nothing here.</p>
      )}

      <div className="space-y-3">
        {visible.map((lead) => {
          const d = details(lead);
          const st = statusInfo(lead.status);
          const isOpen = openId === lead.id;
          const notes = splitNotes(lead.notes);
          const past = eventKey(lead) < today;
          const phone = lead.phone || '';
          return (
            <div
              key={lead.id}
              className={`bg-white rounded-xl border ${lead.status === 'new' ? 'border-blue-300 shadow-sm' : 'border-gray-200'} overflow-hidden`}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : lead.id)}
                aria-expanded={isOpen}
                className="w-full text-left px-5 py-4 flex flex-wrap items-center gap-x-6 gap-y-2 hover:bg-gray-50"
              >
                <div className="min-w-[150px]">
                  <p className={`font-bold flex items-center gap-1.5 ${past ? 'text-gray-400' : 'text-[#013036]'}`}>
                    <CalendarDays className="w-4 h-4" />
                    {niceEventDate(lead.eventDate) || 'No date'}
                  </p>
                  <p className="text-sm text-gray-500 flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    {lead.guestCount || '?'} people
                  </p>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <p className="font-semibold text-gray-900 flex items-center gap-2">
                    {!lead.read && <span className="w-2 h-2 rounded-full bg-blue-600" aria-label="Unread" />}
                    {lead.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {d.kind}
                    {lead.eventType ? ` · ${lead.eventType}` : ''}
                    {d.salads ? ` · ${d.salads}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  {notes.final ? (
                    <p className="font-bold text-[#013036]">{notes.final} €</p>
                  ) : d.total ? (
                    <p className="font-semibold text-gray-700">
                      {d.total} <span className="text-xs font-normal text-gray-400">indicative</span>
                    </p>
                  ) : null}
                  <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${st.color}`}>{st.label}</span>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </button>

              {isOpen && (
                <div className="border-t border-gray-100 px-5 py-5 grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:${phone}`} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#013036] text-white text-sm">
                          <Phone className="w-4 h-4" />
                          {phone}
                        </a>
                      )}
                      {phone && (
                        <a
                          href={`https://wa.me/${whatsappNumber(phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-green-600 text-white text-sm"
                        >
                          <MessageCircle className="w-4 h-4" />
                          WhatsApp
                        </a>
                      )}
                      {lead.email ? (
                        <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm">
                          <Mail className="w-4 h-4" />
                          {lead.email}
                        </a>
                      ) : (
                        <span className="text-sm text-gray-500 self-center">No email given</span>
                      )}
                    </div>
                    <ul className="text-sm text-gray-800 space-y-1.5 bg-gray-50 rounded-lg p-4">
                      {d.lines.length ? d.lines.map((l, i) => <li key={i}>{l}</li>) : <li>No details.</li>}
                      {lead.company && <li>Company: {lead.company}</li>}
                    </ul>
                    <p className="text-xs text-gray-400">
                      Received {new Date(lead.createdAt).toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon' })}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Status</p>
                      <div className="flex flex-wrap gap-2">
                        {STATUSES.map((s) => (
                          <button
                            key={s.value}
                            type="button"
                            onClick={() => update(lead.id, { status: s.value, read: true })}
                            className={`px-3 py-1.5 rounded-full text-sm border ${
                              lead.status === s.value ? `${s.color} border-transparent font-semibold` : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="block text-sm font-medium text-gray-700">
                      Final price agreed (€)
                      <input
                        inputMode="decimal"
                        value={draft.final}
                        onChange={(e) => setDraft((x) => ({ ...x, final: e.target.value.replace(/[^0-9.,]/g, '') }))}
                        placeholder={d.total ? `Indicative: ${d.total}` : 'e.g. 185,00'}
                        className="mt-1 block w-full max-w-[220px] px-3 py-2 border border-gray-300 rounded-lg text-sm font-normal"
                      />
                    </label>
                    <label className="block text-sm font-medium text-gray-700">
                      Notes
                      <textarea
                        rows={4}
                        value={draft.rest}
                        onChange={(e) => setDraft((x) => ({ ...x, rest: e.target.value }))}
                        placeholder="What was agreed: salads, time, delivery fee, payment..."
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-normal"
                      />
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveNotes(lead)}
                        className="px-4 py-2 rounded-lg bg-[#F9AF17] text-[#013036] font-semibold text-sm disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save price and notes'}
                      </button>
                      {savedId === lead.id && <span className="text-sm text-green-700">Saved</span>}
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => {
                          update(lead.id, { archived: true });
                          setLeads((list) => list.filter((l) => l.id !== lead.id));
                          setOpenId(null);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
                      >
                        <Archive className="w-4 h-4" />
                        Archive
                      </button>
                      {confirmDelete === lead.id ? (
                        <span className="inline-flex items-center gap-2 text-sm">
                          <span className="text-red-700">Delete for good?</span>
                          <button type="button" onClick={() => remove(lead.id)} className="font-semibold text-red-700 underline">
                            Yes, delete
                          </button>
                          <button type="button" onClick={() => setConfirmDelete(null)} className="text-gray-600 underline">
                            Keep
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(lead.id)}
                          className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
