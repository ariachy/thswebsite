import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Public settings keys (safe to expose)
const PUBLIC_KEYS = [
  // General
  'businessName',
  'tagline',
  'email',
  'phone',
  'address',
  'city',
  'postalCode',
  'country',
  'googleMapsUrl',
  'googleMapsEmbed',
  // Hours
  'openingTime',
  'closingTime',
  'openDays',
  // Social
  'instagramUrl',
  'facebookUrl',
  'twitterUrl',
  'linkedinUrl',
  // Ordering
  'orderingEnabled',
  'orderingUrl',
  'uberEatsUrl',
  'glovoUrl',
  // Display
  'showPrices',
  'priceFormat',
  'currency',
  'currencySymbol',
];

// GET /api/settings/public - Get public settings (no auth required)
export async function GET(request: NextRequest) {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: { in: PUBLIC_KEYS },
      },
    });

    // Convert to object
    const result: Record<string, string> = {};
    settings.forEach((s) => {
      result[s.key] = s.value;
    });

    // Add defaults for missing values
    const defaults: Record<string, string> = {
      businessName: 'The Happy Salad',
      email: 'info@thehappysalad.com',
      address: 'R. São Sebastião da Pedreira 51 C',
      city: 'Lisboa',
      postalCode: '1050-208',
      country: 'Portugal',
      openingTime: '12:00',
      closingTime: '22:00',
      openDays: 'Mon-Sun',
      instagramUrl: 'https://www.instagram.com/thehappysalad.pt/',
      facebookUrl: 'https://www.facebook.com/thehappysalad.pt',
      uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
      googleMapsUrl: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
      orderingEnabled: 'true',
      showPrices: 'true',
      currency: 'EUR',
      currencySymbol: '€',
    };

    // Merge defaults with actual settings
    const merged = { ...defaults, ...result };

    return NextResponse.json(merged);
  } catch (error: any) {
    console.error('GET public settings error:', error?.message);
    // Return defaults on error
    return NextResponse.json({
      businessName: 'The Happy Salad',
      email: 'info@thehappysalad.com',
      address: 'R. São Sebastião da Pedreira 51 C',
      city: 'Lisboa',
      postalCode: '1050-208',
      country: 'Portugal',
      openingTime: '12:00',
      closingTime: '22:00',
      openDays: 'Mon-Sun',
      instagramUrl: 'https://www.instagram.com/thehappysalad.pt/',
      facebookUrl: 'https://www.facebook.com/thehappysalad.pt',
      uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
      googleMapsUrl: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
    });
  }
}
