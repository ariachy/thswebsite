'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  Loader2,
  X,
  FileText,
  Upload,
  CloudOff,
  Tag,
  Image as ImageIcon,
  Search,
  Sparkles,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';

const RichTextEditor = dynamic(() => import('@/components/blog/RichTextEditor'), {
  ssr: false,
  loading: () => (
    <div className="border border-gray-300 rounded-lg p-4 min-h-[300px] flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
    </div>
  ),
});

interface BlogTag {
  id: string;
  slug: string;
  name_en: string;
}

interface BlogPost {
  id: string;
  slug: string;
  published: boolean;
  publishedAt: string | null;
  featuredImage: string | null;
  imageAlt?: string | null;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  excerpt_en: string;
  excerpt_pt: string;
  excerpt_fr: string;
  excerpt_it: string;
  content_en: string;
  content_pt: string;
  content_fr: string;
  content_it: string;
  metaTitle_en?: string;
  metaTitle_pt?: string;
  metaTitle_fr?: string;
  metaTitle_it?: string;
  metaDescription_en?: string;
  metaDescription_pt?: string;
  metaDescription_fr?: string;
  metaDescription_it?: string;
  tags: BlogTag[];
  createdAt: string;
  updatedAt: string;
}

const emptyPost = {
  slug: '',
  published: false,
  featuredImage: '',
  imageAlt: '',
  title_en: '',
  title_pt: '',
  title_fr: '',
  title_it: '',
  excerpt_en: '',
  excerpt_pt: '',
  excerpt_fr: '',
  excerpt_it: '',
  content_en: '',
  content_pt: '',
  content_fr: '',
  content_it: '',
  metaTitle_en: '',
  metaTitle_pt: '',
  metaTitle_fr: '',
  metaTitle_it: '',
  metaDescription_en: '',
  metaDescription_pt: '',
  metaDescription_fr: '',
  metaDescription_it: '',
  tagIds: [] as string[],
};

