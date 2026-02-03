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
  AlertTriangle
} from 'lucide-react';

interface Allergen {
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

export default function AllergensPage() {
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAllergen, setEditingAllergen] = useState<Allergen | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageMode, setImageMode] = useState<'upload' | 'url' | 'emoji'>('emoji');
  const [uploading, setUploading] = useState(false);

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

  // Common allergen emojis
  const commonEmojis = [
    { emoji: '🥛', label: 'Dairy' },
    { emoji: '🌾', label: 'Gluten' },
    { emoji: '🥜', label: 'Nuts/Peanuts' },
    { emoji: '🥚', label: 'Eggs' },
    { emoji: '🫘', label: 'Soy' },
    { emoji: '🦐', label: 'Shellfish' },
    { emoji: '🐟', label: 'Fish' },
    { emoji: '🌰', label: 'Tree Nuts' },
  ];

  useEffect(() => {
    fetchAllergens();
  }, []);

  const fetchAllergens = async () => {
    try {
      const res = await fetch('/api/admin/allergens');
      if (res.ok) {
        const data = await res.json();
        setAllergens(data);
      }
    } catch (error) {
      console.error('Error fetching allergens:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (allergen?: Allergen) => {
    if (allergen) {
      setEditingAllergen(allergen);
      setFormData({
        slug: allergen.slug,
        name_en: allergen.name_en,
        name_pt: allergen.name_pt || '',
        name_fr: allergen.name_fr || '',
        name_it: allergen.name_it || '',
        icon: allergen.icon || '',
        active: allergen.active,
        order: allergen.order,
      });
      // Determine icon mode
      if (allergen.icon?.startsWith('/') || allergen.icon?.startsWith('http')) {
        setImageMode(allergen.icon.startsWith('http') ? 'url' : 'upload');
      } else {
        setImageMode('emoji');
      }
    } else {
      setEditingAllergen(null);
      setFormData({
        slug: '',
        name_en: '',
        name_pt: '',
        name_fr: '',
        name_it: '',
        icon: '',
        active: true,
        order: allergens.length,
      });
      setImageMode('emoji');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAllergen(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('folder', 'allergens');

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

      const url = editingAllergen
        ? `/api/admin/allergens/${editingAllergen.id}`
        : '/api/admin/allergens';

      const method = editingAllergen ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchAllergens();
        closeModal();
      } else {
        const error = await res.json();
        alert(error.error || 'Error saving allergen');
      }
    } catch (error) {
      console.error('Error saving allergen:', error);
      alert('Error saving allergen');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this allergen?')) return;

    try {
      const res = await fetch(`/api/admin/allergens/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAllergens();
      } else {
        const error = await res.json();
        alert(error.error || 'Cannot delete allergen');
      }
    } catch (error) {
      console.error('Error deleting allergen:', error);
    }
  };

  const toggleActive = async (allergen: Allergen) => {
    try {
      const res = await fetch(`/api/admin/allergens/${allergen.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...allergen, active: !allergen.active }),
      });
      if (res.ok) {
        fetchAllergens();
      }
    } catch (error) {
      console.error('Error toggling active:', error);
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
          <h1 className="text-2xl font-bold text-gray-900">Allergens</h1>
          <p className="text-gray-500">{allergens.length} allergens total</p>
        </div>
        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Allergen
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-orange-800">
          <strong>EU Regulation:</strong> There are 14 major allergens that must be declared in the EU.
          Make sure to include all relevant allergens for your menu items.
        </div>
      </div>

      {/* Allergens Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {allergens.map((allergen) => (
          <div
            key={allergen.id}
            className={`bg-white rounded-xl shadow-sm border p-4 ${!allergen.active ? 'opacity-50' : ''}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {/* Icon */}
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center text-xl">
                  {allergen.icon?.startsWith('/') || allergen.icon?.startsWith('http') ? (
                    <div className="relative w-6 h-6">
                      <Image
                        src={allergen.icon}
                        alt={allergen.name_en}
                        fill
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    allergen.icon || '⚠️'
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{allergen.name_en}</h3>
                  <code className="text-xs text-gray-500">{allergen.slug}</code>
                </div>
              </div>
              <button
                onClick={() => toggleActive(allergen)}
                className={`p-1.5 rounded-lg ${
                  allergen.active
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {allergen.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>

            {/* Portuguese translation */}
            {allergen.name_pt && (
              <p className="text-sm text-gray-500 mb-1">
                🇵🇹 {allergen.name_pt}
              </p>
            )}

            {/* Items count */}
            <p className="text-sm text-gray-400">
              {allergen._count?.items || 0} items
            </p>

            {/* Actions */}
            <div className="flex gap-2 pt-3 mt-3 border-t">
              <button
                onClick={() => openModal(allergen)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(allergen.id)}
                className="inline-flex items-center justify-center px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {allergens.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No allergens yet. Add your first allergen!
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingAllergen ? 'Edit Allergen' : 'Add New Allergen'}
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

              {/* Icon */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Icon</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setImageMode('emoji')}
                      className={`px-2 py-1 text-xs rounded ${
                        imageMode === 'emoji'
                          ? 'bg-brand-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      😀 Emoji
                    </button>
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

                {imageMode === 'emoji' && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      placeholder="Enter emoji or text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                    />
                    <div className="flex flex-wrap gap-2">
                      {commonEmojis.map(({ emoji, label }) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon: emoji })}
                          className={`w-10 h-10 rounded-lg border-2 text-xl flex items-center justify-center transition-all ${
                            formData.icon === emoji
                              ? 'border-brand-accent bg-brand-accent/10'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          title={label}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {imageMode === 'upload' && (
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
                        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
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
                )}

                {imageMode === 'url' && (
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="/images/allergens/icon.svg or https://..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                )}

                {/* Preview */}
                {formData.icon && (imageMode === 'upload' || imageMode === 'url') && (formData.icon.startsWith('/') || formData.icon.startsWith('http')) && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border">
                      <Image
                        src={formData.icon}
                        alt="Preview"
                        fill
                        className="object-contain p-1"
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

              {/* Preview Badge */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preview
                </label>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm">
                  {formData.icon?.startsWith('/') || formData.icon?.startsWith('http') ? (
                    <span className="relative w-4 h-4 inline-block">
                      <Image
                        src={formData.icon}
                        alt=""
                        fill
                        className="object-contain"
                      />
                    </span>
                  ) : (
                    formData.icon && <span>{formData.icon}</span>
                  )}
                  {formData.name_en || 'Allergen Name'}
                </span>
              </div>

              {/* Active Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-brand-accent rounded"
                />
                <span className="text-sm">Active (available to assign to items)</span>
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
