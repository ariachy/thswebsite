'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Plus,
  Edit,
  Trash2,
  X,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Upload,
  Link as LinkIcon,
  GripVertical
} from 'lucide-react';

interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  icon: string | null;
  active: boolean;
  order: number;
  _count?: { items: number };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const [formData, setFormData] = useState({
    slug: '',
    name_en: '',
    name_pt: '',
    name_fr: '',
    name_it: '',
    icon: '',
    active: true,
    order: 0,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/menu/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        slug: category.slug,
        name_en: category.name_en,
        name_pt: category.name_pt || '',
        name_fr: category.name_fr || '',
        name_it: category.name_it || '',
        icon: category.icon || '',
        active: category.active,
        order: category.order,
      });
      setImageMode(category.icon && category.icon.startsWith('http') ? 'url' : 'upload');
    } else {
      setEditingCategory(null);
      setFormData({
        slug: '',
        name_en: '',
        name_pt: '',
        name_fr: '',
        name_it: '',
        icon: '',
        active: true,
        order: categories.length,
      });
      setImageMode('upload');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('page', 'menu');
      uploadFormData.append('section', 'categories');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, icon: data.path }));
      } else {
        const error = await res.json();
        alert(error.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async () => {
    setSaving(true);

    try {
      const payload = {
        slug: formData.slug,
        name_en: formData.name_en,
        name_pt: formData.name_pt,
        name_fr: formData.name_fr,
        name_it: formData.name_it,
        icon: formData.icon || null,
        active: formData.active,
        order: formData.order,
      };

      const url = editingCategory
        ? `/api/admin/menu/categories/${editingCategory.id}`
        : '/api/admin/menu/categories';

      const method = editingCategory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchCategories();
        closeModal();
      } else {
        const error = await res.json();
        alert(error.error || 'Error saving category');
      }
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Error saving category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const res = await fetch(`/api/admin/menu/categories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchCategories();
      } else {
        const error = await res.json();
        alert(error.error || 'Cannot delete category');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const toggleActive = async (category: Category) => {
    try {
      const res = await fetch(`/api/admin/menu/categories/${category.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...category, active: !category.active }),
      });
      if (res.ok) {
        fetchCategories();
      }
    } catch (error) {
      console.error('Error toggling active:', error);
    }
  };

  // --- Drag-and-drop reordering ---

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault(); // required to allow dropping
    if (index !== dragOverIndex) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = async (dropIndex: number) => {
    if (draggedIndex === null || draggedIndex === dropIndex) {
      handleDragEnd();
      return;
    }

    // Reorder the array locally for instant feedback
    const reordered = [...categories];
    const [moved] = reordered.splice(draggedIndex, 1);
    reordered.splice(dropIndex, 0, moved);

    // Assign sequential order values
    const withOrder = reordered.map((cat, i) => ({ ...cat, order: i }));

    setCategories(withOrder);
    handleDragEnd();

    // Persist only the categories whose order actually changed.
    // IMPORTANT: send the FULL object (the PUT route overwrites every field),
    // so we don't wipe icons, blank translations, or force-activate hidden rows.
    setSavingOrder(true);
    try {
      const changed = withOrder.filter((cat) => {
        const original = categories.find((c) => c.id === cat.id);
        return original && original.order !== cat.order;
      });

      await Promise.all(
        changed.map((cat) =>
          fetch(`/api/admin/menu/categories/${cat.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              slug: cat.slug,
              name_en: cat.name_en,
              name_pt: cat.name_pt,
              name_fr: cat.name_fr,
              name_it: cat.name_it,
              icon: cat.icon,
              active: cat.active,
              order: cat.order,
            }),
          })
        )
      );

      // Re-sync from the server to confirm persisted order
      fetchCategories();
    } catch (error) {
      console.error('Error saving order:', error);
      alert('Failed to save new order. Reloading current order.');
      fetchCategories();
    } finally {
      setSavingOrder(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-500">
            {categories.length} categories total
            {savingOrder ? (
              <span className="ml-2 inline-flex items-center gap-1 text-brand-primary">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving order…
              </span>
            ) : (
              <span className="ml-2 text-gray-400">· Drag rows to reorder</span>
            )}
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Category
        </button>
      </div>

      {/* Categories List */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Order</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Icon</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Slug</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Items</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {categories.map((category, index) => (
              <tr
                key={category.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={() => handleDrop(index)}
                onDragEnd={handleDragEnd}
                className={`${!category.active ? 'opacity-50' : ''} ${
                  draggedIndex === index ? 'opacity-30' : ''
                } ${
                  dragOverIndex === index && draggedIndex !== index
                    ? 'border-t-2 border-brand-accent'
                    : ''
                } transition-colors`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-500">{index + 1}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {category.icon ? (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden relative">
                      <Image
                        src={category.icon}
                        alt={category.name_en}
                        fill
                        className="object-contain p-1" unoptimized
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                      -
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div>
                    <div className="font-medium text-gray-900">{category.name_en}</div>
                    {category.name_pt && (
                      <div className="text-sm text-gray-500">{category.name_pt}</div>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <code className="text-sm text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                    {category.slug}
                  </code>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600">
                    {category._count?.items || 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(category)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      category.active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {category.active ? (
                      <>
                        <Eye className="w-3 h-3" /> Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3" /> Hidden
                      </>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openModal(category)}
                      className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No categories yet. Add your first category!
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {/* Name EN & Slug */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name (English) *
                  </label>
                  <input
                    type="text"
                    value={formData.name_en}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        name_en: e.target.value,
                        slug: formData.slug || generateSlug(e.target.value),
                      });
                    }}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
              </div>

              {/* Other Languages */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Portuguese
                  </label>
                  <input
                    type="text"
                    value={formData.name_pt}
                    onChange={(e) => setFormData({ ...formData, name_pt: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    French
                  </label>
                  <input
                    type="text"
                    value={formData.name_fr}
                    onChange={(e) => setFormData({ ...formData, name_fr: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Italian
                  </label>
                  <input
                    type="text"
                    value={formData.name_it}
                    onChange={(e) => setFormData({ ...formData, name_it: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
              </div>

              {/* Icon Upload */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Icon</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`px-2 py-1 text-xs rounded ${
                        imageMode === 'upload'
                          ? 'bg-brand-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <Upload className="w-3 h-3 inline mr-1" />
                      Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`px-2 py-1 text-xs rounded ${
                        imageMode === 'url'
                          ? 'bg-brand-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <LinkIcon className="w-3 h-3 inline mr-1" />
                      URL
                    </button>
                  </div>
                </div>

                {imageMode === 'upload' ? (
                  <div className="space-y-2">
                    <label
                      className={`flex items-center justify-center px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                        uploading
                          ? 'border-gray-300 bg-gray-50'
                          : 'border-gray-300 hover:border-brand-accent'
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                      {uploading ? (
                        <span className="flex items-center gap-2 text-gray-500">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Uploading...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 text-gray-500">
                          <Upload className="w-5 h-5" />
                          Click to upload icon
                        </span>
                      )}
                    </label>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="/images/categories/icon.svg"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                )}

                {/* Preview */}
                {formData.icon && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border">
                      <Image
                        src={formData.icon}
                        alt="Preview"
                        fill
                        className="object-contain p-1" unoptimized
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: '' })}
                      className="text-sm text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Active Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-brand-accent rounded"
                />
                <span className="text-sm">Active (visible on website)</span>
              </label>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving}
                className="px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light transition-colors disabled:opacity-50 inline-flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
