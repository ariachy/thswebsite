'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { MapPin, Mail, Clock, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Settings {
  email: string;
  address: string;
  city: string;
  postalCode: string;
  openingTime: string;
  closingTime: string;
  openDays: string;
  googleMapsUrl: string;
  googleMapsEmbed?: string;
}

const defaultSettings: Settings = {
  email: 'info@thehappysalad.com',
  address: 'R. São Sebastião da Pedreira 51 C',
  city: 'Lisboa',
  postalCode: '1050-208',
  openingTime: '12:00',
  closingTime: '22:00',
  openDays: 'Mon-Sun',
  googleMapsUrl: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
};

export default function FindUsSection() {
  const t = useTranslations('home.findUs');
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const data = await res.json();
          setSettings({
            email: data.email || defaultSettings.email,
            address: data.address || defaultSettings.address,
            city: data.city || defaultSettings.city,
            postalCode: data.postalCode || defaultSettings.postalCode,
            openingTime: data.openingTime || defaultSettings.openingTime,
            closingTime: data.closingTime || defaultSettings.closingTime,
            openDays: data.openDays || defaultSettings.openDays,
            googleMapsUrl: data.googleMapsUrl || defaultSettings.googleMapsUrl,
            googleMapsEmbed: data.googleMapsEmbed,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const fullAddress = `${settings.address}, ${settings.postalCode} ${settings.city}`;
  
  // Default Google Maps embed URL
  const mapsEmbed = settings.googleMapsEmbed || 
    `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3112.7838851776307!2d-9.150853!3d38.7323088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd19339cd149e9c9%3A0x5f6f4e8f6f6f6f6f!2sR.%20S%C3%A3o%20Sebasti%C3%A3o%20da%20Pedreira%2051%20C%2C%201050-208%20Lisboa!5e0!3m2!1sen!2spt!4v1640000000000!5m2!1sen!2spt`;

  return (
    <section className="page-section bg-brand-secondary">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative h-[300px] md:h-[400px] rounded-2xl overflow-hidden shadow-brand"
          >
            {isLoading ? (
              <div className="w-full h-full bg-gray-200 animate-pulse" />
            ) : (
              <iframe
                src={mapsEmbed}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="The Happy Salad Location"
                className="grayscale hover:grayscale-0 transition-all duration-500"
              />
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            <span className="badge badge-primary mb-4 w-fit">
              🍽️ {t('dineIn')}
            </span>

            <h2 className="heading-lg text-brand-primary mb-4">
              {t('title')}
            </h2>
            <p className="text-gray-600 mb-8 text-base md:text-lg">
              {t('description')}
            </p>

            {/* Contact Info */}
            <div className="space-y-4">
              {/* Address */}
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="text-gray-700">
                    {fullAddress}
                  </p>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-accent hover:text-brand-accent-dark text-sm font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-brand-accent flex-shrink-0" />
                <p className="text-gray-700">
                  {t('monSun')}: {settings.openingTime} - {settings.closingTime}
                </p>
              </div>

              {/* Email */}
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-brand-accent flex-shrink-0" />
                <a 
                  href={`mailto:${settings.email}`}
                  className="text-gray-700 hover:text-brand-accent transition-colors"
                >
                  {settings.email}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
