'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import HoneypotField from '@/components/shared/HoneypotField';
import { useRecaptcha } from '@/lib/useRecaptcha';
import { trackEvent } from '@/lib/track';

// Guest count options
const guestCountOptions = ['0-10', '10-20', '20-30', '30-50', '50+'];

// Default event types - In production, fetch from backend
const defaultEventTypes = [
  { id: '1', name: 'Corporate Event' },
  { id: '2', name: 'Private Party' },
  { id: '3', name: 'Wedding' },
  { id: '4', name: 'Office Lunch' },
  { id: '5', name: 'Other' },
];

interface EventType {
  id: string;
  name: string;
}

interface CateringFormProps {
  eventTypes?: EventType[];
}

export default function CateringForm({ eventTypes }: CateringFormProps) {
  const t = useTranslations('catering.form');
  const displayEventTypes = eventTypes || defaultEventTypes;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    eventType: '',
    guestCount: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Anti-spam
  const [honeypot, setHoneypot] = useState('');
  const formLoadTime = useRef(Date.now());
  const { executeRecaptcha } = useRecaptcha();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      // Get reCAPTCHA token
      const recaptchaToken = await executeRecaptcha('catering');

      const response = await fetch('/api/catering', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          recaptchaToken,
          _hp: honeypot,
          _timestamp: formLoadTime.current,
        }),
      });

      if (response.ok) {
        setStatus('success');
        trackEvent('generate_lead', { form_type: 'catering' });
        setFormData({
          name: '',
          email: '',
          company: '',
          eventType: '',
          guestCount: '',
          message: '',
        });
        formLoadTime.current = Date.now();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-8 md:p-10 shadow-brand text-center"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="heading-sm text-brand-primary mb-3">
          {t('successTitle')}
        </h3>
        <p className="text-gray-600">
          {t('successMessage')}
        </p>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 md:p-8 shadow-brand"
    >
      <h3 className="heading-sm text-brand-primary mb-6">
        {t('title')}
      </h3>

      <div className="space-y-5">
        {/* Honeypot — invisible to users */}
        <HoneypotField value={honeypot} onChange={setHoneypot} />

        {/* Name - Required */}
        <div>
          <label htmlFor="name" className="form-label">
            {t('name')} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="form-input"
            placeholder={t('namePlaceholder')}
          />
        </div>

        {/* Email - Required */}
        <div>
          <label htmlFor="email" className="form-label">
            {t('email')} <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="form-input"
            placeholder={t('emailPlaceholder')}
          />
        </div>

        {/* Company - Optional */}
        <div>
          <label htmlFor="company" className="form-label">
            {t('company')}
          </label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            className="form-input"
            placeholder={t('companyPlaceholder')}
          />
        </div>

        {/* Event Type - Optional */}
        <div>
          <label htmlFor="eventType" className="form-label">
            {t('eventType')}
          </label>
          <select
            id="eventType"
            name="eventType"
            value={formData.eventType}
            onChange={handleChange}
            className="form-input"
          >
            <option value="">{t('eventTypePlaceholder')}</option>
            {displayEventTypes.map(type => (
              <option key={type.id} value={type.name}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Guest Count - Optional */}
        <div>
          <label htmlFor="guestCount" className="form-label">
            {t('guestCount')}
          </label>
          <select
            id="guestCount"
            name="guestCount"
            value={formData.guestCount}
            onChange={handleChange}
            className="form-input"
          >
            <option value="">{t('guestCountPlaceholder')}</option>
            {guestCountOptions.map(option => (
              <option key={option} value={option}>
                {option} {t('guests')}
              </option>
            ))}
          </select>
        </div>

        {/* Message - Optional */}
        <div>
          <label htmlFor="message" className="form-label">
            {t('message')}
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            rows={4}
            className="form-input resize-none"
            placeholder={t('messagePlaceholder')}
          />
        </div>

        {/* Error message */}
        {status === 'error' && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{t('errorMessage')}</p>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={status === 'loading'}
          className="btn-primary w-full justify-center"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {t('submitting')}
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              {t('submit')}
            </>
          )}
        </button>
      </div>
    </motion.form>
  );
}
