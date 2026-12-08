// ============================================
// FILE: app/admin/settings/page.tsx
// Complete Settings page with 3 tabs:
//   General | SEO | Tracking
//
// UPDATES:
// - Fixed: Separate Google Maps Link and Embed fields
// - Removed: Business Hours section (now in dedicated Hours page)
// ============================================

'use client';

import { useState, useEffect } from 'react';
import {
  Save,
  Loader2,
  Building2,
  Share2,
  ShoppingBag,
  Menu,
  Globe,
  Search,
  MapPin,
  Code,
  Leaf,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Info,
  CheckCircle,
  ExternalLink,
  Eye,
  Languages,
  Bike,
  Star,
} from 'lucide-react';

// ============================================
// Types
// ============================================

type Tab = 'general' | 'seo' | 'tracking';

interface Settings {
  // Business Info
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  business_hours: string;

  // Social Media
  social_instagram: string;
  social_facebook: string;
  social_tiktok: string;

  // Ordering
  ordering_enabled: boolean;
  ordering_url: string;
  ordering_button_en: string;
  ordering_button_pt: string;
  ordering_button_fr: string;
  ordering_button_it: string;

  // Menu Display
  show_prices: boolean;
  price_format: string;
  show_new_badges: boolean;
  show_discounted_prices: boolean;

  // Nutrition & Environmental
  show_nutrition_facts: boolean;
  show_carbon_footprint: boolean;

  // Languages
  language_en: boolean;
  language_pt: boolean;
  language_fr: boolean;
  language_it: boolean;
  default_language: string;

  // OG / Social Preview Default
  default_og_image: string;

  // Google Maps - TWO separate fields
  google_maps_link: string;  // For "Get Directions" button
  google_maps_embed: string; // For iframe embed

  // Delivery Partners
  ubereats_enabled: boolean;
  ubereats_url: string;
  ubereats_rating: string;
  ubereats_reviews: string;
  
  glovo_enabled: boolean;
  glovo_url: string;
  glovo_rating: string;
  glovo_reviews: string;
}

interface PageSeo {
  id: string;
  pageSlug: string;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  ogImage: string;
  _defaults?: {
    title_en?: string;
    title_pt?: string;
    title_fr?: string;
    title_it?: string;
    description_en?: string;
    description_pt?: string;
    description_fr?: string;
    description_it?: string;
  };
}

interface TrackingScript {
  name: string;
  enabled: boolean;
  code: string;
  label: string;
  description: string;
  isCustom?: boolean;
}

// ============================================
// Defaults
// ============================================

const defaultSettings: Settings = {
  business_name: 'The Happy Salad',
  business_email: 'info@thehappysalad.com',
  business_phone: '',
  business_address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
  business_hours: 'Monday - Sunday\n12:00 - 22:00',
  social_instagram: '',
  social_facebook: '',
  social_tiktok: '',
  ordering_enabled: false,
  ordering_url: '',
  ordering_button_en: 'Order Now',
  ordering_button_pt: 'Pedir Agora',
  ordering_button_fr: 'Commander',
  ordering_button_it: 'Ordina Ora',
  show_prices: true,
  price_format: '€0.00',
  show_new_badges: true,
  show_discounted_prices: true,
  show_nutrition_facts: false,
  show_carbon_footprint: false,
  language_en: true,
  language_pt: true,
  language_fr: false,
  language_it: false,
  default_language: 'en',
  default_og_image: '',
  google_maps_link: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
  google_maps_embed: '',
  // Delivery Partners
  ubereats_enabled: true,
  ubereats_url: '',
  ubereats_rating: '',
  ubereats_reviews: '',
  glovo_enabled: false,
  glovo_url: '',
  glovo_rating: '',
  glovo_reviews: '',
};

const pageLabels: Record<string, { label: string; icon: string; description: string }> = {
  home: { label: 'Homepage', icon: '🏠', description: 'Main landing page' },
  menu: { label: 'Menu', icon: '🍽', description: 'Menu & food items' },
  concept: { label: 'Concept', icon: '💡', description: 'About & story' },
  catering: { label: 'Catering', icon: '🍽️', description: 'Catering services' },
  blog: { label: 'Blog', icon: '📝', description: 'Blog & articles' },
  contact: { label: 'Contact', icon: '📞', description: 'Contact & FAQ' },
};

