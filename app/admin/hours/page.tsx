// ============================================
// FILE: app/admin/hours/page.tsx
// Business Hours Management - Separate Dine-In & Delivery
// ============================================

'use client';

import { useState, useEffect } from 'react';
import {
  Clock,
  Save,
  Loader2,
  CheckCircle,
  Plus,
  Trash2,
  Calendar,
  Utensils,
  Bike,
  AlertTriangle,
  Settings,
} from 'lucide-react';

// ============================================
// Types
// ============================================

interface DayHours {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

interface HolidayHours {
  id?: string;
  date: string;
  service: string;
  isOpen: boolean;
  openTime: string | null;
  closeTime: string | null;
  label: string | null;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Default hours generator
const getDefaultHours = (service: 'dine_in' | 'delivery'): DayHours[] => {
  return DAYS.map((_, index) => ({
    dayOfWeek: index,
    isOpen: service === 'dine_in' ? index !== 0 : true, // Dine-in closed Sunday
    openTime: '12:00',
    closeTime: service === 'dine_in' ? '22:00' : '21:30',
  }));
};

// ============================================
// Component
// ============================================

export default function HoursPage() {
  // Initialize with defaults so UI renders immediately
  const [dineInHours, setDineInHours] = useState<DayHours[]>(getDefaultHours('dine_in'));
  const [deliveryHours, setDeliveryHours] = useState<DayHours[]>(getDefaultHours('delivery'));
  const [holidays, setHolidays] = useState<HolidayHours[]>([]);
  const [closingWarningHours, setClosingWarningHours] = useState<number>(2);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'dine_in' | 'delivery' | 'holidays'>('dine_in');
  
  // New holiday form
  const [showAddHoliday, setShowAddHoliday] = useState(false);
  const [newHoliday, setNewHoliday] = useState<HolidayHours>({
    date: '',
    service: 'both',
    isOpen: false,
    openTime: null,
    closeTime: null,
    label: '',
  });

  // ============================================
  // Data Fetching
  // ============================================

  useEffect(() => {
    fetchHours();
  }, []);

  const fetchHours = async () => {
    try {
      const res = await fetch('/api/admin/hours');
      if (res.ok) {
        const data = await res.json();
        
        // Only update if we got valid data back
        if (data.dineIn && data.dineIn.length > 0) {
          setDineInHours(data.dineIn.map((h: any) => ({
            dayOfWeek: h.dayOfWeek,
            isOpen: h.isOpen,
            openTime: h.openTime,
            closeTime: h.closeTime,
          })));
        }
        
        if (data.delivery && data.delivery.length > 0) {
          setDeliveryHours(data.delivery.map((h: any) => ({
            dayOfWeek: h.dayOfWeek,
            isOpen: h.isOpen,
            openTime: h.openTime,
            closeTime: h.closeTime,
          })));
        }
        
        if (data.holidays) {
          setHolidays(data.holidays);
        }

        if (data.closingWarningHours !== undefined) {
          setClosingWarningHours(data.closingWarningHours);
        }
      }
    } catch (error) {
      console.error('Error fetching hours:', error);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Save Handler
  // ============================================

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/hours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dineIn: dineInHours,
          delivery: deliveryHours,
          closingWarningHours,
        }),
      });
      
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error('Error saving hours:', error);
      alert('Failed to save hours');
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // Holiday Handlers
  // ============================================

