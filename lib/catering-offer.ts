// ============================================
// FILE: lib/catering-offer.ts
// The catering "table" offer (Christmas table): price per person, group size,
// discount code and the "from" prices of the other offers.
// Everything is a setting with the prefix "catering_offer_", edited in
// Admin > Pages > Catering offer, so prices change without a new build.
// Used by the catering page (to show), and by /api/catering/order (to check).
// ============================================

export interface CateringOffer {
  active: boolean;
  price: number; // per person, VAT included
  min: number;
  max: number;
  name_en: string;
  name_pt: string;
  text_en: string;
  text_pt: string;
  includes_en: string; // one item per line
  includes_pt: string;
  code: string;
  codePercent: number;
  codeActive: boolean;
  codeUntil: string; // YYYY-MM-DD (last day, Lisbon time) or ''
  saladsFrom: number;
  saladBarFrom: number;
}

export const OFFER_KEYS = {
  active: 'catering_offer_active',
  price: 'catering_offer_price',
  min: 'catering_offer_min',
  max: 'catering_offer_max',
  name_en: 'catering_offer_name_en',
  name_pt: 'catering_offer_name_pt',
  text_en: 'catering_offer_text_en',
  text_pt: 'catering_offer_text_pt',
  includes_en: 'catering_offer_includes_en',
  includes_pt: 'catering_offer_includes_pt',
  code: 'catering_offer_code',
  codePercent: 'catering_offer_code_percent',
  codeActive: 'catering_offer_code_active',
  codeUntil: 'catering_offer_code_until',
  saladsFrom: 'catering_offer_salads_from',
  saladBarFrom: 'catering_offer_saladbar_from',
} as const;

export const OFFER_DEFAULTS: CateringOffer = {
  active: true,
  price: 19.5,
  min: 5,
  max: 40,
  name_en: 'Christmas table',
  name_pt: 'Mesa de Natal',
  text_en: 'Salads, starters and sweets for everyone, made fresh the same day. Just tell us how many you are.',
  text_pt: 'Saladas, entradas e doces para todos, feitos no próprio dia. Diga-nos só quantos são.',
  includes_en: 'Big bowls of salad, your choice from our menu\nFalafel Bites\nSuper Hummus with crispy bread\nA sweet bite for everyone',
  includes_pt: 'Grandes taças de salada, à escolha do nosso menu\nFalafel Bites\nSuper Hummus com pão crocante\nUm doce para cada pessoa',
  code: 'NATAL10',
  codePercent: 10,
  codeActive: true,
  codeUntil: '',
  saladsFrom: 11.5,
  saladBarFrom: 11,
};

const num = (v: unknown, fallback: number) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
};
const bool = (v: unknown, fallback: boolean) =>
  v === undefined || v === null || v === '' ? fallback : v === true || v === 'true';
const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() !== '' ? v : fallback);

/** Builds the offer from the settings map; anything missing falls back to the defaults. */
export function offerFromSettings(s: Record<string, unknown>): CateringOffer {
  const d = OFFER_DEFAULTS;
  const min = Math.max(1, Math.round(num(s[OFFER_KEYS.min], d.min)));
  return {
    active: bool(s[OFFER_KEYS.active], d.active),
    price: Math.max(0, num(s[OFFER_KEYS.price], d.price)),
    min,
    max: Math.max(min, Math.round(num(s[OFFER_KEYS.max], d.max))),
    name_en: text(s[OFFER_KEYS.name_en], d.name_en),
    name_pt: text(s[OFFER_KEYS.name_pt], d.name_pt),
    text_en: text(s[OFFER_KEYS.text_en], d.text_en),
    text_pt: text(s[OFFER_KEYS.text_pt], d.text_pt),
    includes_en: text(s[OFFER_KEYS.includes_en], d.includes_en),
    includes_pt: text(s[OFFER_KEYS.includes_pt], d.includes_pt),
    code: typeof s[OFFER_KEYS.code] === 'string' ? (s[OFFER_KEYS.code] as string).trim().toUpperCase() : d.code,
    codePercent: Math.min(100, Math.max(0, num(s[OFFER_KEYS.codePercent], d.codePercent))),
    codeActive: bool(s[OFFER_KEYS.codeActive], d.codeActive),
    codeUntil: typeof s[OFFER_KEYS.codeUntil] === 'string' ? (s[OFFER_KEYS.codeUntil] as string) : d.codeUntil,
    saladsFrom: num(s[OFFER_KEYS.saladsFrom], d.saladsFrom),
    saladBarFrom: num(s[OFFER_KEYS.saladBarFrom], d.saladBarFrom),
  };
}

/** Today's date in Lisbon as YYYY-MM-DD. */
export function lisbonToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(now);
}

/** True while the discount code can be used (switched on, not past its last day). */
export function codeIsLive(offer: CateringOffer, now: Date = new Date()): boolean {
  if (!offer.codeActive || !offer.code || offer.codePercent <= 0) return false;
  if (offer.codeUntil && /^\d{4}-\d{2}-\d{2}$/.test(offer.codeUntil) && lisbonToday(now) > offer.codeUntil) return false;
  return true;
}

/** True when the code typed by the customer matches a live code. */
export function codeMatches(offer: CateringOffer, typed: string | undefined | null, now: Date = new Date()): boolean {
  if (!typed) return false;
  return codeIsLive(offer, now) && typed.trim().toUpperCase() === offer.code;
}

/** Price for a group, in euros rounded to cents. */
export function priceFor(offer: CateringOffer, people: number, codeOk: boolean) {
  const subtotal = Math.round(offer.price * people * 100) / 100;
  const discount = codeOk ? Math.round(subtotal * offer.codePercent) / 100 : 0;
  return { subtotal, discount, total: Math.round((subtotal - discount) * 100) / 100 };
}

/** 19.5 -> "19,50 €" */
export function euro(n: number): string {
  return `${n.toFixed(2).replace('.', ',')} €`;
}
