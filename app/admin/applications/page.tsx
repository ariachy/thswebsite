'use client';

// ============================================
// Admin: job applications from the "Join us" page (/en/join-us)
// Each application is deleted automatically, with its CV, 6 months after it
// arrived. A copy of each one also goes to the hiring inbox by email.
// ============================================

import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Download, Loader2, Mail, Phone, Trash2, Clock, AlertCircle, Inbox } from 'lucide-react';

interface Application {
  id: string;
  createdAt: string;
  deleteAfter: string;
  locale: string;
  name: string;
  email: string;
  phone: string;
  positions?: string[];
  availability: string;
  message: string;
  cv: { originalName: string; size: number; type: string } | null;
}

const dateFmt = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone: 'Europe/Lisbon',
  });

const sizeFmt = (bytes: number) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export default function JobApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [months, setMonths] = useState(6);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/job-applications', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load the applications');
      setApps(data.applications || []);
      setMonths(data.retentionMonths || 6);
    } catch (e: any) {
      setError(e.message || 'Could not load the applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (app: Application) => {
    if (!window.confirm(`Delete the application from ${app.name}${app.cv ? ' and their CV' : ''}? This cannot be undone.`)) return;
    setDeleting(app.id);
    try {
      const res = await fetch(`/api/admin/job-applications?id=${app.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).error || 'Delete failed');
      setApps((list) => list.filter((a) => a.id !== app.id));
    } catch (e: any) {
      setError(e.message || 'Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-brand-primary" />
          Job applications
        </h1>
        <p className="text-gray-500">
          From the Join us page. Each application and its CV are deleted automatically {months} months after they arrive.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <Inbox className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No applications yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app) => (
            <div key={app.id} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{app.name}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {dateFmt(app.createdAt, true)} · {app.locale.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {app.cv && (
                    <a
                      href={`/api/admin/job-applications/cv?id=${app.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-brand-primary text-white hover:bg-brand-primary/90"
                    >
                      <Download className="w-4 h-4" />
                      CV ({sizeFmt(app.cv.size)})
                    </a>
                  )}
                  <button
                    onClick={() => remove(app)}
                    disabled={deleting === app.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deleting === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    Delete
                  </button>
                </div>
              </div>

              {app.positions && app.positions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {app.positions.map((p) => (
                    <span key={p} className="rounded-full bg-brand-primary/10 px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                      {p}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <a href={`tel:${app.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 text-brand-primary hover:underline">
                  <Phone className="w-4 h-4" />
                  {app.phone}
                </a>
                {app.email ? (
                  <a href={`mailto:${app.email}`} className="inline-flex items-center gap-1.5 text-brand-primary hover:underline">
                    <Mail className="w-4 h-4" />
                    {app.email}
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-gray-400">
                    <Mail className="w-4 h-4" />
                    No email given
                  </span>
                )}
                {app.availability && <span className="text-gray-600">Availability: {app.availability}</span>}
              </div>

              {app.message && <p className="mt-3 text-sm text-gray-700 whitespace-pre-wrap">{app.message}</p>}
              {!app.cv && <p className="mt-3 text-xs text-gray-400">No CV sent.</p>}

              <p className="mt-3 text-xs text-gray-400 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Deleted automatically on {dateFmt(app.deleteAfter)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
