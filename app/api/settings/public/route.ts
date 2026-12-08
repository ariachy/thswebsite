import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// Default settings
const defaults: Record<string, string> = {
  // Business Info
  businessName: 'The Happy Salad',
  email: '',
  phone: '', // No phone on the site (decision of 28 Nov 2026)
  address: 'R. São Sebastião da Pedreira 51 C',
  city: 'Lisboa',
  postalCode: '1050-208',
  country: 'Portugal',

  // Hours
  openingTime: '12:00',
  closingTime: '22:00',
  businessHours: 'Monday - Sunday\n12:00 - 22:00',

  // Social
  instagramUrl: 'https://www.instagram.com/thehappysalad.pt/',
  facebookUrl: 'https://www.facebook.com/thehappysalad.pt',

  // Ordering
  uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',

  // Delivery Partners - Uber Eats
  uberEatsRating: '4.8',
  uberEatsReviews: '',

  // Delivery Partners - Glovo
  glovoUrl: '',
  glovoRating: '',
  glovoReviews: '',

  // Maps - TWO separate fields
  googleMapsLink: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
  googleMapsEmbed: '',

  // Google Review
  googleReviewUrl: '',

  // Temporary Closure
  temporarilyClosed: 'false',
  closedUntilDate: '',
  closedUntilTime: '',
  closureReason: '',
};

// Helper to parse address if stored as JSON object
function parseAddress(value: string): { street?: string; city?: string; postal?: string; country?: string } | null {
  if (!value) return null;
  if (typeof value === 'string' && value.startsWith('{')) {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return null;
}

// GET - Fetch public settings (no auth required)
export async function GET() {
  try {
    const settings = await prisma.setting.findMany();

    // Convert to object - parse JSON values properly (matches admin GET route)
    const settingsMap: Record<string, any> = {};
    settings.forEach((s) => {
      try {
        settingsMap[s.key] = JSON.parse(s.value);
      } catch {
        settingsMap[s.key] = s.value;
      }
    });

    // Start with defaults
    const result: Record<string, any> = { ...defaults };

    // Field mappings (database key -> API key)
    const keyMappings: Record<string, string> = {
      // Business info
      'business_name': 'businessName',
      'business_email': 'email',
      'business_phone': 'phone',
      'business_address': 'address',
      'business_hours': 'businessHours',

      // Standard naming
      'email': 'email',
      'phone': 'phone',
      'address': 'address',
      'city': 'city',
      'postalCode': 'postalCode',
      'country': 'country',

      // Hours
      'openingTime': 'openingTime',
      'closingTime': 'closingTime',
      'opening_time': 'openingTime',
      'closing_time': 'closingTime',

      // Social
      'instagramUrl': 'instagramUrl',
      'facebookUrl': 'facebookUrl',
      'social_instagram': 'instagramUrl',
      'social_facebook': 'facebookUrl',

      // Ordering
      'uberEatsUrl': 'uberEatsUrl',
      'ordering_url': 'orderingUrl',
      'ordering_enabled': 'orderingEnabled',

      // Delivery Partners - Uber Eats
      'ubereats_enabled': 'uberEatsEnabled',
      'ubereats_url': 'uberEatsUrl',
      'ubereats_rating': 'uberEatsRating',
      'ubereats_reviews': 'uberEatsReviews',

      // Delivery Partners - Glovo
      'glovo_enabled': 'glovoEnabled',
      'glovo_url': 'glovoUrl',
      'glovo_rating': 'glovoRating',
      'glovo_reviews': 'glovoReviews',

      // Maps - support both old and new field names
      'googleMapsUrl': 'googleMapsLink',
      'google_maps_url': 'googleMapsLink',
      'google_maps_link': 'googleMapsLink',
      'googleMapsEmbed': 'googleMapsEmbed',
      'google_maps_embed': 'googleMapsEmbed',
      'googleMapsEmbedUrl': 'googleMapsEmbed',

      // Google Review
      'google_review_url': 'googleReviewUrl',

      // Temporary closure
      'temporarily_closed': 'temporarilyClosed',
      'closed_until_date': 'closedUntilDate',
      'closed_until_time': 'closedUntilTime',
      'closure_reason': 'closureReason',
    };

    // Apply settings from database
    for (const [dbKey, value] of Object.entries(settingsMap)) {
      // Convert value to string for the result (except booleans)
      const stringValue = typeof value === 'boolean' ? value : String(value ?? '');
      
      const mappedKey = keyMappings[dbKey];
      if (mappedKey && (stringValue !== '' || typeof value === 'boolean')) {
        result[mappedKey] = stringValue;
      }
      // Also store with original key for backwards compatibility
      if (stringValue !== '' || typeof value === 'boolean') {
        result[dbKey] = stringValue;
      }
    }

    // Handle JSON address format
    const addressValue = settingsMap['address'];
    if (typeof addressValue === 'object' && addressValue !== null) {
      if (addressValue.street) result.address = addressValue.street;
      if (addressValue.city) result.city = addressValue.city;
      if (addressValue.postal) result.postalCode = addressValue.postal;
      if (addressValue.country) result.country = addressValue.country;
    } else if (typeof addressValue === 'string') {
      const addressJson = parseAddress(addressValue);
      if (addressJson) {
        if (addressJson.street) result.address = addressJson.street;
        if (addressJson.city) result.city = addressJson.city;
        if (addressJson.postal) result.postalCode = addressJson.postal;
        if (addressJson.country) result.country = addressJson.country;
      }
    }

    // Check business_address as fallback
    const bizAddress = settingsMap['business_address'];
    if (bizAddress && typeof bizAddress === 'string' && !bizAddress.startsWith('{')) {
      result.address = bizAddress;
    }

    // Ensure boolean fields are properly typed
    result.temporarilyClosed = result.temporarilyClosed === 'true' || result.temporarilyClosed === true;
    result.orderingEnabled = result.orderingEnabled === 'true' || result.orderingEnabled === true;
    result.uberEatsEnabled = result.uberEatsEnabled === 'true' || result.uberEatsEnabled === true;
    result.glovoEnabled = result.glovoEnabled === 'true' || result.glovoEnabled === true;

    // Backwards compatibility
    if (result.googleMapsLink && !result.googleMapsUrl) {
      result.googleMapsUrl = result.googleMapsLink;
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch public settings:', error);
    return NextResponse.json(defaults);
  }
}
