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
  Link as LinkIcon
} from 'lucide-react';

interface DietaryTag {
  id: string;
  slug: string;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  icon: string | null;
  color: string | null;
  active: boolean;
  order: number;
  _count?: { items: number };
}

export default function DietaryTagsPage() {
  const [tags, setTags] = useState<DietaryTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<DietaryTag | null>(null);
  const [saving, setSaving] = useState(false);
  const [iconMode, setIconMode] = useState<'emoji' | 'upload' | 'url'>('emoji');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    slug: '',
    name_en: '',
    name_pt: '',
    name_fr: '',
    name_it: '',
    icon: '',
    color: '#22C55E',
    active: true,
    order: 0,
  });

  // Preset colors
  const presetColors = [
    '#22C55E', // Green
    '#84CC16', // Lime
    '#EAB308', // Yellow
    '#F97316', // Orange
    '#EF4444', // Red
    '#EC4899', // Pink
    '#8B5CF6', // Purple
    '#3B82F6', // Blue
    '#06B6D4', // Cyan
    '#14B8A6', // Teal
  ];

  // Common dietary tag emojis
  const commonEmojis = [
    { emoji: '🌱', label: 'Vegan' },
    { emoji: '🥬', label: 'Vegetarian' },
    { emoji: '🌾', label: 'Gluten-Free' },
    { emoji: '💪', label: 'High Protein' },
    { emoji: '🌶️', label: 'Spicy' },
    { emoji: '⭐', label: 'Popular' },
    { emoji: '🔥', label: 'Hot' },
    { emoji: '❤️', label: 'Healthy' },
  ];

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      console.log('Fetching dietary tags...');
      const res = await fetch('/api/admin/dietary-tags');
      console.log('Response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('Fetched tags:', data.length);
        setTags(data);
      } else {
        const error = await res.json();
        console.error('API error:', error);
      }
    } catch (error) {
      console.error('Error fetching dietary tags:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (tag?: DietaryTag) => {
    if (tag) {
      setEditingTag(tag);
      setFormData({
        slug: tag.slug,
        name_en: tag.name_en,
        name_pt: tag.name_pt || '',
        name_fr: tag.name_fr || '',
        name_it: tag.name_it || '',
        icon: tag.icon || '',
        color: tag.color || '#22C55E',
        active: tag.active,
        order: tag.order,
      });
      // Determine icon mode based on current value
      if (tag.icon?.startsWith('/') || tag.icon?.startsWith('http')) {
        setIconMode(tag.icon.startsWith('http') ? 'url' : 'upload');
      } else {
        setIconMode('emoji');
      }
    } else {
      setEditingTag(null);
      setFormData({
        slug: '',
        name_en: '',
        name_pt: '',
        name_fr: '',
        name_it: '',
        icon: '',
        color: '#22C55E',
        active: true,
        order: tags.length,
      });
      setIconMode('emoji');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTag(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('folder', 'dietary-tags');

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
        color: formData.color || null,
        active: formData.active,
        order: formData.order,
      };

      console.log('Saving dietary tag:', payload);

      const url = editingTag
        ? `/api/admin/dietary-tags/${editingTag.id}`
        : '/api/admin/dietary-tags';

      const method = editingTag ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchTags();
        closeModal();
      } else {
        const error = await res.json();
        console.error('Save error:', error);
        alert(error.error || 'Error saving dietary tag');
      }
    } catch (error) {
      console.error('Error saving dietary tag:', error);
      alert('Error saving dietary tag');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this dietary tag?')) return;

    try {
      const res = await fetch(`/api/admin/dietary-tags/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchTags();
      } else {
        const error = await res.json();
        alert(error.error || 'Cannot delete dietary tag');
      }
    } catch (error) {
      console.error('Error deleting dietary tag:', error);
    }
  };

  const toggleActive = async (tag: DietaryTag) => {
    try {
      const res = await fetch(`/api/admin/dietary-tags/${tag.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...tag, active: !tag.active }),
      });
      if (res.ok) {
        fetchTags();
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

  // Helper to check if icon is an image path
  const isImageIcon = (icon: string | null) => {
    return icon && (icon.startsWith('/') || icon.startsWith('http'));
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
          <h1 className="text-2xl font-bold text-gray-900">Dietary Tags</h1>
          <p className="text-gray-500">{tags.length} tags total</p>
        </div>
        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Tag
        </button>
      </div>

      {/* Tags Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tags.map((tag) => (
          <div
            key={tag.id}
            className={`bg-white rounded-xl shadow-sm border p-4 ${!tag.active ? 'opacity-50' : ''}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {/* Icon/Color Badge */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg overflow-hidden"
                  style={{ backgroundColor: tag.color || '#22C55E' }}
                >
                  {isImageIcon(tag.icon) ? (
                    <div className="relative w-6 h-6">
                      <Image
                        src={tag.icon!}
                        alt={tag.name_en}
                        fill
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    tag.icon || tag.name_en.charAt(0)
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{tag.name_en}</h3>
                  <code className="text-xs text-gray-500">{tag.slug}</code>
                </div>
              </div>
              <button
                onClick={() => toggleActive(tag)}
                className={`p-1.5 rounded-lg ${
                  tag.active
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {tag.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>

            {/* Translations */}
            {tag.name_pt && (
              <p className="text-sm text-gray-500 mb-1">
                🇵🇹 {tag.name_pt}
              </p>
            )}

            {/* Items count */}
            <p className="text-sm text-gray-400">
              {tag._count?.items || 0} items
            </p>

            {/* Actions */}
            <div className="flex gap-2 pt-3 mt-3 border-t">
              <button
                onClick={() => openModal(tag)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(tag.id)}
                className="inline-flex items-center justify-center px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {tags.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No dietary tags yet. Add your first tag!
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingTag ? 'Edit Dietary Tag' : 'Add New Dietary Tag'}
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
                      onClick={() => setIconMode('emoji')}
                      className={`px-2 py-1 text-xs rounded ${
                        iconMode === 'emoji'
                          ? 'bg-brand-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      😀 Emoji
                    </button>
                    <button
                      type="button"
                      onClick={() => setIconMode('upload')}
                      className={`px-2 py-1 text-xs rounded ${
                        iconMode === 'upload'
                          ? 'bg-brand-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <Upload className="w-3 h-3 inline mr-1" />
                      Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => setIconMode('url')}
                      className={`px-2 py-1 text-xs rounded ${
                        iconMode === 'url'
                          ? 'bg-brand-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <LinkIcon className="w-3 h-3 inline mr-1" />
                      URL
                    </button>
                  </div>
                </div>

                {iconMode === 'emoji' && (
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

                {iconMode === 'upload' && (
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
                    {formData.icon && isImageIcon(formData.icon) && (
                      <p className="text-sm text-gray-500 truncate">Current: {formData.icon}</p>
                    )}
                  </div>
                )}

                {iconMode === 'url' && (
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="/images/dietary-tags/icon.svg or https://..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                )}

                {/* Image Preview */}
                {formData.icon && isImageIcon(formData.icon) && (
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

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Badge Color
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {presetColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`w-8 h-8 rounded-lg border-2 transition-all ${
                        formData.color === color
                          ? 'border-gray-900 scale-110'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>

              {/* Preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preview
                </label>
                <div className="flex gap-2">
                  <span
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium text-white"
                    style={{ backgroundColor: formData.color }}
                  >
                    {isImageIcon(formData.icon) ? (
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
                    {formData.name_en || 'Tag Name'}
                  </span>
                </div>
              </div>

              {/* Active Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-brand-accent rounded"
                />
                <span className="text-sm">Active (visible as filter option)</span>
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