export default function BlogPostsPage() {
  const [items, setItems] = useState<BlogPost[]>([]);
  const [tags, setTags] = useState<BlogTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<typeof emptyPost>(emptyPost);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'en' | 'pt' | 'fr' | 'it'>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchItems();
    fetchTags();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/admin/blog/posts');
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

  const fetchTags = async () => {
    try {
      const res = await fetch('/api/admin/blog/tags');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setTags(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openAdd = () => {
    setForm({ ...emptyPost });
    setEditing(null);
    setActiveTab('en');
    setShowModal(true);
  };

  const openEdit = (item: BlogPost) => {
    setForm({
      slug: item.slug,
      published: item.published,
      featuredImage: item.featuredImage || '',
      imageAlt: item.imageAlt || '',
      title_en: item.title_en || '',
      title_pt: item.title_pt || '',
      title_fr: item.title_fr || '',
      title_it: item.title_it || '',
      excerpt_en: item.excerpt_en || '',
      excerpt_pt: item.excerpt_pt || '',
      excerpt_fr: item.excerpt_fr || '',
      excerpt_it: item.excerpt_it || '',
      content_en: item.content_en || '',
      content_pt: item.content_pt || '',
      content_fr: item.content_fr || '',
      content_it: item.content_it || '',
      metaTitle_en: item.metaTitle_en || '',
      metaTitle_pt: item.metaTitle_pt || '',
      metaTitle_fr: item.metaTitle_fr || '',
      metaTitle_it: item.metaTitle_it || '',
      metaDescription_en: item.metaDescription_en || '',
      metaDescription_pt: item.metaDescription_pt || '',
      metaDescription_fr: item.metaDescription_fr || '',
      metaDescription_it: item.metaDescription_it || '',
      tagIds: item.tags?.map((t) => t.id) || [],
    });
    setEditing(item);
    setActiveTab('en');
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be less than 10MB');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'blog');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        updateForm('featuredImage', data.url || data.path);
      } else {
        const error = await res.json();
        alert(error.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = async () => {
    if (!form.title_en?.trim()) {
      alert('English title is required');
      return;
    }
    setSaving(true);
    try {
      const slug =
        form.slug ||
        form.title_en
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const payload = {
        slug,
        published: form.published,
        featuredImage: form.featuredImage || null,
        imageAlt: form.imageAlt || '',
        title_en: form.title_en,
        title_pt: form.title_pt,
        title_fr: form.title_fr,
        title_it: form.title_it,
        excerpt_en: form.excerpt_en,
        excerpt_pt: form.excerpt_pt,
        excerpt_fr: form.excerpt_fr,
        excerpt_it: form.excerpt_it,
        content_en: form.content_en,
        content_pt: form.content_pt,
        content_fr: form.content_fr,
        content_it: form.content_it,
        metaTitle_en: form.metaTitle_en,
        metaTitle_pt: form.metaTitle_pt,
        metaTitle_fr: form.metaTitle_fr,
        metaTitle_it: form.metaTitle_it,
        metaDescription_en: form.metaDescription_en,
        metaDescription_pt: form.metaDescription_pt,
        metaDescription_fr: form.metaDescription_fr,
        metaDescription_it: form.metaDescription_it,
        tagIds: form.tagIds,
      };

      const url = editing ? `/api/admin/blog/posts/${editing.id}` : '/api/admin/blog/posts';
      const res = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        fetchItems();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save');
      }
    } catch (e) {
      alert('Error saving post');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/blog/posts/${deleteConfirm.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setDeleteConfirm(null);
        fetchItems();
      } else {
        alert(data.error || 'Failed to delete');
        setDeleteConfirm(null);
      }
    } catch (e) {
      alert('Error deleting post');
      setDeleteConfirm(null);
    } finally {
      setDeleting(false);
    }
  };

  const togglePublished = async (item: BlogPost) => {
    const newPublished = !item.published;
    await fetch(`/api/admin/blog/posts/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: newPublished }),
    });
    fetchItems();
  };

  const viewPost = (item: BlogPost) => {
    const url = item.published ? `/en/blog/${item.slug}` : `/en/blog/${item.slug}?preview=true`;
    window.open(url, '_blank');
  };

  const updateForm = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleTag = (tagId: string) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'published' && item.published) ||
      (statusFilter === 'draft' && !item.published);
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#013036]" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Posts</h1>
          <p className="text-gray-500 mt-1">Create and manage your blog content</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#F9AF17] text-[#013036] rounded-lg hover:bg-[#FFE162] font-medium transition-colors"
        >
          <Plus className="w-5 h-5" /> New Post
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#013036] focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'draft' | 'published')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#013036] focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="draft">Drafts</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      {/* Posts List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">
            {searchQuery || statusFilter !== 'all' ? 'No posts match your filters' : 'No posts yet'}
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <button onClick={openAdd} className="mt-4 text-[#013036] hover:underline font-medium">
              Create your first post
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {filteredItems.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-gray-50">
              <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                {item.featuredImage ? (
                  <img src={item.featuredImage} alt={item.imageAlt || item.title_en} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-gray-300" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{item.title_en || 'Untitled'}</h3>
                <p className="text-sm text-gray-500 truncate">/blog/{item.slug}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      item.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                  {item.tags?.length > 0 && (
                    <span className="text-xs text-gray-400">{item.tags.map((t) => t.name_en).join(', ')}</span>
                  )}
                </div>
              </div>

              <div className="text-sm text-gray-500 hidden sm:block">
                {item.publishedAt
                  ? new Date(item.publishedAt).toLocaleDateString()
                  : new Date(item.createdAt).toLocaleDateString()}
              </div>

              <div className="flex gap-1">
                <button
                  onClick={() => togglePublished(item)}
                  className={`p-2 rounded-lg transition-colors ${
                    item.published
                      ? 'text-green-600 hover:text-orange-600 hover:bg-orange-50'
                      : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
                  }`}
                  title={item.published ? 'Unpublish' : 'Publish'}
                >
                  {item.published ? <CloudOff className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => viewPost(item)}
                  className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                  title={item.published ? 'View post' : 'Preview draft'}
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openEdit(item)}
                  className="p-2 text-gray-400 hover:text-amber-600 rounded-lg hover:bg-amber-50"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(item)}
                  className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="text-sm text-gray-600">Total Posts</div>
          <div className="text-2xl font-bold text-[#013036]">{items.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="text-sm text-gray-600">Published</div>
          <div className="text-2xl font-bold text-green-600">{items.filter((i) => i.published).length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="text-sm text-gray-600">Drafts</div>
          <div className="text-2xl font-bold text-gray-600">{items.filter((i) => !i.published).length}</div>
        </div>
      </div>

      {/* Tip Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">Tip: Use Claude to write blog posts!</h4>
            <p className="text-sm text-blue-700 mt-1">
              Ask Claude: &quot;Write a blog post about [topic] for The Happy Salad. Format it with HTML tags including
              headings, paragraphs, lists, and emphasis. Make it 500 words.&quot;
            </p>
          </div>
        </div>
      </div>

      {/* ==================== Delete Confirmation Modal ==================== */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md m-4">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Delete Post</h3>
              </div>
              <p className="text-gray-600 mb-2">
                Are you sure you want to delete <strong>&quot;{deleteConfirm.title_en || 'Untitled'}&quot;</strong>?
              </p>
              <p className="text-sm text-gray-500">
                This action cannot be undone. The post will be permanently removed.
              </p>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
              >
                Cancel
              </button>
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
                Delete Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== Add/Edit Modal ==================== */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-6 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl m-4 mb-10">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-bold">{editing ? 'Edit Post' : 'New Post'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => updateForm('slug', e.target.value)}
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#013036]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.published ? 'published' : 'draft'}
                    onChange={(e) => updateForm('published', e.target.value === 'published')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#013036]"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              {/* Featured Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Featured Image</label>

                {form.featuredImage && (
                  <div className="relative mb-3 inline-block">
                    <img src={form.featuredImage} alt="Preview" className="h-40 w-auto object-cover rounded-lg border" />
                    <button
                      type="button"
                      onClick={() => updateForm('featuredImage', '')}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex gap-3 items-start">
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className={`inline-flex items-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#013036] hover:bg-gray-50 transition-colors ${
                        uploading ? 'opacity-50 cursor-wait' : ''
                      }`}
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span className="text-sm">Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 text-gray-500" />
                          <span className="text-sm text-gray-600">Upload Image</span>
                        </>
                      )}
                    </label>
                    <p className="text-xs text-gray-500 mt-1">Auto-converts to WebP, max 1200px</p>
                  </div>

                  <span className="text-sm text-gray-400 py-2">or</span>

                  <div className="flex-1">
                    <input
                      type="text"
                      value={form.featuredImage}
                      onChange={(e) => updateForm('featuredImage', e.target.value)}
                      placeholder="Paste image URL..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#013036]"
                    />
                  </div>
                </div>

                {/* Image Alt Text */}
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image Alt Text <span className="text-gray-400 font-normal">(SEO — defaults to title if empty)</span>
                  </label>
                  <input
                    type="text"
                    value={form.imageAlt}
                    onChange={(e) => updateForm('imageAlt', e.target.value)}
                    placeholder="Describe the image for search engines and accessibility"
                    maxLength={125}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#013036]"
                  />
                  <p className="text-xs text-gray-400 mt-1">{form.imageAlt.length}/125 characters</p>
                </div>
              </div>

              {tags.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm transition-colors ${
                          form.tagIds.includes(tag.id)
                            ? 'bg-[#013036] text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        {tag.name_en}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Language tabs for content */}
              <div>
                <div className="flex border-b mb-4">
                  {(['en', 'pt', 'fr', 'it'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveTab(lang)}
                      className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === lang
                          ? 'border-[#013036] text-[#013036]'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {lang === 'en' && '🇬🇧 English'}
                      {lang === 'pt' && '🇵🇹 Portuguese'}
                      {lang === 'fr' && '🇫🇷 French'}
                      {lang === 'it' && '🇮🇹 Italian'}
                    </button>
                  ))}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={form[`title_${activeTab}` as keyof typeof form] as string}
                    onChange={(e) => updateForm(`title_${activeTab}`, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#013036]"
                    placeholder={`Title in ${activeTab.toUpperCase()}`}
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
                  <textarea
                    value={form[`excerpt_${activeTab}` as keyof typeof form] as string}
                    onChange={(e) => updateForm(`excerpt_${activeTab}`, e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#013036]"
                    placeholder={`Short description in ${activeTab.toUpperCase()}`}
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                  <RichTextEditor
                    key={activeTab}
                    content={form[`content_${activeTab}` as keyof typeof form] as string}
                    onChange={(html) => updateForm(`content_${activeTab}`, html)}
                    placeholder={`Write your blog post in ${activeTab.toUpperCase()}...`}
                  />
                </div>

                {/* SEO fields per language */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    SEO Settings ({activeTab.toUpperCase()})
                  </h4>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Meta Title <span className="text-gray-400">(max 60 chars — defaults to title)</span>
                    </label>
                    <input
                      type="text"
                      value={form[`metaTitle_${activeTab}` as keyof typeof form] as string}
                      onChange={(e) => updateForm(`metaTitle_${activeTab}`, e.target.value)}
                      maxLength={60}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#013036]"
                      placeholder={`SEO title in ${activeTab.toUpperCase()}`}
                    />
                    <p className="text-xs text-gray-400 mt-0.5">
                      {(form[`metaTitle_${activeTab}` as keyof typeof form] as string).length}/60
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Meta Description <span className="text-gray-400">(max 155 chars — defaults to excerpt)</span>
                    </label>
                    <textarea
                      value={form[`metaDescription_${activeTab}` as keyof typeof form] as string}
                      onChange={(e) => updateForm(`metaDescription_${activeTab}`, e.target.value)}
                      maxLength={155}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#013036]"
                      placeholder={`SEO description in ${activeTab.toUpperCase()}`}
                    />
                    <p className="text-xs text-gray-400 mt-0.5">
                      {(form[`metaDescription_${activeTab}` as keyof typeof form] as string).length}/155
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#013036] text-white rounded-lg hover:bg-[#024550] font-medium disabled:opacity-50 transition-colors"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
