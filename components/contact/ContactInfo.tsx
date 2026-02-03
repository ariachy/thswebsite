'use client';

import { useTranslations } from 'next-intl';
import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';

export default function ContactInfo() {
  const t = useTranslations('contact');

  const contactItems = [
    {
      icon: MapPin,
      label: t('address'),
      value: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
      href: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
      action: t('directions'),
    },
    {
      icon: Mail,
      label: t('email'),
      value: 'info@thehappysalad.com',
      href: 'mailto:info@thehappysalad.com',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Contact Cards */}
      <div className="space-y-4">
        {contactItems.map((item) => (
          <div
            key={item.label}
            className="bg-brand-secondary-light rounded-xl p-5 hover:shadow-brand transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-brand-accent/20 rounded-full">
                <item.icon className="h-5 w-5 text-brand-accent" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-brand-primary mb-1">{item.label}</h3>
                <a
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="text-gray-600 hover:text-brand-accent transition-colors"
                >
                  {item.value}
                </a>
                {item.action && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 mt-2 text-sm text-brand-accent font-medium hover:underline"
                  >
                    <Navigation className="h-4 w-4" />
                    {item.action}
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Business Hours */}
      <div className="bg-brand-primary rounded-xl p-5 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="h-5 w-5 text-brand-accent" />
          <h3 className="font-semibold">Business Hours</h3>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-white/80">Monday - Sunday</span>
            <span className="font-medium">12:00 - 22:00</span>
          </div>
        </div>
      </div>
    </div>
  );
}
