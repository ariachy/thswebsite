'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import HoneypotField from '@/components/shared/HoneypotField';
import { useRecaptcha } from '@/lib/useRecaptcha';
import { trackEvent } from '@/lib/track';

type FormStatus = 'idle' | 'loading' | 'success' | 'error';

export default function ContactForm() {
  const t = useTranslations('contact.form');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  // Anti-spam
  const [honeypot, setHoneypot] = useState('');
  const formLoadTime = useRef(Date.now());
  const { executeRecaptcha } = useRecaptcha();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      // Get reCAPTCHA token
      const recaptchaToken = await executeRecaptcha('contact');

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          recaptchaToken,
          _hp: honeypot,
          _timestamp: formLoadTime.current,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to send message');
      }

      setStatus('success');
      trackEvent('generate_lead', { form_type: 'contact' });
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      formLoadTime.current = Date.now();
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'Something went wrong'
      );
    }
  };

  // Success card
  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center"
      >
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <h3 className="heading-sm text-green-800 mb-2">
          {t('successTitle')}
        </h3>
        <p className="text-green-700">
          {t('successMessage')}
        </p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-6 text-sm text-green-600 hover:text-green-800 underline"
        >
          {t('sendAnother')}
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot — invisible to users */}
      <HoneypotField value={honeypot} onChange={setHoneypot} />

      {/* Name */}
      <div>
        <label htmlFor="name" className="form-label">
          {t('name')} <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          value={formData.name}
          onChange={handleChange}
          className="form-input"
          placeholder={t('namePlaceholder')}
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="form-label">
          {t('email')} <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          value={formData.email}
          onChange={handleChange}
          className="form-input"
          placeholder={t('emailPlaceholder')}
        />
      </div>

      {/* Phone */}
      <div>
        <label htmlFor="phone" className="form-label">
          {t('phone')}
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          className="form-input"
          placeholder={t('phonePlaceholder')}
        />
      </div>

      {/* Subject */}
      <div>
        <label htmlFor="subject" className="form-label">
          {t('subject')}
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          className="form-input"
          placeholder={t('subjectPlaceholder')}
        />
      </div>

      {/* Message */}
      <div>
        <label htmlFor="message" className="form-label">
          {t('message')} <span className="text-red-500">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          value={formData.message}
          onChange={handleChange}
          className="form-input resize-none"
          placeholder={t('messagePlaceholder')}
        />
      </div>

      {/* Error */}
      {status === 'error' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{errorMessage}</span>
        </motion.div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {status === 'loading' ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {t('sending')}
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            {t('send')}
          </>
        )}
      </button>
    </form>
  );
}
