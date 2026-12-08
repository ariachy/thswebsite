'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Save,
  Loader2,
  Star,
  Eye,
  EyeOff,
  Sparkles,
  Upload,
  Link as LinkIcon
} from 'lucide-react';

interface DietaryTag {
  id: string;
  slug: string;
  name_en: string;
  color: string | null;
  icon: string | null;
  active: boolean;
}

interface Allergen {
  id: string;
  slug: string;
  name_en: string;
  icon: string | null;
  active: boolean;
}

interface MenuItem {
  id: string;
  slug: string;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  price: number;
  discountedPrice: number | null;
  upgradePrice: number | null;
  image: string | null;
  categoryId: string;
  available: boolean;
  featured: boolean;
  isNew: boolean;
  showNutrition: boolean;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  showCarbon: boolean;
  carbonKg: number | null;
  showNutritionInFeatured: boolean;
  showCarbonInFeatured: boolean;
  order: number;
  category?: { name_en: string };
  dietaryTags: DietaryTag[];
  allergens: Allergen[];
}

interface Category {
  id: string;
  name_en: string;
  slug: string;
}

export default function MenuItemsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>([]);
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);

  const [formData, setFormData] = useState({
    slug: '',
    name_en: '',
    name_pt: '',
    name_fr: '',
    name_it: '',
    description_en: '',
    description_pt: '',
    description_fr: '',
    description_it: '',
    price: 0,
    discountedPrice: '',
    upgradePrice: '',
    image: '',
    categoryId: '',
    available: true,
    featured: false,
    isNew: false,
    showNutrition: false,
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    showCarbon: false,
    carbonKg: '',
    showNutritionInFeatured: false,
    showCarbonInFeatured: false,
    order: 0,
    dietaryTagIds: [] as string[],
    allergenIds: [] as string[],
  });

  useEffect(() => {
    fetchItems();
    fetchCategories();
    fetchDietaryTags();
    fetchAllergens();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/admin/menu/items');
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/menu/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchDietaryTags = async () => {
    try {
      const res = await fetch('/api/admin/dietary-tags');
      if (res.ok) {
        const data = await res.json();
        setDietaryTags(data.filter((t: DietaryTag) => t.active));
      }
    } catch (error) {
      console.error('Error fetching dietary tags:', error);
    }
  };

  const fetchAllergens = async () => {
    try {
      const res = await fetch('/api/admin/allergens');
      if (res.ok) {
        const data = await res.json();
        setAllergens(data.filter((a: Allergen) => a.active));
      }
    } catch (error) {
      console.error('Error fetching allergens:', error);
    }
  };

  const openModal = (item?: MenuItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        slug: item.slug,
        name_en: item.name_en,
        name_pt: item.name_pt || '',
        name_fr: item.name_fr || '',
        name_it: item.name_it || '',
        description_en: item.description_en || '',
        description_pt: item.description_pt || '',
        description_fr: item.description_fr || '',
        description_it: item.description_it || '',
        price: item.price,
        discountedPrice: item.discountedPrice?.toString() || '',
        upgradePrice: item.upgradePrice?.toString() || '',
        image: item.image || '',
        categoryId: item.categoryId,
        available: item.available,
        featured: item.featured,
        isNew: item.isNew || false,
        showNutrition: item.showNutrition || false,
        calories: item.calories?.toString() || '',
        protein: item.protein?.toString() || '',
        carbs: item.carbs?.toString() || '',
        fat: item.fat?.toString() || '',
        showCarbon: item.showCarbon || false,
        carbonKg: item.carbonKg?.toString() || '',
        showNutritionInFeatured: item.showNutritionInFeatured || false,
        showCarbonInFeatured: item.showCarbonInFeatured || false,
        order: item.order || 0,
        dietaryTagIds: item.dietaryTags?.map(t => t.id) || [],
        allergenIds: item.allergens?.map(a => a.id) || [],
      });
      setImageMode(item.image && item.image.startsWith('http') ? 'url' : 'upload');
    } else {
      setEditingItem(null);
      setFormData({
        slug: '',
        name_en: '',
        name_pt: '',
        name_fr: '',
        name_it: '',
        description_en: '',
        description_pt: '',
        description_fr: '',
        description_it: '',
        price: 0,
        discountedPrice: '',
        upgradePrice: '',
        image: '',
        categoryId: categories[0]?.id || '',
        available: true,
        featured: false,
        isNew: false,
        showNutrition: false,
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        showCarbon: false,
        carbonKg: '',
        showNutritionInFeatured: false,
        showCarbonInFeatured: false,
        order: items.length,
        dietaryTagIds: [],
        allergenIds: [],
      });
      setImageMode('upload');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const selectedCat = categories.find(c => c.id === formData.categoryId);
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('page', 'menu');
      uploadFormData.append('section', 'items');
      if (selectedCat?.slug) {
        uploadFormData.append('category', selectedCat.slug);
      }

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, image: data.path }));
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
        description_en: formData.description_en,
        description_pt: formData.description_pt,
        description_fr: formData.description_fr,
        description_it: formData.description_it,
        price: parseFloat(formData.price.toString()) || 0,
        discountedPrice: formData.discountedPrice ? parseFloat(formData.discountedPrice) : null,
        upgradePrice: formData.upgradePrice ? parseFloat(formData.upgradePrice) : null,
        image: formData.image || null,
        categoryId: formData.categoryId,
        available: formData.available,
        featured: formData.featured,
        isNew: formData.isNew,
        showNutrition: formData.showNutrition,
        calories: formData.calories ? parseInt(formData.calories) : null,
        protein: formData.protein ? parseFloat(formData.protein) : null,
        carbs: formData.carbs ? parseFloat(formData.carbs) : null,
        fat: formData.fat ? parseFloat(formData.fat) : null,
        showCarbon: formData.showCarbon,
        carbonKg: formData.carbonKg ? parseFloat(formData.carbonKg) : null,
        showNutritionInFeatured: formData.showNutritionInFeatured,
        showCarbonInFeatured: formData.showCarbonInFeatured,
        order: formData.order,
        dietaryTagIds: formData.dietaryTagIds,
        allergenIds: formData.allergenIds,
      };

      const url = editingItem
        ? `/api/admin/menu/items/${editingItem.id}`
        : '/api/admin/menu/items';

      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchItems();
        closeModal();
      } else {
        const error = await res.json();
        alert(error.error || error.message || 'Error saving item');
      }
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Error saving item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const res = await fetch(`/api/admin/menu/items/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchItems();
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const toggleAvailable = async (item: MenuItem) => {
    try {
      const res = await fetch(`/api/admin/menu/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...item,
          available: !item.available,
          dietaryTagIds: item.dietaryTags?.map(t => t.id) || [],
          allergenIds: item.allergens?.map(a => a.id) || [],
        }),
      });
      if (res.ok) {
        fetchItems();
      }
    } catch (error) {
      console.error('Error toggling availability:', error);
    }
  };

  const toggleFeatured = async (item: MenuItem) => {
    try {
      const res = await fetch(`/api/admin/menu/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...item,
          featured: !item.featured,
          dietaryTagIds: item.dietaryTags?.map(t => t.id) || [],
          allergenIds: item.allergens?.map(a => a.id) || [],
        }),
      });
      if (res.ok) {
        fetchItems();
      }
    } catch (error) {
      console.error('Error toggling featured:', error);
    }
  };

  const toggleDietaryTag = (tagId: string) => {
    setFormData(prev => ({
      ...prev,
      dietaryTagIds: prev.dietaryTagIds.includes(tagId)
        ? prev.dietaryTagIds.filter(id => id !== tagId)
        : [...prev.dietaryTagIds, tagId],
    }));
  };

  const toggleAllergen = (allergenId: string) => {
    setFormData(prev => ({
      ...prev,
      allergenIds: prev.allergenIds.includes(allergenId)
        ? prev.allergenIds.filter(id => id !== allergenId)
        : [...prev.allergenIds, allergenId],
    }));
  };

  const filteredItems = items.filter(item => {
    const matchesSearch =
      item.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name_pt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || item.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
          <h1 className="text-2xl font-bold text-gray-900">Menu Items</h1>
          <p className="text-gray-500">{items.length} items total</p>
        </div>
        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-primary font-semibold rounded-lg hover:bg-brand-accent-light transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name_en}</option>
          ))}
        </select>
      </div>

      {/* Items Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className={`bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col ${
              !item.available ? 'opacity-60' : ''
            }`}
          >
            {/* Image - Fixed Height */}
            <div className="relative h-40 bg-gray-100 flex-shrink-0">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name_en}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No image
                </div>
              )}
              {/* Badges */}
              <div className="absolute top-2 left-2 flex gap-1">
                {item.isNew && (
                  <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-medium rounded">
                    NEW
                  </span>
                )}
                {item.featured && (
                  <span className="px-2 py-0.5 bg-brand-accent text-brand-primary text-xs font-medium rounded">
                    Featured
                  </span>
                )}
              </div>
              {/* Quick actions */}
              <div className="absolute top-2 right-2 flex gap-1">
                <button
                  onClick={() => toggleAvailable(item)}
                  className={`p-1.5 rounded-lg ${
                    item.available
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                  title={item.available ? 'Mark unavailable' : 'Mark available'}
                >
                  {item.available ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => toggleFeatured(item)}
                  className={`p-1.5 rounded-lg ${
                    item.featured
                      ? 'bg-yellow-100 text-yellow-600'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                  title={item.featured ? 'Remove from featured' : 'Add to featured'}
                >
                  <Star className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content - Flex grow to fill space */}
            <div className="p-4 flex flex-col flex-grow">
              {/* Title & Category - Fixed section */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{item.name_en}</h3>
                  <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full mt-1">
                    {item.category?.name_en || 'No category'}
                  </span>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-bold text-brand-primary">€{item.price.toFixed(2)}</div>
                  {item.discountedPrice && (
                    <div className="text-xs text-green-600">€{item.discountedPrice.toFixed(2)}</div>
                  )}
                  {item.upgradePrice && (
                    <div className="text-xs text-gray-500">+€{item.upgradePrice.toFixed(2)}</div>
                  )}
                </div>
              </div>

              {/* Dietary Tags - Fixed height section */}
              <div className="h-8 mb-2">
                {item.dietaryTags && item.dietaryTags.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {item.dietaryTags.map(tag => (
                      <span
                        key={tag.id}
                        className="px-2 py-0.5 text-xs rounded-full text-white"
                        style={{ backgroundColor: tag.color || '#22C55E' }}
                      >
                        {tag.name_en}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-gray-300 italic">No dietary tags</div>
                )}
              </div>

              {/* Allergens - Fixed height section */}
              <div className="h-16 mb-3 flex-grow">
                {item.allergens && item.allergens.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {item.allergens.map(allergen => (
                      <span
                        key={allergen.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full"
                      >
                        {allergen.icon && (
                          allergen.icon.startsWith('/') || allergen.icon.startsWith('http') ? (
                            <Image
                              src={allergen.icon}
                              alt=""
                              width={14}
                              height={14}
                              className="object-contain"
                            />
                          ) : (
                            <span>{allergen.icon}</span>
                          )
                        )}
                        {allergen.name_en}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-gray-300 italic">No allergens</div>
                )}
              </div>

              {/* Actions - Always at bottom */}
              <div className="flex gap-2 pt-3 border-t mt-auto">
                <button
                  onClick={() => openModal(item)}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center justify-center px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No items found. {searchQuery && 'Try a different search term.'}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <h2 className="text-xl font-bold text-gray-900">
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        slug:
                          !editingItem && (!formData.slug || formData.slug === generateSlug(formData.name_en))
                            ? generateSlug(e.target.value)
                            : formData.slug,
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

              {/* Other Languages Names */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name (Portuguese)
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
                    Name (French)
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
                    Name (Italian)
                  </label>
                  <input
                    type="text"
                    value={formData.name_it}
                    onChange={(e) => setFormData({ ...formData, name_it: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
              </div>

              {/* Description English */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (English)
                </label>
                <textarea
                  value={formData.description_en}
                  onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              {/* Description Portuguese */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Portuguese)
                </label>
                <textarea
                  value={formData.description_pt}
                  onChange={(e) => setFormData({ ...formData, description_pt: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              {/* Description French */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (French)
                </label>
                <textarea
                  value={formData.description_fr}
                  onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              {/* Description Italian */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Italian)
                </label>
                <textarea
                  value={formData.description_it}
                  onChange={(e) => setFormData({ ...formData, description_it: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                />
              </div>

              {/* Category & Price */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  >
                    <option value="">Select...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name_en}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Discounted Price (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.discountedPrice}
                    onChange={(e) => setFormData({ ...formData, discountedPrice: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upgrade Price (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.upgradePrice}
                    onChange={(e) => setFormData({ ...formData, upgradePrice: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Image</label>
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
                          Click to upload image
                        </span>
                      )}
                    </label>
                    {formData.image && (
                      <p className="text-sm text-gray-500 truncate">Current: {formData.image}</p>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="/images/menu/item.jpg or https://..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  />
                )}

                {formData.image && imageBroken && (
                  <p className="mt-2 text-sm text-red-600">This image could not be displayed. Check the file or address before saving.</p>
                )}

                {/* Preview */}
                {formData.image && (
                  <div className="mt-2 relative inline-block">
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 border">
                      <Image
                        src={formData.image}
                        alt="Preview"
                        fill
                        className="object-cover"
                        onLoad={() => setImageBroken(false)}
                        onError={() => setImageBroken(true)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image: '' })}
                      className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Dietary Tags */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Dietary Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {dietaryTags.map(tag => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleDietaryTag(tag.id)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        formData.dietaryTagIds.includes(tag.id)
                          ? 'bg-brand-accent text-brand-primary'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {tag.name_en}
                    </button>
                  ))}
                  {dietaryTags.length === 0 && (
                    <p className="text-sm text-gray-500">No dietary tags available.</p>
                  )}
                </div>
              </div>

              {/* Allergens */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Allergens</h3>
                <div className="flex flex-wrap gap-2">
                  {allergens.map(allergen => (
                    <button
                      key={allergen.id}
                      type="button"
                      onClick={() => toggleAllergen(allergen.id)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        formData.allergenIds.includes(allergen.id)
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {allergen.name_en}
                    </button>
                  ))}
                  {allergens.length === 0 && (
                    <p className="text-sm text-gray-500">No allergens available.</p>
                  )}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                    className="w-4 h-4 text-brand-accent rounded"
                  />
                  <span className="text-sm">Available</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 text-brand-accent rounded"
                  />
                  <span className="text-sm">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isNew}
                    onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                    className="w-4 h-4 text-brand-accent rounded"
                  />
                  <span className="text-sm">New Item</span>
                </label>
              </div>

              {/* Nutrition */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={formData.showNutrition}
                    onChange={(e) => setFormData({ ...formData, showNutrition: e.target.checked })}
                    className="w-4 h-4 text-brand-accent rounded"
                  />
                  <span className="font-medium text-gray-900">Show Nutrition Facts</span>
                </label>
                {formData.showNutrition && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pl-6">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Calories</label>
                      <input
                        type="number"
                        value={formData.calories}
                        onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Protein (g)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.protein}
                        onChange={(e) => setFormData({ ...formData, protein: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Carbs (g)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.carbs}
                        onChange={(e) => setFormData({ ...formData, carbs: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Fat (g)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.fat}
                        onChange={(e) => setFormData({ ...formData, fat: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 flex-shrink-0">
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
