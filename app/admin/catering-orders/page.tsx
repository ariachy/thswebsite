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
  Building2,
  MapPin,
  Store,
  Truck,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  ExternalLink,
  ChevronUp,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import { niceEventDate } from '@/lib/catering-offer';
import { firstAmount, joinLeadNotes, parseOrderMessage, splitLeadNotes } from '@/lib/catering-order-format';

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

const splitNotes = (notes: string | null) => splitLeadNotes(notes);

function details(lead: Lead) {
  const p = parseOrderMessage(lead.message);
  if (!p.fulfilment && /\((pickup|delivery)\)$/.test(lead.eventType || '')) {
    p.delivery = /delivery\)$/.test(lead.eventType || '');
    p.fulfilment = p.delivery ? 'Delivery and setup' : 'Pickup at the restaurant';
  }
  const optionName = (lead.eventType || '').replace(/\s*\((pickup|delivery)\)$/, '');
  const saladNames = p.salads.map((x) => x.replace(/\s*\([^)]*\)$/, ''));
  return { ...p, optionName, saladNames, company: p.company || lead.company || '' };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5">{title}</p>
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-1 text-sm">
      <span className="w-28 flex-shrink-0 text-gray-500">{label}</span>
      <span className="text-gray-900 min-w-0 break-words">{children}</span>
    </div>
  );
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
  const [stripe, setStripe] = useState<{ configured: boolean; mode: 'test' | 'live'; webhook: boolean } | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payBusy, setPayBusy] = useState(false);
  const [payError, setPayError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/admin/catering-orders/stripe-status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setStripe(d))
      .catch(() => setStripe(null));
  }, []);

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
    const n = splitNotes(open.notes);
    setDraft({ final: n.final, rest: n.rest });
    const amount = n.payment ? firstAmount(n.payment.amount) : n.final ? firstAmount(n.final) : firstAmount(parseOrderMessage(open.message).total);
    setPayAmount(amount ? amount.toFixed(2).replace('.', ',') : '');
    setPayError('');
    setCopied(false);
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

  const createLink = async (lead: Lead) => {
    const amount = firstAmount(payAmount);
    if (!amount) {
      setPayError('Enter the amount to charge.');
      return;
    }
    setPayBusy(true);
    setPayError('');
    try {
      const res = await fetch(`/api/admin/catering-orders/${lead.id}/payment-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not create the link.');
      setLeads((list) => list.map((l) => (l.id === lead.id ? { ...l, notes: data.notes, status: data.status, read: true } : l)));
      setCopied(false);
    } catch (err: any) {
      setPayError(err?.message || 'Could not create the link.');
    }
    setPayBusy(false);
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = (lead: Lead, url: string, amount: string) => {
    const d = details(lead);
    const first = lead.name.split(' ')[0];
    const day = niceEventDate(lead.eventDate);
    const en = d.language && d.language.toUpperCase() !== 'PT';
    return en
      ? `Hi ${first}! Thank you for your order with The Happy Salad (${d.optionName || 'catering'}, ${lead.guestCount || ''} people${day ? `, ${day}` : ''}). The total is ${amount}. You can pay here by card, MB WAY or Multibanco: ${url}`
      : `Olá ${first}! Obrigado pela sua encomenda na The Happy Salad (${d.optionName || 'catering'}, ${lead.guestCount || ''} pessoas${day ? `, ${day}` : ''}). O total é ${amount}. Pode pagar aqui com MB WAY, Multibanco ou cartão: ${url}`;
  };

  const saveNotes = async (lead: Lead) => {
    setSaving(true);
    const ok = await update(lead.id, { notes: joinLeadNotes({ ...splitNotes(lead.notes), final: draft.final, rest: draft.rest }) });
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
                  <p className="text-sm text-gray-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{d.optionName || d.kind}</span>
                    {d.fulfilment && (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${d.delivery ? 'bg-orange-100 text-orange-800' : 'bg-teal-50 text-teal-800'}`}>
                        {d.delivery ? <Truck className="w-3 h-3" /> : <Store className="w-3 h-3" />}
                        {d.delivery ? 'Delivery' : 'Pickup'}
                      </span>
                    )}
                    {d.saladNames.length > 0 && <span>· {d.saladNames.join(', ')}</span>}
                    {d.kind === 'Quote form' && <span>· old quote form</span>}
                  </p>
                </div>
                <div className="text-right">
                  {notes.final ? (
                    <p className="font-bold text-[#013036]">{notes.final} €</p>
                  ) : d.total && /€/.test(d.total) ? (
                    <p className="font-semibold text-gray-700">
                      {d.total.replace(/\s*\+.*$/, '')} <span className="text-xs font-normal text-gray-400">indicative</span>
                    </p>
                  ) : null}
                  <span className="inline-flex flex-wrap justify-end gap-1 mt-1">
                    {notes.paid ? (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-600 text-white">Paid online</span>
                    ) : notes.payment ? (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-indigo-100 text-indigo-800">Link sent</span>
                    ) : null}
                    <span className={`px-2 py-0.5 text-xs rounded-full ${st.color}`}>{st.label}</span>
                  </span>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </button>

              {isOpen && (
                <div className="border-t border-gray-100 px-5 py-5 grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6">
                  <div className="space-y-3">
                    <Block title="When and where">
                      <Row label="Day">
                        <strong>{niceEventDate(lead.eventDate) || 'Not given'}</strong>
                      </Row>
                      <Row label="People">{lead.guestCount || '?'}</Row>
                      {d.fulfilment && (
                        <Row label="How">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            {d.delivery ? <Truck className="w-4 h-4" /> : <Store className="w-4 h-4" />}
                            {d.delivery ? 'Delivery and setup' : 'Pickup at the restaurant'}
                          </span>
                        </Row>
                      )}
                      {d.address && (
                        <Row label={d.delivery ? 'Deliver to' : 'Address'}>
                          <span className="inline-flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            {d.address}
                          </span>
                        </Row>
                      )}
                    </Block>

                    {(d.kind !== 'Quote form' || d.saladNames.length > 0) && (
                      <Block title="The order">
                        <Row label="Choice">
                          <strong>{d.optionName || d.title}</strong>
                        </Row>
                        {d.salads.length > 0 && (
                          <Row label="Salads">
                            <span className="flex flex-col gap-0.5">
                              {d.salads.map((x) => (
                                <span key={x}>{x}</span>
                              ))}
                            </span>
                          </Row>
                        )}
                        {d.included && <Row label="Included">{d.included}</Row>}
                        {d.extras.length > 0 && (
                          <Row label="Extras">
                            <span className="flex flex-col gap-0.5">
                              {d.extras.map((x) => (
                                <span key={x}>{x}</span>
                              ))}
                            </span>
                          </Row>
                        )}
                      </Block>
                    )}

                    {(d.priceLines.length > 0 || d.total) && (
                      <Block title="Price (indicative)">
                        <div className="text-sm space-y-1">
                          {d.priceLines.map((l, i) => (
                            <div key={i} className="flex justify-between gap-4">
                              <span className="text-gray-600">{l.label}</span>
                              <span className={`whitespace-nowrap ${l.amount.startsWith('-') ? 'text-green-700' : 'text-gray-900'}`}>{l.amount}</span>
                            </div>
                          ))}
                          {d.code && <p className={`text-xs pt-1 ${d.codeOk ? 'text-green-700' : 'text-red-700'}`}>Code: {d.code}</p>}
                          {d.total && (
                            <div className="flex justify-between gap-4 border-t border-gray-100 pt-2 mt-1 font-bold text-[#013036]">
                              <span>Total</span>
                              <span className="text-right">{d.total}</span>
                            </div>
                          )}
                        </div>
                      </Block>
                    )}

                    <Block title="Customer">
                      <Row label="Name">
                        <strong>{lead.name}</strong>
                      </Row>
                      {d.company && (
                        <Row label="Company">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-4 h-4" />
                            {d.company}
                          </span>
                        </Row>
                      )}
                      {d.nif && <Row label="NIF">{d.nif}</Row>}
                      <Row label="Email">{lead.email ? <a href={`mailto:${lead.email}`} className="underline">{lead.email}</a> : <span className="text-gray-400">Not given</span>}</Row>
                      <div className="flex flex-wrap gap-2 pt-2">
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
                        {lead.email && (
                          <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm">
                            <Mail className="w-4 h-4" />
                            Email
                          </a>
                        )}
                      </div>
                    </Block>

                    {d.note && (
                      <Block title="Customer note">
                        <p className="text-sm text-gray-900 whitespace-pre-line">{d.note}</p>
                      </Block>
                    )}

                    {d.other.length > 0 && (
                      <Block title={d.kind === 'Quote form' ? 'Message' : 'Other details'}>
                        <ul className="text-sm text-gray-800 space-y-1">
                          {d.other.map((l, i) => (
                            <li key={i}>{l}</li>
                          ))}
                        </ul>
                      </Block>
                    )}

                    <p className="text-xs text-gray-400">
                      Received {new Date(lead.createdAt).toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon' })}
                      {d.language ? ` · customer language ${d.language}` : ''}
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
                        placeholder={/€/.test(d.total) ? `Indicative: ${d.total.replace(/\s*\+.*$/, '')}` : 'e.g. 185,00'}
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
                    <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                      <p className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                        <CreditCard className="w-4 h-4" />
                        Payment
                        {stripe?.configured && stripe.mode === 'test' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">Stripe test mode</span>
                        )}
                      </p>
                      {notes.paid && (
                        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                          <Check className="w-4 h-4" />
                          Paid online: {notes.paid}
                        </p>
                      )}
                      {!stripe?.configured ? (
                        <p className="text-sm text-gray-500">
                          Stripe is not connected yet. Once the Stripe key is on the server, you can create a payment link here and send it by
                          WhatsApp or email.
                        </p>
                      ) : (
                        <>
                          {notes.payment && (
                            <div className="space-y-2">
                              <p className="text-sm text-gray-600">
                                Link for <strong>{notes.payment.amount}</strong>
                                {notes.paid ? ' (paid)' : ''}
                              </p>
                              <div className="flex items-center gap-2">
                                <input
                                  readOnly
                                  value={notes.payment.url}
                                  onFocus={(e) => e.target.select()}
                                  aria-label="Payment link"
                                  className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 text-gray-700"
                                />
                                <a
                                  href={notes.payment.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="Open the payment page"
                                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => copyLink(notes.payment!.url)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#013036] text-white text-sm"
                                >
                                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                  {copied ? 'Copied' : 'Copy link'}
                                </button>
                                {phone && (
                                  <a
                                    href={`https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(shareText(lead, notes.payment.url, notes.payment.amount))}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-600 text-white text-sm"
                                  >
                                    <MessageCircle className="w-4 h-4" />
                                    Send by WhatsApp
                                  </a>
                                )}
                                {lead.email && (
                                  <a
                                    href={`mailto:${lead.email}?subject=${encodeURIComponent(
                                      d.language && d.language.toUpperCase() !== 'PT' ? 'The Happy Salad: payment link' : 'The Happy Salad: link para pagamento',
                                    )}&body=${encodeURIComponent(shareText(lead, notes.payment.url, notes.payment.amount))}`}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                  >
                                    <Mail className="w-4 h-4" />
                                    Send by email
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                          {!notes.paid && (
                            <div className="flex flex-wrap items-end gap-2 pt-1">
                              <label className="text-sm font-medium text-gray-700">
                                Amount to charge (€)
                                <input
                                  inputMode="decimal"
                                  value={payAmount}
                                  onChange={(e) => setPayAmount(e.target.value.replace(/[^0-9.,]/g, ''))}
                                  className="mt-1 block w-36 px-3 py-2 border border-gray-300 rounded-lg text-sm font-normal"
                                />
                              </label>
                              <button
                                type="button"
                                disabled={payBusy}
                                onClick={() => createLink(lead)}
                                className="px-4 py-2 rounded-lg bg-[#F9AF17] text-[#013036] font-semibold text-sm disabled:opacity-60"
                              >
                                {payBusy ? 'Creating...' : notes.payment ? 'Create a new link' : 'Create payment link'}
                              </button>
                            </div>
                          )}
                          {notes.payment && !notes.paid && (
                            <p className="text-xs text-gray-500">A new link switches the old one off, so only the newest can be paid.</p>
                          )}
                          {!stripe.webhook && (
                            <p className="text-xs text-gray-500">Payments are not marked automatically yet: set the status to Paid when Stripe tells you.</p>
                          )}
                          {payError && <p className="text-sm text-red-700">{payError}</p>}
                        </>
                      )}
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
