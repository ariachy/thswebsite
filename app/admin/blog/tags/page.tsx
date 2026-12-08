'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, Loader2, X, Tag, Eye, EyeOff, AlertTriangle } from 'lucide-react';

interface BlogTag {
  id: string;
  slug: string;
  active: boolean;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  _count?: { posts: number };
}

const emptyTag = { slug: '', active: true, name_en: '', name_pt: '', name_fr: '', name_it: '' };

export default function BlogTagsPage() {
  const [items, setItems] = useState<BlogTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<BlogTag | null>(null);
  const [form, setForm] = useState<any>(emptyTag);
  const [saving, setSaving] = useState(false);

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<BlogTag | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/admin/blog/tags');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setItems(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setForm({ ...emptyTag });
    setEditing(null);
    setShowModal(true);
  };

  const openEdit = (item: BlogTag) => {
    setForm({ ...item });
    setEditing(item);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name_en?.trim()) {
      alert('English name is required');
      return;
    }
    setSaving(true);
    try {
      if (!form.slug && form.name_en) {
        form.slug = form.name_en
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      }
      const url = editing ? `/api/admin/blog/tags/${editing.id}` : '/api/admin/blog/tags';
      const res = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowModal(false);
        fetchItems();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save');
      }
    } catch (e) {
      alert('Error saving tag');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/blog/tags/${deleteConfirm.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setDeleteConfirm(null);
        fetchItems();
      } else {
        alert(data.error || 'Failed to delete');
        setDeleteConfirm(null);
      }
    } catch (e) {
      alert('Error deleting tag');
      setDeleteConfirm(null);
    } finally {
      setDeleting(false);
    }
  };

  const toggleActive = async (item: BlogTag) => {
    await fetch(`/api/admin/blog/tags/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !item.active }),
    });
    fetchItems();
  };

  const updateForm = (f: string, v: any) => setForm((p: any) => ({ ...p, [f]: v }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-accent" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Tags</h1>
          <p className="text-gray-500 mt-1">Organize your blog posts with tags</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary rounded-lg hover:bg-brand-accent-light font-medium"
        >
          <Plus className="w-5 h-5" /> Add Tag
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <Tag className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No tags yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-4 p-4 ${!item.active ? 'opacity-60' : ''}`}
            >
              <Tag className="w-5 h-5 text-brand-accent flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{item.name_en || 'Unnamed'}</h3>
                <p className="text-xs text-gray-400">
                  /blog/{item.slug} · {item._count?.posts ?? 0} posts
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => toggleActive(item)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                  title={item.active ? 'Deactivate' : 'Activate'}
                >
                  {item.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => openEdit(item)}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(item)}
                  className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== Delete Confirmation Modal ==================== */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md m-4">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Delete Tag</h3>
              </div>

              {(deleteConfirm._count?.posts ?? 0) > 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-amber-800 font-medium">
                    This tag cannot be deleted — it is linked to{' '}
                    <strong>{deleteConfirm._count?.posts} post{(deleteConfirm._count?.posts ?? 0) > 1 ? 's' : ''}</strong>.
                  </p>
                  <p className="text-xs text-amber-700 mt-1">
                    Remove the tag from all posts first, then try again.
                  </p>
                </div>
              ) : (
                <p className="text-gray-600 mb-4">
                  Are you sure you want to delete <strong>"{deleteConfirm.name_en}"</strong>?
                  This action cannot be undone.
                </p>
              )}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
              >
                {(deleteConfirm._count?.posts ?? 0) > 0 ? 'Close' : 'Cancel'}
              </button>
              {(deleteConfirm._count?.posts ?? 0) === 0 && (
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50"
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== Add/Edit Modal ==================== */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-10 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg m-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-bold">{editing ? 'Edit Tag' : 'Add Tag'}</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => updateForm('slug', e.target.value)}
                  placeholder="auto-generated"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-500">🇬🇧 English *</label>
                    <input
                      type="text"
                      value={form.name_en}
                      onChange={(e) => updateForm('name_en', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">🇵🇹 Portuguese</label>
                    <input
                      type="text"
                      value={form.name_pt}
                      onChange={(e) => updateForm('name_pt', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">🇫🇷 French</label>
                    <input
                      type="text"
                      value={form.name_fr}
                      onChange={(e) => updateForm('name_fr', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">🇮🇹 Italian</label>
                    <input
                      type="text"
                      value={form.name_it}
                      onChange={(e) => updateForm('name_it', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                    />
                  </div>
                </div>
              </div>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => updateForm('active', e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary rounded-lg hover:bg-brand-accent-light font-medium disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}{' '}
                {editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
