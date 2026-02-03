'use client';

import { useState, useEffect } from 'react';
import {
  Archive,
  Trash2,
  ExternalLink,
  Loader2,
  Clock,
  Search,
  X,
  ChevronRight,
  AlertCircle,
  Inbox,
  Phone,
  Building,
  Calendar,
  UserCheck,
} from 'lucide-react';

// ============================================
// Types
// ============================================

type CateringStatus = 'new' | 'contacted' | 'quoted' | 'confirmed' | 'declined';

interface CateringLead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  eventType?: string;
  eventDate?: string;
  guestCount?: number;
  message?: string;
  status: string;
  read: boolean;
  archived: boolean;
  notes?: string;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  quoted: 'bg-purple-100 text-purple-800',
  confirmed: 'bg-green-100 text-green-800',
  declined: 'bg-red-100 text-red-800',
};

const statusLabels: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  confirmed: 'Confirmed',
  declined: 'Declined',
};

// ============================================
// Component
// ============================================

export default function CateringLeadsPage() {
  const [filter, setFilter] = useState<CateringStatus | 'all'>('all');
  const [cateringList, setCateringList] = useState<CateringLead[]>([]);
  const [counts, setCounts] = useState({
    total: 0, unread: 0, new: 0, contacted: 0, quoted: 0, confirmed: 0, declined: 0, archived: 0,
  });
  const [selected, setSelected] = useState<CateringLead | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ============================================
  // Data Fetching
  // ============================================

  useEffect(() => {
    loadCatering();
  }, [filter]);

  const loadCatering = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('status', filter);
      const res = await fetch(`/api/admin/leads/catering?${params}`);
      const text = await res.text();

      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch {
        console.error('[Catering] Invalid JSON:', text.substring(0, 200));
        throw new Error('API returned invalid response');
      }

      let list: CateringLead[] = [];
      if (Array.isArray(data)) {
        list = data;
      } else if (data && Array.isArray(data.leads)) {
        list = data.leads;
      } else if (data && Array.isArray(data.data)) {
        list = data.data;
      }

      setCateringList(list);
      setCounts({
        total: data?.counts?.total ?? list.length,
        unread: data?.counts?.unread ?? 0,
        new: data?.counts?.new ?? 0,
        contacted: data?.counts?.contacted ?? 0,
        quoted: data?.counts?.quoted ?? 0,
        confirmed: data?.counts?.confirmed ?? 0,
        declined: data?.counts?.declined ?? 0,
        archived: data?.counts?.archived ?? 0,
      });
    } catch (err: any) {
      console.error('[Catering] Load error:', err);
      setError(err?.message || 'Failed to load catering leads');
      setCateringList([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Actions — ID sent in body, NOT in URL path
  // ============================================

  const markAsRead = async (id: string) => {
    try {
      await fetch('/api/admin/leads/catering', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, read: true }),
      });
      loadCatering();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch('/api/admin/leads/catering', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, read: true }),
      });
      if (selected?.id === id) {
        setSelected({ ...selected, status, read: true });
      }
      loadCatering();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const archiveLead = async (id: string) => {
    try {
      await fetch('/api/admin/leads/catering', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, archived: true }),
      });
      setSelected(null);
      loadCatering();
    } catch (err) {
      console.error('Error archiving:', err);
    }
  };

  const deleteLead = async (id: string) => {
    if (!confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      await fetch(`/api/admin/leads/catering?id=${id}`, { method: 'DELETE' });
      setSelected(null);
      loadCatering();
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  // ============================================
  // Helpers
  // ============================================

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return dateString || '';
    }
  };

  const openDetail = (lead: CateringLead) => {
    setSelected(lead);
    if (!lead.read) markAsRead(lead.id);
  };

  const filtered = cateringList.filter((l) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (l.name || '').toLowerCase().includes(q) ||
      (l.email || '').toLowerCase().includes(q) ||
      (l.company || '').toLowerCase().includes(q) ||
      (l.eventType || '').toLowerCase().includes(q)
    );
  });

  // ============================================
  // Render
  // ============================================

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Catering Inquiries</h1>
        <p className="text-gray-500">Manage catering and event inquiries</p>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2 flex-wrap">
          {(['all', 'new', 'contacted', 'quoted', 'confirmed', 'declined'] as (CateringStatus | 'all')[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors capitalize ${
                filter === f
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f}
              {f !== 'all' && (counts as any)[f] > 0 && (
                <span className="ml-1.5 text-xs">({(counts as any)[f]})</span>
              )}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-sm ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
          <button onClick={loadCatering} className="ml-auto text-sm font-medium underline">Retry</button>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-6 h-6 animate-spin text-brand-accent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
          <Inbox className="w-12 h-12 mb-3" />
          <p className="font-medium">No catering inquiries found</p>
          <p className="text-sm mt-1">
            {searchQuery ? 'Try a different search term' : 'Inquiries will appear here when submitted'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {filtered.map((lead) => (
            <button
              key={lead.id}
              onClick={() => openDetail(lead)}
              className={`w-full flex items-start gap-4 p-4 text-left hover:bg-gray-50 transition-colors ${
                !lead.read ? 'bg-blue-50/50' : ''
              }`}
            >
              <div className="flex-shrink-0 mt-1">
                {!lead.read ? (
                  <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
                ) : (
                  <div className="w-2.5 h-2.5" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm ${!lead.read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                    {lead.name}
                  </span>
                  {lead.company && <span className="text-xs text-gray-400">• {lead.company}</span>}
                  <span className={`px-2 py-0.5 text-xs rounded-full ${statusColors[lead.status] || 'bg-gray-100 text-gray-600'}`}>
                    {statusLabels[lead.status] || lead.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  {lead.eventType && <span>{lead.eventType}</span>}
                  {lead.guestCount && <span>• {lead.guestCount} guests</span>}
                  {lead.eventDate && <span>• {lead.eventDate}</span>}
                </div>
                {lead.message && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{lead.message}</p>}
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="text-xs text-gray-400">{formatDate(lead.createdAt)}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
            </button>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selected.name}</h2>
                <p className="text-sm text-gray-500">{selected.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 text-sm rounded-full ${statusColors[selected.status] || 'bg-gray-100 text-gray-600'}`}>
                  {statusLabels[selected.status] || selected.status}
                </span>
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {selected.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4 text-gray-400" /> {selected.phone}
                  </div>
                )}
                {selected.company && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Building className="w-4 h-4 text-gray-400" /> {selected.company}
                  </div>
                )}
                {selected.eventType && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-gray-400" /> {selected.eventType}
                  </div>
                )}
                {selected.guestCount && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <UserCheck className="w-4 h-4 text-gray-400" /> {selected.guestCount} guests
                  </div>
                )}
                {selected.eventDate && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-gray-400" /> Event: {selected.eventDate}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock className="w-3 h-3" /> Submitted: {formatDate(selected.createdAt)}
              </div>
              {selected.message && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Message</p>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{selected.message}</p>
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => updateStatus(selected.id, value)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        selected.status === value
                          ? statusColors[value]
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 border-t flex items-center justify-between">
              <div className="flex gap-2">
                <button onClick={() => archiveLead(selected.id)} className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm">
                  <Archive className="w-4 h-4" /> Archive
                </button>
                <button onClick={() => deleteLead(selected.id)} className="inline-flex items-center gap-2 px-4 py-2 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 text-sm">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
              <a href={`mailto:${selected.email}?subject=Re: Catering Inquiry for The Happy Salad`} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light text-sm">
                <ExternalLink className="w-4 h-4" /> Reply via Email
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
