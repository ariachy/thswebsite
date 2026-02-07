'use client';

import { useState, useEffect } from 'react';
import {
  Save,
  Loader2,
  Type,
  MousePointer,
  BookOpen,
  Leaf,
  ChevronDown,
  ChevronRight,
  Check,
  Globe,
  ImageIcon
} from 'lucide-react';

// Removed 'delivery' from SectionType - it's now in Homepage admin
type SectionType = 'tagline' | 'cta' | 'story' | 'carbon' | 'concept-hero';

interface TabProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function Tab({ active, onClick, icon, label }: TabProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
        active
          ? 'text-brand-primary border-b-2 border-brand-accent'
          : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

interface LocalizedInputProps {
  label: string;
  field: string;
  values: Record<string, string>;
  onChange: (field: string, value: string) => void;
  multiline?: boolean;
}

function LocalizedInput({ label, field, values, onChange, multiline }: LocalizedInputProps) {
  const [expanded, setExpanded] = useState(false);
  const locales = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
  ];

  const InputComponent = multiline ? 'textarea' : 'input';

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-medium text-gray-700"
      >
        {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <Globe className="w-4 h-4 text-gray-400" />
        {label}
      </button>

      {expanded && (
        <div className="pl-6 space-y-3">
          {locales.map((locale) => (
            <div key={locale.code}>
              <label className="block text-xs text-gray-500 mb-1">
                {locale.flag} {locale.name}
              </label>
              <InputComponent
                value={values[`${field}_${locale.code}`] || ''}
                onChange={(e) => onChange(`${field}_${locale.code}`, e.target.value)}
                className={`w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-transparent ${
                  multiline ? 'min-h-[100px] resize-y' : ''
                }`}
                placeholder={`${label} (${locale.name})`}
              />
            </div>
          ))}
        </div>
      )}

      {!expanded && (
        <input
          value={values[`${field}_en`] || ''}
          onChange={(e) => onChange(`${field}_en`, e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-transparent"
          placeholder={`${label} (English)`}
        />
      )}
    </div>
  );
}

export default function SectionsPage() {
  const [activeTab, setActiveTab] = useState<SectionType>('tagline');
  const [activeCTAPage, setActiveCTAPage] = useState('home');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Content states - removed delivery
  const [tagline, setTagline] = useState<Record<string, string>>({});
  const [cta, setCta] = useState<Record<string, string>>({});
  const [story, setStory] = useState<Record<string, string>>({});
  const [carbon, setCarbon] = useState<Record<string, string>>({});
  const [conceptHero, setConceptHero] = useState<Record<string, string>>({});

  const ctaPages = [
    { id: 'home', name: 'Homepage' },
    { id: 'concept', name: 'Concept' },
    { id: 'menu', name: 'Menu' },
    { id: 'catering', name: 'Catering' },
    { id: 'contact', name: 'Contact' },
  ];

  // Fetch data based on active tab - removed delivery
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let url = '/api/admin/content/sections?type=';

        if (activeTab === 'tagline') {
          url += 'tagline';
        } else if (activeTab === 'cta') {
          url += `cta&page=${activeCTAPage}`;
        } else if (activeTab === 'story') {
          url += 'story';
        } else if (activeTab === 'carbon') {
          url += 'carbon';
        } else if (activeTab === 'concept-hero') {
          url += 'concept-hero';
        }

        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();

          if (activeTab === 'tagline') setTagline(data);
          else if (activeTab === 'cta') setCta(data);
          else if (activeTab === 'story') setStory(data);
          else if (activeTab === 'carbon') setCarbon(data);
          else if (activeTab === 'concept-hero') setConceptHero(data);
        }
      } catch (error) {
        console.error('Failed to fetch:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, activeCTAPage]);

  // Save handler - removed delivery
  const handleSave = async () => {
    setSaving(true);
    try {
      let body: any = { type: activeTab };

      if (activeTab === 'tagline') {
        body.content = tagline;
      } else if (activeTab === 'cta') {
        body.page = activeCTAPage;
        body.content = cta;
      } else if (activeTab === 'story') {
        body.content = story;
      } else if (activeTab === 'carbon') {
        body.content = carbon;
      } else if (activeTab === 'concept-hero') {
        body.content = conceptHero;
      }

      const res = await fetch('/api/admin/content/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setSaving(false);
    }
  };

  // Update handlers - removed delivery
  const updateTagline = (field: string, value: string) => {
    setTagline(prev => ({ ...prev, [field]: value }));
  };

  const updateCta = (field: string, value: string) => {
    setCta(prev => ({ ...prev, [field]: value }));
  };

  const updateStory = (field: string, value: string) => {
    setStory(prev => ({ ...prev, [field]: value }));
  };

  const updateCarbon = (field: string, value: string) => {
    setCarbon(prev => ({ ...prev, [field]: value }));
  };

  const updateConceptHero = (field: string, value: string) => {
    setConceptHero(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Page Sections</h1>
          <p className="text-gray-500 mt-1">Manage taglines, CTAs, and page content</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Tabs - removed Delivery tab */}
      <div className="border-b border-gray-200">
        <div className="flex gap-4 overflow-x-auto">
          <Tab
            active={activeTab === 'tagline'}
            onClick={() => setActiveTab('tagline')}
            icon={<Type className="w-4 h-4" />}
            label="Tagline"
          />
          <Tab
            active={activeTab === 'cta'}
            onClick={() => setActiveTab('cta')}
            icon={<MousePointer className="w-4 h-4" />}
            label="CTA Sections"
          />
          <Tab
            active={activeTab === 'story'}
            onClick={() => setActiveTab('story')}
            icon={<BookOpen className="w-4 h-4" />}
            label="Our Story"
          />
          <Tab
            active={activeTab === 'carbon'}
            onClick={() => setActiveTab('carbon')}
            icon={<Leaf className="w-4 h-4" />}
            label="Carbon Section"
          />
          <Tab
            active={activeTab === 'concept-hero'}
            onClick={() => setActiveTab('concept-hero')}
            icon={<ImageIcon className="w-4 h-4" />}
            label="Concept Hero"
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
        </div>
      )}

      {/* Content */}
      {!loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {/* Tagline Tab */}
          {activeTab === 'tagline' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Homepage Tagline</h3>
                <p className="text-sm text-gray-500 mb-4">
                  The colorful text that appears below the hero carousel.
                </p>
              </div>

              <LocalizedInput
                label="Tagline Text"
                field="text"
                values={tagline}
                onChange={updateTagline}
              />

              <div className="bg-brand-secondary/30 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  <strong>Tip:</strong> Words like "positivity" and "exotic" will be highlighted in accent color automatically.
                </p>
              </div>
            </div>
          )}

          {/* CTA Tab */}
          {activeTab === 'cta' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Call-to-Action Sections</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Each page can have its own unique CTA section.
                </p>
              </div>

              {/* Page Selector */}
              <div className="flex gap-2 flex-wrap">
                {ctaPages.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => setActiveCTAPage(page.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      activeCTAPage === page.id
                        ? 'bg-brand-primary text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {page.name}
                  </button>
                ))}
              </div>

              <hr />

              <LocalizedInput
                label="Title"
                field="title"
                values={cta}
                onChange={updateCta}
              />

              <LocalizedInput
                label="Description"
                field="description"
                values={cta}
                onChange={updateCta}
                multiline
              />

              <LocalizedInput
                label="Button Text"
                field="buttonText"
                values={cta}
                onChange={updateCta}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Button URL
                </label>
                <input
                  value={cta.buttonUrl || ''}
                  onChange={(e) => updateCta('buttonUrl', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  placeholder="https://... or /page"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use full URL for external links (e.g., Uber Eats) or /path for internal pages
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Background Color
                </label>
                <select
                  value={cta.backgroundColor || 'accent'}
                  onChange={(e) => updateCta('backgroundColor', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-accent"
                >
                  <option value="accent">Happy Yellow (Accent)</option>
                  <option value="primary">Kale Green (Primary)</option>
                  <option value="secondary">Salad Green (Secondary)</option>
                </select>
              </div>
            </div>
          )}

          {/* Story Tab */}
          {activeTab === 'story' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Our Story Section</h3>
                <p className="text-sm text-gray-500 mb-4">
                  The story section on the Concept page.
                </p>
              </div>

              <LocalizedInput
                label="Section Title"
                field="title"
                values={story}
                onChange={updateStory}
              />

              <LocalizedInput
                label="Paragraph 1"
                field="paragraph1"
                values={story}
                onChange={updateStory}
                multiline
              />

              <LocalizedInput
                label="Paragraph 2"
                field="paragraph2"
                values={story}
                onChange={updateStory}
                multiline
              />

              <LocalizedInput
                label="Paragraph 3"
                field="paragraph3"
                values={story}
                onChange={updateStory}
                multiline
              />

              <hr />

              <h4 className="font-medium text-gray-700">Story Images</h4>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Image 1</label>
                  <input
                    value={story.image1 || ''}
                    onChange={(e) => updateStory('image1', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                    placeholder="/images/concept/story-1.jpg"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Image 2</label>
                  <input
                    value={story.image2 || ''}
                    onChange={(e) => updateStory('image2', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                    placeholder="/images/concept/story-2.jpg"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Image 3</label>
                  <input
                    value={story.image3 || ''}
                    onChange={(e) => updateStory('image3', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                    placeholder="/images/concept/story-3.jpg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Carbon Tab */}
          {activeTab === 'carbon' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Carbon Footprint Section</h3>
                <p className="text-sm text-gray-500 mb-4">
                  The sustainability section on the Concept page.
                </p>
              </div>

              <LocalizedInput
                label="Badge Text"
                field="badge"
                values={carbon}
                onChange={updateCarbon}
              />

              <LocalizedInput
                label="Section Title"
                field="title"
                values={carbon}
                onChange={updateCarbon}
              />

              <LocalizedInput
                label="Description"
                field="description"
                values={carbon}
                onChange={updateCarbon}
                multiline
              />

              <hr />

              <h4 className="font-medium text-gray-700">Carbon Level Labels</h4>

              <div className="grid grid-cols-3 gap-4">
                <LocalizedInput
                  label="Low Carbon Label"
                  field="lowLabel"
                  values={carbon}
                  onChange={updateCarbon}
                />
                <LocalizedInput
                  label="Medium Label"
                  field="mediumLabel"
                  values={carbon}
                  onChange={updateCarbon}
                />
                <LocalizedInput
                  label="Higher Label"
                  field="highLabel"
                  values={carbon}
                  onChange={updateCarbon}
                />
              </div>
            </div>
          )}

          {/* Concept Hero Tab */}
          {activeTab === 'concept-hero' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Concept Page Hero</h3>
                <p className="text-sm text-gray-500 mb-4">
                  The hero banner at the top of the Concept page. Leave empty to use default translations.
                </p>
              </div>

              <LocalizedInput
                label="Badge Text"
                field="badge"
                values={conceptHero}
                onChange={updateConceptHero}
              />

              <LocalizedInput
                label="Title"
                field="title"
                values={conceptHero}
                onChange={updateConceptHero}
              />

              <LocalizedInput
                label="Subtitle"
                field="subtitle"
                values={conceptHero}
                onChange={updateConceptHero}
                multiline
              />

              <hr />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Background Image
                </label>
                <input
                  value={conceptHero.backgroundImage || ''}
                  onChange={(e) => updateConceptHero('backgroundImage', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-accent"
                  placeholder="/images/hero/concept/banner-bg.webp"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Path to the hero background image. Leave empty to use the default.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