// ============================================
// Component
// ============================================

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('general');
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [seoSettings, setSeoSettings] = useState<PageSeo[]>([]);
  const [globalOgImage, setGlobalOgImage] = useState('');
  const [trackingScripts, setTrackingScripts] = useState<TrackingScript[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [expandedPages, setExpandedPages] = useState<string[]>(['home']);
  const [showExtraLangs, setShowExtraLangs] = useState<Record<string, boolean>>({});
  const [seoInitialized, setSeoInitialized] = useState(false);

  // ============================================
  // Data Fetching
  // ============================================

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch settings
      const settingsRes = await fetch('/api/admin/settings');
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        // Map old field names to new ones if needed
        const mappedData = {
          ...data,
          // Handle google_maps_url -> google_maps_link migration
          google_maps_link: data.google_maps_link || data.googleMapsUrl || data.google_maps_url || '',
          google_maps_embed: data.google_maps_embed || data.googleMapsEmbed || '',
        };
        setSettings(prev => ({ ...prev, ...mappedData }));
      }

      // Fetch SEO
      const seoRes = await fetch('/api/admin/seo');
      if (seoRes.ok) {
        const data = await seoRes.json();
        if (data.pages) {
          setSeoSettings(data.pages);
          setGlobalOgImage(data.globalOgImage || '');
        } else if (Array.isArray(data)) {
          setSeoSettings(data);
        }
      }

      // Fetch tracking
      const trackingRes = await fetch('/api/admin/tracking');
      if (trackingRes.ok) {
        const data = await trackingRes.json();
        setTrackingScripts(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Auto-initialize SEO defaults
  // ============================================

    useEffect(() => {
    if (!loading && !seoInitialized) {
      if (seoSettings.length === 0) {
        // No SEO records exist — create defaults
        initializeSeoDefaults();
      } else {
        const needsInit = seoSettings.some(s => !s.title_en && !s.id);
        if (needsInit) {
          initializeSeoDefaults();
        }
      }
      setSeoInitialized(true);
    }
  }, [loading, seoSettings]);

  const initializeSeoDefaults = async () => {
    try {
      const res = await fetch('/api/admin/seo', { method: 'POST' });
      if (res.ok) {
        const seoRes = await fetch('/api/admin/seo');
        if (seoRes.ok) {
          const data = await seoRes.json();
          if (data.pages) {
            setSeoSettings(data.pages);
          }
        }
      }
    } catch (error) {
      console.error('Error initializing SEO:', error);
    }
  };

  // ============================================
  // Save Handlers
  // ============================================

  const handleSaveGeneral = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSeo = async (pageSeo: PageSeo) => {
    setSaving(true);
    try {
      const { _defaults, ...dataToSave } = pageSeo;
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        fetchData();
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Failed to save SEO settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTracking = async (script: TrackingScript) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/tracking', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(script),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        fetchData();
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Failed to save tracking settings');
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // Update Helpers
  // ============================================

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const updateSeoSetting = (pageSlug: string, field: keyof PageSeo, value: string) => {
    setSeoSettings(prev =>
      prev.map(seo =>
        seo.pageSlug === pageSlug ? { ...seo, [field]: value } : seo
      )
    );
  };

  const updateTrackingScript = (name: string, field: keyof TrackingScript, value: string | boolean) => {
    setTrackingScripts(prev =>
      prev.map(script =>
        script.name === name ? { ...script, [field]: value } : script
      )
    );
  };

  const togglePageExpanded = (pageSlug: string) => {
    setExpandedPages(prev =>
      prev.includes(pageSlug)
        ? prev.filter(p => p !== pageSlug)
        : [...prev, pageSlug]
    );
  };

  const toggleExtraLangs = (pageSlug: string) => {
    setShowExtraLangs(prev => ({
      ...prev,
      [pageSlug]: !prev[pageSlug],
    }));
  };

  const getEffectiveValue = (seo: PageSeo, field: string): string => {
    const savedValue = (seo as any)[field];
    if (savedValue) return savedValue;
    const defaultValue = seo._defaults?.[field as keyof typeof seo._defaults];
    return defaultValue || '';
  };

  // ============================================
  // Loading State
  // ============================================

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-brand-accent" />
      </div>
    );
  }

  // ============================================
  // Render
  // ============================================

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your website configuration</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-8 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { id: 'general' as Tab, label: 'General', icon: Building2 },
          { id: 'seo' as Tab, label: 'SEO', icon: Search },
          { id: 'tracking' as Tab, label: 'Tracking', icon: Code },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-brand-primary shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Saved Toast */}
      {saved && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5" />
          Settings saved successfully
        </div>
      )}

      {/* ============================================ */}
      {/* GENERAL TAB                                  */}
      {/* ============================================ */}
      {activeTab === 'general' && (
        <div className="space-y-6">
          {/* Business Info */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Building2 className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Business Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={settings.business_name}
                  onChange={e => updateSetting('business_name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={settings.business_email}
                  onChange={e => updateSetting('business_email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={settings.business_phone}
                  onChange={e => updateSetting('business_phone', e.target.value)}
                  placeholder="+351 XXX XXX XXX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={settings.business_address}
                  onChange={e => updateSetting('business_address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Display Hours
                  <span className="text-xs text-gray-400 font-normal ml-2">(shown on website footer/contact)</span>
                </label>
                <textarea
                  value={settings.business_hours}
                  onChange={e => updateSetting('business_hours', e.target.value)}
                  rows={2}
                  placeholder="Monday - Sunday&#10;12:00 - 22:00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Simple text for display. For detailed dine-in/delivery schedules, use the Hours page.
                </p>
              </div>
            </div>
          </section>

          {/* Social Media */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Share2 className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Social Media</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={settings.social_instagram}
                  onChange={e => updateSetting('social_instagram', e.target.value)}
                  placeholder="https://instagram.com/thehappysalad"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
                <input
                  type="url"
                  value={settings.social_facebook}
                  onChange={e => updateSetting('social_facebook', e.target.value)}
                  placeholder="https://facebook.com/thehappysalad"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">TikTok URL</label>
                <input
                  type="url"
                  value={settings.social_tiktok}
                  onChange={e => updateSetting('social_tiktok', e.target.value)}
                  placeholder="https://tiktok.com/@thehappysalad"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
              </div>
            </div>
          </section>

          {/* Delivery Partners */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Bike className="w-5 h-5 text-brand-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Delivery Partners</h2>
                <p className="text-sm text-gray-500">Configure delivery platform links and ratings</p>
              </div>
            </div>
            
            {/* Uber Eats */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                    <span className="text-green-500 font-bold text-lg">Ue</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Uber Eats</h3>
                    <p className="text-xs text-gray-500">Food delivery platform</p>
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs text-gray-500">{settings.ubereats_enabled ? 'Active' : 'Inactive'}</span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={settings.ubereats_enabled}
                      onChange={e => updateSetting('ubereats_enabled', e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${
                        settings.ubereats_enabled ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateSetting('ubereats_enabled', !settings.ubereats_enabled)}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          settings.ubereats_enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
                        }`}
                      />
                    </div>
                  </div>
                </label>
              </div>

              {settings.ubereats_enabled && (
                <div className="pl-4 border-l-2 border-green-200 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Uber Eats URL</label>
                    <input
                      type="url"
                      value={settings.ubereats_url}
                      onChange={e => updateSetting('ubereats_url', e.target.value)}
                      placeholder="https://www.ubereats.com/store/the-happy-salad/..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Star className="w-4 h-4 inline mr-1 text-yellow-500" />
                        Rating
                      </label>
                      <input
                        type="text"
                        value={settings.ubereats_rating}
                        onChange={e => updateSetting('ubereats_rating', e.target.value)}
                        placeholder="4.8"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Review Count</label>
                      <input
                        type="text"
                        value={settings.ubereats_reviews}
                        onChange={e => updateSetting('ubereats_reviews', e.target.value)}
                        placeholder="500+ reviews"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Glovo */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center">
                    <span className="text-black font-bold text-lg">G</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Glovo</h3>
                    <p className="text-xs text-gray-500">Food delivery platform</p>
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs text-gray-500">{settings.glovo_enabled ? 'Active' : 'Inactive'}</span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={settings.glovo_enabled}
                      onChange={e => updateSetting('glovo_enabled', e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${
                        settings.glovo_enabled ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateSetting('glovo_enabled', !settings.glovo_enabled)}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          settings.glovo_enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
                        }`}
                      />
                    </div>
                  </div>
                </label>
              </div>

              {settings.glovo_enabled && (
                <div className="pl-4 border-l-2 border-yellow-200 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Glovo URL</label>
                    <input
                      type="url"
                      value={settings.glovo_url}
                      onChange={e => updateSetting('glovo_url', e.target.value)}
                      placeholder="https://glovoapp.com/pt/en/lisbon/the-happy-salad/..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Star className="w-4 h-4 inline mr-1 text-yellow-500" />
                        Rating
                      </label>
                      <input
                        type="text"
                        value={settings.glovo_rating}
                        onChange={e => updateSetting('glovo_rating', e.target.value)}
                        placeholder="4.7"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Review Count</label>
                      <input
                        type="text"
                        value={settings.glovo_reviews}
                        onChange={e => updateSetting('glovo_reviews', e.target.value)}
                        placeholder="200+ reviews"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Ordering */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <ShoppingBag className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Online Ordering</h2>
            </div>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.ordering_enabled}
                  onChange={e => updateSetting('ordering_enabled', e.target.checked)}
                  className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                />
                <span className="text-sm font-medium text-gray-700">Enable "Order Now" buttons</span>
              </label>
              {settings.ordering_enabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Order URL</label>
                    <input
                      type="url"
                      value={settings.ordering_url}
                      onChange={e => updateSetting('ordering_url', e.target.value)}
                      placeholder="https://order.thehappysalad.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Button Text (EN)</label>
                      <input
                        type="text"
                        value={settings.ordering_button_en}
                        onChange={e => updateSetting('ordering_button_en', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Button Text (PT)</label>
                      <input
                        type="text"
                        value={settings.ordering_button_pt}
                        onChange={e => updateSetting('ordering_button_pt', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Menu Display */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Menu className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Menu Display</h2>
            </div>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.show_prices}
                  onChange={e => updateSetting('show_prices', e.target.checked)}
                  className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                />
                <span className="text-sm font-medium text-gray-700">Show prices on menu</span>
              </label>
              {settings.show_prices && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price Format</label>
                  <select
                    value={settings.price_format}
                    onChange={e => updateSetting('price_format', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                  >
                    <option value="€0.00">€9.50 (symbol before)</option>
                    <option value="0.00€">9.50€ (symbol after)</option>
                    <option value="0,00€">9,50€ (comma, symbol after)</option>
                  </select>
                </div>
              )}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.show_new_badges}
                  onChange={e => updateSetting('show_new_badges', e.target.checked)}
                  className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                />
                <span className="text-sm font-medium text-gray-700">Show "New" badges on new items</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.show_discounted_prices}
                  onChange={e => updateSetting('show_discounted_prices', e.target.checked)}
                  className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                />
                <span className="text-sm font-medium text-gray-700">Show discounted prices (strikethrough original)</span>
              </label>
            </div>
          </section>

          {/* Nutrition & Environmental */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Leaf className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Nutrition & Environmental</h2>
            </div>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.show_nutrition_facts}
                  onChange={e => updateSetting('show_nutrition_facts', e.target.checked)}
                  className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">Show Nutrition Facts</span>
                  <p className="text-xs text-gray-500">Display calories, protein, carbs, and fat on menu items</p>
                </div>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.show_carbon_footprint}
                  onChange={e => updateSetting('show_carbon_footprint', e.target.checked)}
                  className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">Show Carbon Footprint</span>
                  <p className="text-xs text-gray-500">Display CO₂ emissions per item (where available)</p>
                </div>
              </label>
            </div>
          </section>

          {/* Languages */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Globe className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Languages</h2>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { key: 'language_en' as const, label: 'English', flag: '🇬🇧' },
                  { key: 'language_pt' as const, label: 'Portuguese', flag: '🇵🇹' },
                  { key: 'language_fr' as const, label: 'French', flag: '🇫🇷' },
                  { key: 'language_it' as const, label: 'Italian', flag: '🇮🇹' },
                ].map(lang => (
                  <label
                    key={lang.key}
                    className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={settings[lang.key]}
                      onChange={e => updateSetting(lang.key, e.target.checked)}
                      className="w-5 h-5 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
                    />
                    <span className="text-lg">{lang.flag}</span>
                    <span className="text-sm font-medium text-gray-700">{lang.label}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Default Language</label>
                <select
                  value={settings.default_language}
                  onChange={e => updateSetting('default_language', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent max-w-xs"
                >
                  <option value="en">English</option>
                  <option value="pt">Portuguese</option>
                  {settings.language_fr && <option value="fr">French</option>}
                  {settings.language_it && <option value="it">Italian</option>}
                </select>
              </div>
            </div>
          </section>

          {/* Social Preview Default Image */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <ImageIcon className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Social Preview Image</h2>
            </div>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <p className="font-medium mb-1">How social previews work</p>
                    <p>
                      When someone shares your website on WhatsApp, Facebook, or LinkedIn, this image appears in the preview.
                      Set one default image here and the system handles everything automatically.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Default Preview Image</label>
                <div className="flex gap-4 items-start">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={settings.default_og_image}
                      onChange={e => updateSetting('default_og_image', e.target.value)}
                      placeholder="/images/brand/og-default.jpg"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Recommended: 1200×630 pixels. Use your logo on a branded background.
                    </p>
                  </div>
                  {settings.default_og_image && (
                    <div className="w-48 h-[100px] rounded-lg overflow-hidden border bg-gray-100 flex-shrink-0">
                      <img
                        src={settings.default_og_image}
                        alt="OG Preview"
                        className="w-full h-full object-cover"
                        onError={e => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Google Maps */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <MapPin className="w-5 h-5 text-brand-primary" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Google Maps</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link URL <span className="text-gray-400 font-normal">(for "Get Directions" button)</span>
                </label>
                <input
                  type="url"
                  value={settings.google_maps_link}
                  onChange={e => updateSetting('google_maps_link', e.target.value)}
                  placeholder="https://goo.gl/maps/xxxxx or https://maps.google.com/?q=..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Short link that opens in Google Maps app/website. Get it from Google Maps → Share → Copy link
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Embed URL <span className="text-gray-400 font-normal">(for map on website)</span>
                </label>
                <input
                  type="url"
                  value={settings.google_maps_embed}
                  onChange={e => updateSetting('google_maps_embed', e.target.value)}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Google Maps → Share → Embed a map → Copy the <code className="bg-gray-100 px-1 rounded">src</code> URL from the iframe
                </p>
              </div>
              {settings.google_maps_embed && (
                <div className="border rounded-lg overflow-hidden h-48">
                  <iframe
                    src={settings.google_maps_embed}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Map Preview"
                    className="grayscale"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Save Button */}
          <div className="flex justify-end pt-4 pb-8">
            <button
              onClick={handleSaveGeneral}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-lg transition-colors ${
                saved
                  ? 'bg-green-500 text-white'
                  : 'bg-brand-accent text-brand-primary hover:bg-brand-accent-light'
              } disabled:opacity-50`}
            >
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : saved ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Settings'}
            </button>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* SEO TAB                                      */}
      {/* ============================================ */}
      {activeTab === 'seo' && (
        <div className="space-y-6">
          {/* Info Banner */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex gap-3">
              <Search className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-800">
                <p className="font-medium">Smart SEO with auto-fill</p>
                <p className="mt-1">
                  Each page has pre-filled defaults optimized for Lisbon search. Edit any field to customize.
                  <strong> Focus on English and Portuguese</strong> for the best local search results.
                </p>
              </div>
            </div>
          </div>

          {/* Page SEO Cards */}
          {seoSettings.map(seo => {
            const pageInfo = pageLabels[seo.pageSlug] || { label: seo.pageSlug, icon: '📄', description: '' };
            const isExpanded = expandedPages.includes(seo.pageSlug);
            const showExtra = showExtraLangs[seo.pageSlug] || false;

            return (
              <section key={seo.pageSlug} className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <button
                  onClick={() => togglePageExpanded(seo.pageSlug)}
                  className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{pageInfo.icon}</span>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">{pageInfo.label}</h3>
                      <p className="text-xs text-gray-500">{pageInfo.description}</p>
                    </div>
                    {(seo.title_en || getEffectiveValue(seo, 'title_en')) && (
                      <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                        Active
                      </span>
                    )}
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-5 space-y-6">
                    {/* Search Preview */}
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Google Search Preview
                      </p>
                      <div className="border rounded-lg p-4 bg-gray-50 max-w-xl">
                        <p className="text-sm text-green-700 truncate">
                          thehappysalad.com/{seo.pageSlug === 'home' ? '' : seo.pageSlug}
                        </p>
                        <p className="text-lg text-blue-700 font-medium truncate mt-0.5">
                          {seo.title_en || getEffectiveValue(seo, 'title_en') || 'Page Title'}
                        </p>
                        <p className="text-sm text-gray-600 line-clamp-2 mt-0.5">
                          {seo.description_en || getEffectiveValue(seo, 'description_en') || 'Page description...'}
                        </p>
                      </div>
                    </div>

                    {/* English Fields */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                        <span className="text-base">🇬🇧</span> English
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">SEO Title</label>
                          <input
                            type="text"
                            value={seo.title_en}
                            onChange={e => updateSeoSetting(seo.pageSlug, 'title_en', e.target.value)}
                            placeholder={seo._defaults?.title_en || 'Page title...'}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                          />
                          <div className="flex justify-between mt-1">
                            <p className="text-xs text-gray-400">{seo.title_en ? '' : 'Using smart default'}</p>
                            <p className={`text-xs ${(seo.title_en || '').length > 60 ? 'text-red-500' : 'text-gray-400'}`}>
                              {(seo.title_en || '').length}/60
                            </p>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Meta Description</label>
                          <textarea
                            value={seo.description_en}
                            onChange={e => updateSeoSetting(seo.pageSlug, 'description_en', e.target.value)}
                            placeholder={seo._defaults?.description_en || 'Page description...'}
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Portuguese Fields */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                        <span className="text-base">🇵🇹</span> Portuguese
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">SEO Title</label>
                          <input
                            type="text"
                            value={seo.title_pt}
                            onChange={e => updateSeoSetting(seo.pageSlug, 'title_pt', e.target.value)}
                            placeholder={seo._defaults?.title_pt || 'Título da página...'}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Meta Description</label>
                          <textarea
                            value={seo.description_pt}
                            onChange={e => updateSeoSetting(seo.pageSlug, 'description_pt', e.target.value)}
                            placeholder={seo._defaults?.description_pt || 'Descrição da página...'}
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                          />
                        </div>
                      </div>
                    </div>

                    {/* French & Italian - Collapsible */}
                    {(settings.language_fr || settings.language_it) && (
                      <div>
                        <button
                          onClick={() => toggleExtraLangs(seo.pageSlug)}
                          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                        >
                          <Languages className="w-4 h-4" />
                          {showExtra ? 'Hide' : 'Show'} additional languages
                          {showExtra ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        </button>

                        {showExtra && (
                          <div className="mt-4 space-y-6 pl-4 border-l-2 border-gray-100">
                            {settings.language_fr && (
                              <div>
                                <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                                  <span className="text-base">🇫🇷</span> French
                                </h4>
                                <div className="space-y-3">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">SEO Title</label>
                                    <input
                                      type="text"
                                      value={seo.title_fr}
                                      onChange={e => updateSeoSetting(seo.pageSlug, 'title_fr', e.target.value)}
                                      placeholder="Titre de la page..."
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Meta Description</label>
                                    <textarea
                                      value={seo.description_fr}
                                      onChange={e => updateSeoSetting(seo.pageSlug, 'description_fr', e.target.value)}
                                      placeholder="Description de la page..."
                                      rows={2}
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                            {settings.language_it && (
                              <div>
                                <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                                  <span className="text-base">🇮🇹</span> Italian
                                </h4>
                                <div className="space-y-3">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">SEO Title</label>
                                    <input
                                      type="text"
                                      value={seo.title_it}
                                      onChange={e => updateSeoSetting(seo.pageSlug, 'title_it', e.target.value)}
                                      placeholder="Titolo della pagina..."
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Meta Description</label>
                                    <textarea
                                      value={seo.description_it}
                                      onChange={e => updateSeoSetting(seo.pageSlug, 'description_it', e.target.value)}
                                      placeholder="Descrizione della pagina..."
                                      rows={2}
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* OG Image Override */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-2">
                        <ImageIcon className="w-4 h-4 text-gray-400" />
                        <label className="text-sm font-medium text-gray-600">
                          Social Preview Image Override
                        </label>
                        <span className="text-xs text-gray-400">(optional)</span>
                      </div>
                      <input
                        type="text"
                        value={seo.ogImage}
                        onChange={e => updateSeoSetting(seo.pageSlug, 'ogImage', e.target.value)}
                        placeholder="Leave empty to use default image automatically"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                      />
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => handleSaveSeo(seo)}
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-brand-accent text-brand-primary rounded-lg hover:bg-brand-accent-light disabled:opacity-50"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save {pageInfo.label}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* ============================================ */}
      {/* TRACKING TAB                                 */}
      {/* ============================================ */}
      {activeTab === 'tracking' && (
        <div className="space-y-6">
          {/* Info Banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex gap-3">
              <Code className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">Tracking & Analytics</p>
                <p className="mt-1">
                  Add your tracking codes here. Each script can be enabled/disabled independently.
                </p>
              </div>
            </div>
          </div>

          {/* Tracking Scripts */}
          {trackingScripts.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">
              <Code className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="font-medium">No tracking scripts configured</p>
              <p className="text-sm mt-1">Tracking scripts will appear here once the database is seeded.</p>
            </div>
          ) : (
            trackingScripts.map(script => (
              <section key={script.name} className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{script.label}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {script.name === 'gtm' && 'Google Tag Manager container ID'}
                      {script.name === 'ga4' && 'Google Analytics 4 measurement ID'}
                      {script.name === 'meta_pixel' && 'Meta (Facebook) Pixel ID'}
                      {script.name === 'custom_head' && 'Scripts added to the <head> section'}
                      {script.name === 'custom_body' && 'Scripts added before closing </body> tag'}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-gray-500">{script.enabled ? 'Active' : 'Inactive'}</span>
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={script.enabled}
                        onChange={e => updateTrackingScript(script.name, 'enabled', e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${
                          script.enabled ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                        onClick={() => updateTrackingScript(script.name, 'enabled', !script.enabled)}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                            script.enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
                          }`}
                        />
                      </div>
                    </div>
                  </label>
                </div>

                {script.name === 'custom_head' || script.name === 'custom_body' ? (
                  <textarea
                    value={script.code}
                    onChange={e => updateTrackingScript(script.name, 'code', e.target.value)}
                    rows={5}
                    placeholder={`<!-- Paste your ${script.name === 'custom_head' ? '<head>' : '<body>'} scripts here -->`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                  />
                ) : (
                  <input
                    type="text"
                    value={script.code}
                    onChange={e => updateTrackingScript(script.name, 'code', e.target.value)}
                    placeholder={
                      script.name === 'gtm' ? 'GTM-XXXXXXX' :
                      script.name === 'ga4' ? 'G-XXXXXXXXXX' :
                      script.name === 'meta_pixel' ? '123456789012345' :
                      'Enter code...'
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                  />
                )}

                <div className="flex justify-end mt-4">
                  <button
                    onClick={() => handleSaveTracking(script)}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save
                  </button>
                </div>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
