import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Default settings
const defaults: Record<string, string> = {
  // Business Info
  businessName: 'The Happy Salad',
  email: 'info@thehappysalad.com',
  phone: '+351 961 111 383',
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

  // Temporary Closure
  temporarilyClosed: 'false',
  closedUntilDate: '',
  closedUntilTime: '',
  closureReason: '',
};

// Helper function to clean value (remove surrounding quotes)
function cleanValue(value: string): string {
  if (!value) return value;
  if (value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1);
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1);
  }
  return value;
}

// Helper to parse address if stored as JSON
function parseAddress(value: string): { street?: string; city?: string; postal?: string; country?: string } | null {
  if (!value) return null;
  const cleaned = cleanValue(value);
  if (cleaned.startsWith('{')) {
    try {
      return JSON.parse(cleaned);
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

    // Convert to object and clean values
    const settingsMap: Record<string, string> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = cleanValue(s.value);
    });

    // Start with defaults
    const result: Record<string, string | boolean> = { ...defaults };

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
      'googleMapsUrl': 'googleMapsLink',      // Old name -> new API name
      'google_maps_url': 'googleMapsLink',    // Alternate old name
      'google_maps_link': 'googleMapsLink',   // New admin field name
      'googleMapsEmbed': 'googleMapsEmbed',
      'google_maps_embed': 'googleMapsEmbed',
      'googleMapsEmbedUrl': 'googleMapsEmbed', // Alternate
      
      // Temporary closure
      'temporarily_closed': 'temporarilyClosed',
      'closed_until_date': 'closedUntilDate',
      'closed_until_time': 'closedUntilTime',
      'closure_reason': 'closureReason',
    };

    // Apply settings from database
    for (const [dbKey, value] of Object.entries(settingsMap)) {
      const mappedKey = keyMappings[dbKey];
      if (mappedKey && value) {
        result[mappedKey] = value;
      }
      // Also store with original key for backwards compatibility
      result[dbKey] = value;
    }

    // Handle JSON address format
    const addressJson = parseAddress(settingsMap['address']);
    if (addressJson) {
      if (addressJson.street) result.address = addressJson.street;
      if (addressJson.city) result.city = addressJson.city;
      if (addressJson.postal) result.postalCode = addressJson.postal;
      if (addressJson.country) result.country = addressJson.country;
    }

    // Check business_address as fallback
    if (settingsMap['business_address']) {
      const bizAddress = cleanValue(settingsMap['business_address']);
      if (!bizAddress.startsWith('{')) {
        result.address = bizAddress;
      }
    }

    // Ensure boolean fields are properly typed
    result.temporarilyClosed = result.temporarilyClosed === 'true' || result.temporarilyClosed === true;
    result.orderingEnabled = result.orderingEnabled === 'true' || result.orderingEnabled === true;
    result.uberEatsEnabled = result.uberEatsEnabled === 'true' || result.uberEatsEnabled === true;
    result.glovoEnabled = result.glovoEnabled === 'true' || result.glovoEnabled === true;

    // Also provide googleMapsUrl for backwards compatibility with frontend
    if (result.googleMapsLink && !result.googleMapsUrl) {
      result.googleMapsUrl = result.googleMapsLink as string;
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch public settings:', error);
    return NextResponse.json(defaults);
  }
}
