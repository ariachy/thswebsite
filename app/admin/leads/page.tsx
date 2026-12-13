'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  Users,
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
  MessageSquare,
  Send,
} from 'lucide-react';

import LeadReplyBox from '@/components/admin/LeadReplyBox';

// ============================================
// Types
// ============================================

type Tab = 'contact' | 'catering';
type ContactFilter = 'all' | 'unread' | 'archived';
type CateringStatus = 'new' | 'contacted' | 'quoted' | 'confirmed' | 'declined';


/** Phone as typed -> number for a WhatsApp link (Portuguese numbers get 351 in front). */
function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (phone.trim().startsWith('+') || digits.startsWith('00')) return digits.replace(/^00/, '');
  return digits.length === 9 ? `351${digits}` : digits;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  read: boolean;
  archived: boolean;
  notes?: string;
  createdAt: string;
}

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

interface LeadReply {
  id: string;
  leadId: string;
  leadType: string;
  subject: string;
  message: string;
  sentVia: string;
  sentAt: string;
}

// ============================================
// Constants
// ============================================

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  quoted: 'bg-purple-100 text-purple-800',
  confirmed: 'bg-green-100 text-green-800',
  declined: 'bg-red-100 text-red-800',
  paid: 'bg-emerald-200 text-emerald-900',
  done: 'bg-gray-200 text-gray-700',
};

const statusLabels: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  confirmed: 'Confirmed',
  declined: 'Declined',
  paid: 'Paid',
  done: 'Done',
};

// ============================================
// Component
// ============================================

