'use client';

import { useState, useRef, ReactNode } from 'react';
import { Save, Loader2, X, Upload, Eye, EyeOff } from 'lucide-react';

// ============================================
// CONSTANTS
// ============================================

export const LANGS = ['en', 'pt', 'fr', 'it'] as const;
export const LANG_FLAGS: Record<string, string> = { en: '🇬🇧', pt: '🇵🇹', fr: '🇫🇷', it: '🇮🇹' };

// ============================================
// TAB BAR
// ============================================

export function TabBar({ tabs, active, onChange }: { tabs: string[]; active: number; onChange: (i: number) => void }) {
  return (
    <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
      {tabs.map((t, i) => (
        <button
          key={i}
          onClick={() => onChange(i)}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
            active === i
              ? 'border-[#F9AF17] text-[#013036]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

// ============================================
// MULTILINGUAL INPUT FIELDS
// ============================================

interface LangFieldsProps {
  label: string;
  field: string;
  data: any;
  onChange: (field: string, value: string) => void;
  textarea?: boolean;
  rows?: number;
  placeholder?: string;
}

export function LangFields({ label, field, data, onChange, textarea, rows = 3, placeholder }: LangFieldsProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {LANGS.map((lang) => {
          const key = `${field}_${lang}`;
          const val = data?.[key] ?? '';
          return (
            <div key={lang} className="relative">
              <span className="absolute left-2 top-2 text-xs text-gray-400 select-none">{LANG_FLAGS[lang]}</span>
              {textarea ? (
                <textarea
                  value={val}
                  onChange={(e) => onChange(key, e.target.value)}
                  rows={rows}
                  placeholder={placeholder ? `${placeholder} (${lang.toUpperCase()})` : `${lang.toUpperCase()}`}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent"
                />
              ) : (
                <input
                  type="text"
                  value={val}
                  onChange={(e) => onChange(key, e.target.value)}
                  placeholder={placeholder ? `${placeholder} (${lang.toUpperCase()})` : `${lang.toUpperCase()}`}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// IMAGE UPLOAD
// ============================================

interface ImageUploadProps {
  label: string;
  value: string | null | undefined;
  onChange: (url: string) => void;
  onClear?: () => void;
}

export function ImageUpload({ label, value, onChange, onClear }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url || data.path) onChange(data.url || data.path);
    } catch (e) {
      console.error('Upload failed:', e);
    }
    setUploading(false);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {value && broken && (
        <p className="text-sm text-red-600">This image could not be displayed. Check the file or address before saving.</p>
      )}
      {value && (
        <div className="relative inline-block">
          <img src={value} alt="" className="h-24 w-auto rounded-lg border object-cover" onLoad={() => setBroken(false)} onError={() => setBroken(true)} />
          {onClear && (
            <button onClick={onClear} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => ref.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading...' : 'Upload Image'}
        </button>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image URL"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent"
        />
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
    </div>
  );
}

// ============================================
// ACTIVE TOGGLE - FIXED!
// ============================================

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      {/* Hidden checkbox handles the actual click and state */}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      {/* Visual toggle - styled based on peer checkbox state */}
      <div className={`relative w-10 h-6 rounded-full transition-colors ${checked ? 'bg-green-500' : 'bg-gray-300'}`}>
        <div 
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`} 
        />
      </div>
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  );
}

// ============================================
// SAVE BUTTON
// ============================================

export function SaveButton({ saving, onClick, label }: { saving: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="flex items-center gap-2 px-4 py-2 bg-[#F9AF17] hover:bg-[#e09e10] text-[#013036] font-medium rounded-lg transition-colors disabled:opacity-50"
    >
      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
      {saving ? 'Saving...' : (label || 'Save Changes')}
    </button>
  );
}

// ============================================
// MODAL
// ============================================

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 bg-black/50 overflow-y-auto">
      <div className={`bg-white rounded-xl shadow-xl m-4 ${wide ? 'max-w-4xl' : 'max-w-2xl'} w-full max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white rounded-t-xl z-10">
          <h3 className="text-lg font-semibold text-[#013036]">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ============================================
// STATUS BADGE
// ============================================

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
      active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
    }`}>
      {active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
      {active ? 'Active' : 'Hidden'}
    </span>
  );
}

// ============================================
// SECTION CARD WRAPPER
// ============================================

export function SectionCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-[#013036]">{title}</h3>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
      </div>
      {children}
    </div>
  );
}

// ============================================
// EMPTY STATE
// ============================================

export function EmptyState({ message, action, onClick }: { message: string; action?: string; onClick?: () => void }) {
  return (
    <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed">
      <p className="text-gray-500 mb-3">{message}</p>
      {action && onClick && (
        <button onClick={onClick} className="px-4 py-2 bg-[#F9AF17] text-[#013036] font-medium rounded-lg hover:bg-[#e09e10]">
          {action}
        </button>
      )}
    </div>
  );
}

// ============================================
// SINGLE URL FIELD (for buttons/links)
// ============================================

export function UrlField({ label, value, onChange, placeholder }: { 
  label: string; 
  value: string; 
  onChange: (v: string) => void; 
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || '/page or https://...'}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#F9AF17] focus:border-transparent"
      />
    </div>
  );
}

// ============================================
// CONFIRM DELETE
// ============================================

export function useConfirm() {
  const confirm = (message?: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.confirm(message || 'Are you sure you want to delete this?')) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
  };

  return { confirm };
}
