'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactForm() {
  const t = useTranslations('contact.form');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to send message');

      toast.success(t('success'));
      reset();
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-brand p-6 md:p-8">
      <h2 className="heading-md text-brand-primary mb-2">{t('title')}</h2>
      <p className="text-gray-600 mb-6">{t('description')}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Name */}
        <div>
          <label htmlFor="name" className="form-label">
            {t('name')} *
          </label>
          <input
            type="text"
            id="name"
            {...register('name')}
            className={cn('form-input', errors.name && 'border-red-500')}
            placeholder={t('name')}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="form-label">
            {t('email')} *
          </label>
          <input
            type="email"
            id="email"
            {...register('email')}
            className={cn('form-input', errors.email && 'border-red-500')}
            placeholder={t('email')}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        {/* Subject */}
        <div>
          <label htmlFor="subject" className="form-label">
            {t('subject')}
          </label>
          <input
            type="text"
            id="subject"
            {...register('subject')}
            className="form-input"
            placeholder={t('subject')}
          />
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="form-label">
            {t('message')} *
          </label>
          <textarea
            id="message"
            rows={5}
            {...register('message')}
            className={cn('form-input resize-none', errors.message && 'border-red-500')}
            placeholder={t('message')}
          />
          {errors.message && (
            <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Sending...
            </>
          ) : (
            <>
              <Send className="h-5 w-5 mr-2" />
              {t('submit')}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