export default function LeadsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('contact');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Contact state
  const [contactFilter, setContactFilter] = useState<ContactFilter>('all');
  const [contactList, setContactList] = useState<ContactMessage[]>([]);
  const [contactCounts, setContactCounts] = useState({ total: 0, unread: 0, archived: 0 });
  const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(null);
  const [contactSearch, setContactSearch] = useState('');

  // Catering state
  const [cateringFilter, setCateringFilter] = useState<CateringStatus | 'all'>('all');
  const [cateringList, setCateringList] = useState<CateringLead[]>([]);
  const [cateringCounts, setCateringCounts] = useState({
    total: 0, unread: 0, new: 0, contacted: 0, quoted: 0, confirmed: 0, declined: 0, archived: 0,
  });
  const [selectedCatering, setSelectedCatering] = useState<CateringLead | null>(null);
  const [cateringSearch, setCateringSearch] = useState('');

  // Reply history state
  const [replies, setReplies] = useState<LeadReply[]>([]);
  const [repliesLoading, setRepliesLoading] = useState(false);

  // ============================================
  // Data Fetching
  // ============================================

  // Load BOTH counts on mount so catering badge shows immediately
  useEffect(() => {
    loadBothCounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load active tab data when tab or filter changes
  useEffect(() => {
    loadActiveTab();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, contactFilter, cateringFilter]);

  const loadBothCounts = async () => {
    try {
      // Fetch contacts (just to get counts)
      const contactRes = await fetch('/api/admin/leads/contact?filter=all');
      const contactData = await contactRes.json().catch(() => ({}));
      setContactCounts({
        total: contactData?.counts?.total ?? 0,
        unread: contactData?.counts?.unread ?? 0,
        archived: contactData?.counts?.archived ?? 0,
      });

      // Fetch catering (just to get counts)
      const cateringRes = await fetch('/api/admin/leads/catering');
      const cateringData = await cateringRes.json().catch(() => ({}));
      setCateringCounts({
        total: cateringData?.counts?.total ?? 0,
        unread: cateringData?.counts?.unread ?? 0,
        new: cateringData?.counts?.new ?? 0,
        contacted: cateringData?.counts?.contacted ?? 0,
        quoted: cateringData?.counts?.quoted ?? 0,
        confirmed: cateringData?.counts?.confirmed ?? 0,
        declined: cateringData?.counts?.declined ?? 0,
        archived: cateringData?.counts?.archived ?? 0,
      });
    } catch {
      // Silently fail — counts will update when tab is clicked
    }
  };

  const loadActiveTab = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'contact') {
        await loadContacts();
      } else {
        await loadCatering();
      }
    } catch (err: any) {
      console.error('[Leads] Fetch error:', err);
      setError(err?.message || 'Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadContacts = async () => {
    const res = await fetch(`/api/admin/leads/contact?filter=${contactFilter}`);
    const text = await res.text();

    let data: any = {};
    try {
      data = JSON.parse(text);
    } catch {
      console.error('[Leads] API did not return valid JSON:', text.substring(0, 200));
      throw new Error('API returned invalid response. Make sure the API route files are installed.');
    }

    let list: ContactMessage[] = [];
    if (Array.isArray(data)) {
      list = data;
    } else if (data && Array.isArray(data.messages)) {
      list = data.messages;
    } else if (data && Array.isArray(data.data)) {
      list = data.data;
    }

    setContactList(list);
    setContactCounts({
      total: data?.counts?.total ?? list.length,
      unread: data?.counts?.unread ?? 0,
      archived: data?.counts?.archived ?? 0,
    });
  };

  const loadCatering = async () => {
    const params = new URLSearchParams();
    if (cateringFilter !== 'all') params.set('status', cateringFilter);
    const res = await fetch(`/api/admin/leads/catering?${params}`);
    const text = await res.text();

    let data: any = {};
    try {
      data = JSON.parse(text);
    } catch {
      console.error('[Leads] API did not return valid JSON:', text.substring(0, 200));
      throw new Error('API returned invalid response. Make sure the API route files are installed.');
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
    setCateringCounts({
      total: data?.counts?.total ?? list.length,
      unread: data?.counts?.unread ?? 0,
      new: data?.counts?.new ?? 0,
      contacted: data?.counts?.contacted ?? 0,
      quoted: data?.counts?.quoted ?? 0,
      confirmed: data?.counts?.confirmed ?? 0,
      declined: data?.counts?.declined ?? 0,
      archived: data?.counts?.archived ?? 0,
    });
  };

  const loadReplies = useCallback(async (leadId: string, leadType: 'contact' | 'catering') => {
    setRepliesLoading(true);
    try {
      const res = await fetch(`/api/leads/reply?id=${leadId}&type=${leadType}`);
      const data = await res.json();
      setReplies(data.replies || []);
    } catch {
      setReplies([]);
    } finally {
      setRepliesLoading(false);
    }
  }, []);

  // ============================================
  // Contact Actions — ID in body/query, NOT in URL path
  // ============================================

  const markContactAsRead = async (id: string) => {
    try {
      await fetch('/api/admin/leads/contact', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, read: true }),
      });
      loadActiveTab();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const archiveContact = async (id: string) => {
    try {
      await fetch('/api/admin/leads/contact', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, archived: true }),
      });
      setSelectedContact(null);
      loadActiveTab();
    } catch (err) {
      console.error('Error archiving:', err);
    }
  };

  const deleteContact = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
      await fetch(`/api/admin/leads/contact?id=${id}`, { method: 'DELETE' });
      setSelectedContact(null);
      loadActiveTab();
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  // ============================================
  // Catering Actions — ID in body/query, NOT in URL path
  // ============================================

  const markCateringAsRead = async (id: string) => {
    try {
      await fetch('/api/admin/leads/catering', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, read: true }),
      });
      loadActiveTab();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const updateCateringStatus = async (id: string, status: string) => {
    try {
      await fetch('/api/admin/leads/catering', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, read: true }),
      });
      if (selectedCatering?.id === id) {
        setSelectedCatering({ ...selectedCatering, status, read: true });
      }
      loadActiveTab();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const archiveCatering = async (id: string) => {
    try {
      await fetch('/api/admin/leads/catering', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, archived: true }),
      });
      setSelectedCatering(null);
      loadActiveTab();
    } catch (err) {
      console.error('Error archiving:', err);
    }
  };

  const deleteCatering = async (id: string) => {
    if (!confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      await fetch(`/api/admin/leads/catering?id=${id}`, { method: 'DELETE' });
      setSelectedCatering(null);
      loadActiveTab();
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
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString || '';
    }
  };

  const openContactDetail = (msg: ContactMessage) => {
    setSelectedContact(msg);
    setReplies([]);
    loadReplies(msg.id, 'contact');
    if (!msg.read) {
      markContactAsRead(msg.id);
    }
  };

  const openCateringDetail = (lead: CateringLead) => {
    setSelectedCatering(lead);
    setReplies([]);
    loadReplies(lead.id, 'catering');
    if (!lead.read) {
      markCateringAsRead(lead.id);
    }
  };

  const handleContactReplySent = () => {
    loadActiveTab();
    loadBothCounts();
    if (selectedContact) {
      loadReplies(selectedContact.id, 'contact');
      // Refresh selected contact data
      fetch(`/api/admin/leads/contact?id=${selectedContact.id}`)
        .then((res) => res.json())
        .then((data) => {
          const updated = data?.message || data?.data || data;
          if (updated && updated.id) setSelectedContact(updated);
        })
        .catch(() => {});
    }
  };

  const handleCateringReplySent = () => {
    loadActiveTab();
    loadBothCounts();
    if (selectedCatering) {
      loadReplies(selectedCatering.id, 'catering');
      // Refresh selected catering data
      fetch(`/api/admin/leads/catering?id=${selectedCatering.id}`)
        .then((res) => res.json())
        .then((data) => {
          const updated = data?.lead || data?.data || data;
          if (updated && updated.id) setSelectedCatering(updated);
        })
        .catch(() => {});
    }
  };

  // Filtered lists
  const filteredContacts = contactList.filter((m) => {
    if (!contactSearch) return true;
    const q = contactSearch.toLowerCase();
    return (
      (m.name || '').toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q) ||
      (m.subject || '').toLowerCase().includes(q) ||
      (m.message || '').toLowerCase().includes(q)
    );
  });

  const filteredLeads = cateringList.filter((l) => {
    if (!cateringSearch) return true;
    const q = cateringSearch.toLowerCase();
    return (
      (l.name || '').toLowerCase().includes(q) ||
      (l.email || '').toLowerCase().includes(q) ||
      (l.company || '').toLowerCase().includes(q) ||
      (l.eventType || '').toLowerCase().includes(q)
    );
  });

  // ============================================
  // Reply History Component (shared)
  // ============================================

  const ReplyHistory = () => {
    if (repliesLoading) {
      return (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
          <span className="ml-2 text-sm text-gray-400">Loading replies...</span>
        </div>
      );
    }
    if (replies.length === 0) return null;

    return (
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
          Reply History ({replies.length})
        </p>
        <div className="space-y-3">
          {replies.map((reply) => (
            <div key={reply.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Send className="w-3.5 h-3.5 text-green-600" />
                  <span className="text-xs font-medium text-green-700">
                    Sent via {reply.sentVia}@thehappysalad.com
                  </span>
                </div>
                <span className="text-xs text-green-600">{formatDate(reply.sentAt)}</span>
              </div>
              <p className="text-xs text-green-700 font-medium mb-1">{reply.subject}</p>
              <p className="text-sm text-green-800 whitespace-pre-wrap">{reply.message}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ============================================
  // Render
  // ============================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
        <p className="text-gray-500">Manage contact messages and catering inquiries</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        <button
          onClick={() => { setActiveTab('contact'); setSelectedContact(null); }}
          className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'contact'
              ? 'border-brand-accent text-brand-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Mail className="w-4 h-4" />
          Contact Messages
          {contactCounts.unread > 0 && (
            <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
              {contactCounts.unread}
            </span>
          )}
        </button>
        <button
          onClick={() => { setActiveTab('catering'); setSelectedCatering(null); }}
          className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'catering'
              ? 'border-brand-accent text-brand-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Catering Inquiries
          {cateringCounts.unread > 0 && (
            <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
              {cateringCounts.unread}
            </span>
          )}
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
          <button onClick={loadActiveTab} className="ml-auto text-sm font-medium underline">
            Retry
          </button>
        </div>
      )}

      {/* ============================================ */}
      {/* CONTACT TAB                                  */}
      {/* ============================================ */}
      {activeTab === 'contact' && (
        <div className="space-y-4">
          {/* Filters + Search */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-2">
              {(['all', 'unread', 'archived'] as ContactFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setContactFilter(f)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors capitalize ${
                    contactFilter === f
                      ? 'bg-brand-primary text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f}
                  {f === 'unread' && contactCounts.unread > 0 && (
                    <span className="ml-1.5 text-xs">({contactCounts.unread})</span>
                  )}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[200px] max-w-sm ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder="Search messages..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
              />
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="w-6 h-6 animate-spin text-brand-accent" />
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Inbox className="w-12 h-12 mb-3" />
              <p className="font-medium">No messages found</p>
              <p className="text-sm mt-1">
                {contactSearch ? 'Try a different search term' : 'Messages will appear here when someone contacts you'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border divide-y">
              {filteredContacts.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => openContactDetail(msg)}
                  className={`w-full flex items-start gap-4 p-4 text-left hover:bg-gray-50 transition-colors ${
                    !msg.read ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="flex-shrink-0 mt-1">
                    {!msg.read ? (
                      <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
                    ) : (
                      <div className="w-2.5 h-2.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${!msg.read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                        {msg.name}
                      </span>
                      <span className="text-xs text-gray-400">&lt;{msg.email}&gt;</span>
                    </div>
                    {msg.subject && (
                      <p className={`text-sm mt-0.5 ${!msg.read ? 'font-medium text-gray-800' : 'text-gray-600'}`}>
                        {msg.subject}
                      </p>
                    )}
                    <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{msg.message}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="text-xs text-gray-400">{formatDate(msg.createdAt)}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================ */}
      {/* CATERING TAB                                 */}
      {/* ============================================ */}
      {activeTab === 'catering' && (
        <div className="space-y-4">
          {/* Filters + Search */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-2 flex-wrap">
              {(['all', 'new', 'contacted', 'quoted', 'confirmed', 'declined'] as (CateringStatus | 'all')[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setCateringFilter(f)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors capitalize ${
                    cateringFilter === f
                      ? 'bg-brand-primary text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f}
                  {f !== 'all' && (cateringCounts as any)[f] > 0 && (
                    <span className="ml-1.5 text-xs">({(cateringCounts as any)[f]})</span>
                  )}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[200px] max-w-sm ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={cateringSearch}
                onChange={(e) => setCateringSearch(e.target.value)}
                placeholder="Search leads..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
              />
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="w-6 h-6 animate-spin text-brand-accent" />
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Inbox className="w-12 h-12 mb-3" />
              <p className="font-medium">No catering inquiries found</p>
              <p className="text-sm mt-1">
                {cateringSearch ? 'Try a different search term' : 'Inquiries will appear here when submitted'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border divide-y">
              {filteredLeads.map((lead) => (
                <button
                  key={lead.id}
                  onClick={() => openCateringDetail(lead)}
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
                      {lead.company && (
                        <span className="text-xs text-gray-400">• {lead.company}</span>
                      )}
                      <span className={`px-2 py-0.5 text-xs rounded-full ${statusColors[lead.status] || 'bg-gray-100 text-gray-600'}`}>
                        {statusLabels[lead.status] || lead.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      {lead.eventType && <span>{lead.eventType}</span>}
                      {lead.guestCount && <span>• {lead.guestCount} guests</span>}
                      {lead.eventDate && <span>• {lead.eventDate}</span>}
                    </div>
                    {lead.message && (
                      <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{lead.message}</p>
                    )}
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="text-xs text-gray-400">{formatDate(lead.createdAt)}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================ */}
      {/* CONTACT DETAIL MODAL                         */}
      {/* ============================================ */}
      {selectedContact && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selectedContact.name}</h2>
                <p className="text-sm text-gray-500">{selectedContact.email}</p>
              </div>
              <div className="flex items-center gap-3">
                {!selectedContact.read && (
                  <span className="px-3 py-1 text-sm rounded-full bg-blue-100 text-blue-800">New</span>
                )}
                <button
                  onClick={() => setSelectedContact(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {/* Contact details grid */}
              <div className="grid grid-cols-2 gap-4">
                {selectedContact.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4 text-gray-400" /> {selectedContact.phone}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" /> {selectedContact.email}
                </div>
                {selectedContact.subject && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 col-span-2">
                    <MessageSquare className="w-4 h-4 text-gray-400" /> {selectedContact.subject}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock className="w-3 h-3" /> Submitted: {formatDate(selectedContact.createdAt)}
              </div>

              {/* Message */}
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Message</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedContact.message}</p>
                </div>
              </div>

              {/* Reply History */}
              <ReplyHistory />

              {/* Reply Box */}
              <LeadReplyBox
                leadId={selectedContact.id}
                leadType="contact"
                leadName={selectedContact.name}
                leadEmail={selectedContact.email}
                defaultSubject={`Re: ${selectedContact.subject || 'Your message to The Happy Salad'}`}
                onReplySent={handleContactReplySent}
              />
            </div>

            {/* Footer */}
            <div className="p-6 border-t flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => archiveContact(selectedContact.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
                >
                  <Archive className="w-4 h-4" /> Archive
                </button>
                <button
                  onClick={() => deleteContact(selectedContact.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 text-sm"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
              <a
                href={`mailto:${selectedContact.email}?subject=Re: ${selectedContact.subject || 'Your message to The Happy Salad'}`}
                className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
              >
                <ExternalLink className="w-4 h-4" /> Open in Mail App
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* CATERING DETAIL MODAL                        */}
      {/* ============================================ */}
      {selectedCatering && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selectedCatering.name}</h2>
                <p className="text-sm text-gray-500">{selectedCatering.email || 'No email given: contact by phone'}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 text-sm rounded-full ${statusColors[selectedCatering.status] || 'bg-gray-100 text-gray-600'}`}>
                  {statusLabels[selectedCatering.status] || selectedCatering.status}
                </span>
                <button
                  onClick={() => setSelectedCatering(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {selectedCatering.phone && (
                  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a href={`tel:${selectedCatering.phone.replace(/[^\d+]/g, '')}`} className="underline">{selectedCatering.phone}</a>
                    <a
                      href={`https://wa.me/${whatsappNumber(selectedCatering.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-xs font-semibold"
                    >
                      WhatsApp
                    </a>
                  </div>
                )}
                {selectedCatering.company && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Building className="w-4 h-4 text-gray-400" /> {selectedCatering.company}
                  </div>
                )}
                {selectedCatering.eventType && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-gray-400" /> {selectedCatering.eventType}
                  </div>
                )}
                {selectedCatering.guestCount && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <UserCheck className="w-4 h-4 text-gray-400" /> {selectedCatering.guestCount} guests
                  </div>
                )}
                {selectedCatering.eventDate && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-gray-400" /> Event: {selectedCatering.eventDate}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock className="w-3 h-3" /> Submitted: {formatDate(selectedCatering.createdAt)}
              </div>

              {selectedCatering.message && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Message</p>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedCatering.message}</p>
                  </div>
                </div>
              )}

              {/* Status Update */}
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => updateCateringStatus(selectedCatering.id, value)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        selectedCatering.status === value
                          ? statusColors[value]
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reply History */}
              <ReplyHistory />

              {/* Reply Box (only when the customer gave an email) */}
              {selectedCatering.email && (
                <LeadReplyBox
                  leadId={selectedCatering.id}
                  leadType="catering"
                  leadName={selectedCatering.name}
                  leadEmail={selectedCatering.email}
                  defaultSubject={`Re: Catering Inquiry | The Happy Salad`}
                  onReplySent={handleCateringReplySent}
                />
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => archiveCatering(selectedCatering.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
                >
                  <Archive className="w-4 h-4" /> Archive
                </button>
                <button
                  onClick={() => deleteCatering(selectedCatering.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 text-sm"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
              {selectedCatering.email && (
                <a
                  href={`mailto:${selectedCatering.email}?subject=Re: Catering Inquiry for The Happy Salad`}
                  className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
                >
                  <ExternalLink className="w-4 h-4" /> Open in Mail App
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