  const handleAddHoliday = async () => {
    if (!newHoliday.date) {
      alert('Please select a date');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/hours', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'holiday',
          data: newHoliday,
        }),
      });
      
      if (res.ok) {
        const created = await res.json();
        setHolidays(prev => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
        setShowAddHoliday(false);
        setNewHoliday({
          date: '',
          service: 'both',
          isOpen: false,
          openTime: null,
          closeTime: null,
          label: '',
        });
      }
    } catch (error) {
      console.error('Error adding holiday:', error);
      alert('Failed to add holiday');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    if (!confirm('Delete this holiday?')) return;
    
    try {
      const res = await fetch(`/api/admin/hours?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHolidays(prev => prev.filter(h => h.id !== id));
      }
    } catch (error) {
      console.error('Error deleting holiday:', error);
    }
  };

  // ============================================
  // Update Helpers
  // ============================================

  const updateDayHours = (
    type: 'dine_in' | 'delivery',
    dayOfWeek: number,
    field: keyof DayHours,
    value: any
  ) => {
    const setter = type === 'dine_in' ? setDineInHours : setDeliveryHours;
    setter(prev =>
      prev.map(h =>
        h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h
      )
    );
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
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Business Hours</h1>
        <p className="text-gray-500 mt-1">Manage opening hours for dine-in and delivery services</p>
      </div>

      {/* Saved Toast */}
      {saved && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg">
          <CheckCircle className="w-5 h-5" />
          Hours saved successfully
        </div>
      )}

      {/* Display Settings Card */}
      <section className="bg-white rounded-xl shadow-sm border p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-brand-accent/20 rounded-lg">
            <Settings className="w-4 h-4 text-brand-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Display Settings</h2>
            <p className="text-xs text-gray-500">Controls how hours appear on the website</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Show &quot;Closes at&quot; warning
            </label>
            <p className="text-xs text-gray-500">
              When the restaurant is open and closing time is within this many hours, the badge will show &quot;Closes at [time]&quot;. Otherwise it just shows &quot;Open&quot;.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0.5"
              max="12"
              step="0.5"
              value={closingWarningHours}
              onChange={e => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0.5 && val <= 12) {
                  setClosingWarningHours(val);
                }
              }}
              className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm text-center"
            />
            <span className="text-sm text-gray-500">hours</span>
          </div>
        </div>

        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 font-medium mb-1">Preview:</p>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-100 text-green-700">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Open
            </span>
            <span className="text-gray-400">→ more than {closingWarningHours}h before close</span>
          </div>
          <div className="flex items-center gap-4 text-xs mt-1.5">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-100 text-green-700">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Open · Closes at 22:00
            </span>
            <span className="text-gray-400">→ within {closingWarningHours}h of close</span>
          </div>
          <div className="flex items-center gap-4 text-xs mt-1.5">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-100 text-gray-600">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
              Closed · Opens Monday at 12:00
            </span>
            <span className="text-gray-400">→ when closed</span>
          </div>
        </div>
      </section>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('dine_in')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'dine_in'
              ? 'bg-white text-brand-primary shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Utensils className="w-4 h-4" />
          Dine-In
        </button>
        <button
          onClick={() => setActiveTab('delivery')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'delivery'
              ? 'bg-white text-brand-primary shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Bike className="w-4 h-4" />
          Delivery
        </button>
        <button
          onClick={() => setActiveTab('holidays')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'holidays'
              ? 'bg-white text-brand-primary shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Holidays
        </button>
      </div>

      {/* Dine-In / Delivery Hours */}
      {(activeTab === 'dine_in' || activeTab === 'delivery') && (
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-brand-accent/20 rounded-lg">
              {activeTab === 'dine_in' ? (
                <Utensils className="w-5 h-5 text-brand-primary" />
              ) : (
                <Bike className="w-5 h-5 text-brand-primary" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {activeTab === 'dine_in' ? 'Dine-In Hours' : 'Delivery Hours'}
              </h2>
              <p className="text-sm text-gray-500">
                {activeTab === 'dine_in' 
                  ? 'When customers can visit the restaurant'
                  : 'When delivery orders are accepted'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {(activeTab === 'dine_in' ? dineInHours : deliveryHours).map(day => (
              <div
                key={day.dayOfWeek}
                className={`flex items-center gap-4 p-3 rounded-lg border ${
                  day.isOpen ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100'
                }`}
              >
                {/* Day Name */}
                <div className="w-28">
                  <span className={`font-medium ${day.isOpen ? 'text-gray-900' : 'text-gray-400'}`}>
                    {DAYS[day.dayOfWeek]}
                  </span>
                </div>

                {/* Open/Closed Toggle */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={day.isOpen}
                      onChange={e => updateDayHours(activeTab, day.dayOfWeek, 'isOpen', e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`w-10 h-5 rounded-full transition-colors ${
                        day.isOpen ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      onClick={() => updateDayHours(activeTab, day.dayOfWeek, 'isOpen', !day.isOpen)}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          day.isOpen ? 'translate-x-[22px]' : 'translate-x-0.5'
                        }`}
                      />
                    </div>
                  </div>
                  <span className={`text-xs ${day.isOpen ? 'text-green-600' : 'text-gray-400'}`}>
                    {day.isOpen ? 'Open' : 'Closed'}
                  </span>
                </label>

                {/* Time Inputs */}
                {day.isOpen && (
                  <div className="flex items-center gap-2 ml-auto">
                    <input
                      type="time"
                      value={day.openTime}
                      onChange={e => updateDayHours(activeTab, day.dayOfWeek, 'openTime', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    <span className="text-gray-400">to</span>
                    <input
                      type="time"
                      value={day.closeTime}
                      onChange={e => updateDayHours(activeTab, day.dayOfWeek, 'closeTime', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Save Button */}
          <div className="flex justify-end mt-6 pt-4 border-t">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 font-semibold rounded-lg bg-brand-accent text-brand-primary hover:bg-brand-accent-light disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {saving ? 'Saving...' : 'Save Hours'}
            </button>
          </div>
        </section>
      )}

      {/* Holidays Tab */}
      {activeTab === 'holidays' && (
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-accent/20 rounded-lg">
                <Calendar className="w-5 h-5 text-brand-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Holiday Hours</h2>
                <p className="text-sm text-gray-500">Special hours for specific dates</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddHoliday(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90"
            >
              <Plus className="w-4 h-4" />
              Add Holiday
            </button>
          </div>

          {/* Holiday List */}
          {holidays.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p>No holiday hours configured</p>
              <p className="text-sm mt-1">Add special hours for holidays and events</p>
            </div>
          ) : (
            <div className="space-y-3">
              {holidays.map(holiday => (
                <div
                  key={holiday.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    holiday.isOpen ? 'bg-white border-gray-200' : 'bg-red-50 border-red-100'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-xs text-gray-500 uppercase">
                        {new Date(holiday.date + 'T00:00:00').toLocaleDateString('en', { month: 'short' })}
                      </div>
                      <div className="text-xl font-bold text-gray-900">
                        {new Date(holiday.date + 'T00:00:00').getDate()}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">
                          {holiday.label || holiday.date}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          holiday.service === 'both' 
                            ? 'bg-purple-100 text-purple-700'
                            : holiday.service === 'dine_in'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {holiday.service === 'both' ? '🏪 Both' : holiday.service === 'dine_in' ? '🍽️ Dine-In' : '🚴 Delivery'}
                        </span>
                      </div>
                      <p className={`text-sm ${holiday.isOpen ? 'text-green-600' : 'text-red-600'}`}>
                        {holiday.isOpen
                          ? `Open ${holiday.openTime} - ${holiday.closeTime}`
                          : 'Closed'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => holiday.id && handleDeleteHoliday(holiday.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add Holiday Modal */}
          {showAddHoliday && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md m-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Holiday</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={newHoliday.date}
                      onChange={e => setNewHoliday(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Label (optional)</label>
                    <input
                      type="text"
                      value={newHoliday.label || ''}
                      onChange={e => setNewHoliday(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="e.g., Christmas Day"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Applies To</label>
                    <div className="flex gap-2">
                      {[
                        { value: 'both', label: 'Both', icon: '🏪' },
                        { value: 'dine_in', label: 'Dine-In', icon: '🍽️' },
                        { value: 'delivery', label: 'Delivery', icon: '🚴' },
                      ].map(option => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setNewHoliday(prev => ({ ...prev, service: option.value }))}
                          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                            newHoliday.service === option.value
                              ? 'bg-brand-primary text-white border-brand-primary'
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <span>{option.icon}</span>
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newHoliday.isOpen}
                        onChange={e => setNewHoliday(prev => ({ ...prev, isOpen: e.target.checked }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">Open with special hours</span>
                    </label>
                  </div>

                  {newHoliday.isOpen && (
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Open</label>
                        <input
                          type="time"
                          value={newHoliday.openTime || ''}
                          onChange={e => setNewHoliday(prev => ({ ...prev, openTime: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Close</label>
                        <input
                          type="time"
                          value={newHoliday.closeTime || ''}
                          onChange={e => setNewHoliday(prev => ({ ...prev, closeTime: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowAddHoliday(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddHoliday}
                    disabled={saving}
                    className="px-4 py-2 text-sm font-medium bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 disabled:opacity-50"
                  >
                    {saving ? 'Adding...' : 'Add Holiday'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
