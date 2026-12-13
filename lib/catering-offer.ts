// ============================================
// FILE: lib/catering-offer.ts
// The catering "table" offer (full table): price per person, group size,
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
  heroBadge_en: string;
  heroBadge_pt: string;
  heroTitle_en: string;
  heroTitle_pt: string;
  heroText_en: string;
  heroText_pt: string;
  code: string;
  codePercent: number;
  codeActive: boolean;
  codeUntil: string; // YYYY-MM-DD (last day, Lisbon time) or ''
  saladsFrom: number; // lowest price per person for a salad, also what the party table includes
  saladDiscount: number; // % off the menu price for a salad ordered for a group
  saladBarFrom: number;
  extraFalafel: number; // Falafel Bites tray (starter for 6)
  extraHummus: number; // Super Hummus to share
  extraSweets: number; // 12 sweet bites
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
  heroBadge_en: 'catering_offer_hero_badge_en',
  heroBadge_pt: 'catering_offer_hero_badge_pt',
  heroTitle_en: 'catering_offer_hero_title_en',
  heroTitle_pt: 'catering_offer_hero_title_pt',
  heroText_en: 'catering_offer_hero_text_en',
  heroText_pt: 'catering_offer_hero_text_pt',
  code: 'catering_offer_code',
  codePercent: 'catering_offer_code_percent',
  codeActive: 'catering_offer_code_active',
  codeUntil: 'catering_offer_code_until',
  saladsFrom: 'catering_offer_salads_from',
  saladDiscount: 'catering_offer_salad_discount',
  saladBarFrom: 'catering_offer_saladbar_from',
  extraFalafel: 'catering_offer_extra_falafel',
  extraHummus: 'catering_offer_extra_hummus',
  extraSweets: 'catering_offer_extra_sweets',
} as const;

export const OFFER_DEFAULTS: CateringOffer = {
  active: true,
  price: 19.5,
  min: 5,
  max: 40,
  name_en: 'Full table',
  name_pt: 'Mesa completa',
  text_en: 'Salads, Falafel Bites, Super Hummus and a sweet bite for everyone. A full table, sorted.',
  text_pt: 'Saladas, Falafel Bites, Super Hummus e um doce para cada pessoa. Uma mesa completa, sem preocupações.',
  heroBadge_en: 'Christmas orders are open',
  heroBadge_pt: 'Encomendas de Natal abertas',
  heroTitle_en: 'Christmas is better shared.',
  heroTitle_pt: 'O Natal sabe melhor partilhado.',
  heroText_en: 'Big salad bowls, starters and sweets for your table, made the same day in Lisbon.',
  heroText_pt: 'Grandes taças de salada, entradas e doces para a sua mesa, feitos no próprio dia em Lisboa.',
  code: 'NATAL10',
  codePercent: 10,
  codeActive: true,
  codeUntil: '',
  saladsFrom: 11.5,
  saladDiscount: 15,
  saladBarFrom: 11,
  extraFalafel: 19.9,
  extraHummus: 21.9,
  extraSweets: 23.9,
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
    heroBadge_en: text(s[OFFER_KEYS.heroBadge_en], d.heroBadge_en),
    heroBadge_pt: text(s[OFFER_KEYS.heroBadge_pt], d.heroBadge_pt),
    heroTitle_en: text(s[OFFER_KEYS.heroTitle_en], d.heroTitle_en),
    heroTitle_pt: text(s[OFFER_KEYS.heroTitle_pt], d.heroTitle_pt),
    heroText_en: text(s[OFFER_KEYS.heroText_en], d.heroText_en),
    heroText_pt: text(s[OFFER_KEYS.heroText_pt], d.heroText_pt),
    code: typeof s[OFFER_KEYS.code] === 'string' ? (s[OFFER_KEYS.code] as string).trim().toUpperCase() : d.code,
    codePercent: Math.min(100, Math.max(0, num(s[OFFER_KEYS.codePercent], d.codePercent))),
    codeActive: bool(s[OFFER_KEYS.codeActive], d.codeActive),
    codeUntil: typeof s[OFFER_KEYS.codeUntil] === 'string' ? (s[OFFER_KEYS.codeUntil] as string) : d.codeUntil,
    saladsFrom: num(s[OFFER_KEYS.saladsFrom], d.saladsFrom),
    saladDiscount: Math.min(90, Math.max(0, num(s[OFFER_KEYS.saladDiscount], d.saladDiscount))),
    saladBarFrom: num(s[OFFER_KEYS.saladBarFrom], d.saladBarFrom),
    extraFalafel: num(s[OFFER_KEYS.extraFalafel], d.extraFalafel),
    extraHummus: num(s[OFFER_KEYS.extraHummus], d.extraHummus),
    extraSweets: num(s[OFFER_KEYS.extraSweets], d.extraSweets),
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

export type CateringOption = 'party' | 'bowls' | 'bar';
export type CateringExtra = 'falafel' | 'hummus' | 'sweets';
export const EXTRA_KEYS: CateringExtra[] = ['falafel', 'hummus', 'sweets'];

export function extraPrice(offer: CateringOffer, extra: CateringExtra): number {
  return extra === 'falafel' ? offer.extraFalafel : extra === 'hummus' ? offer.extraHummus : offer.extraSweets;
}

/** A salad customers can pick for a group order (from the menu's Salads, without Make Your Own). */
export interface CateringSalad {
  slug: string;
  name_en: string;
  name_pt: string;
  image: string | null;
  menuPrice: number;
  price: number; // per person for a group order
}

/** Menu slug that is never offered for groups (built to order, one by one). */
export const NOT_FOR_GROUPS = ['make-your-own-salad'];

/** Group price per person: menu price less the discount, to the nearest 0,50 €, never below the "from" price. */
export function groupSaladPrice(offer: CateringOffer, menuPrice: number): number {
  const raw = menuPrice * (1 - offer.saladDiscount / 100);
  return Math.max(offer.saladsFrom, Math.round(raw * 2) / 2);
}

/** "MADRE MIA" -> "Madre Mia", "A LA MEXICANA" -> "A la Mexicana" (menu names are stored in capitals). */
function niceName(name: string): string {
  if (name !== name.toUpperCase()) return name;
  return name
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && ['la', 'de', 'do', 'da', 'e'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/** Turns menu rows into the salads offered for groups, with their group price. */
export function toCateringSalads(
  offer: CateringOffer,
  items: { slug: string; name_en: string; name_pt: string; image: string | null; price: number }[],
): CateringSalad[] {
  return items
    .filter((i) => !NOT_FOR_GROUPS.includes(i.slug) && i.price > 0)
    .map((i) => ({
      slug: i.slug,
      name_en: niceName(i.name_en),
      name_pt: niceName(i.name_pt || i.name_en),
      image: i.image,
      menuPrice: i.price,
      price: groupSaladPrice(offer, i.price),
    }));
}

/** How many different salads a group can pick: 2 below 8 people, 3 from 8. */
export function maxSaladsFor(people: number): number {
  return people < 8 ? 2 : 3;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Estimate for an order. Salad bowls: the average of the chosen salads' group
 * prices per person (the bowls are split between them). Party table: its price
 * per person, plus the difference of any dearer salad on its share. The salad
 * bar is quoted by the team (no estimate). Extras are added, and the code takes
 * its % off the whole estimate.
 */
export function estimateFor(
  offer: CateringOffer,
  option: CateringOption,
  people: number,
  extras: CateringExtra[],
  codeOk: boolean,
  saladPrices: number[] = [],
) {
  const avg = saladPrices.length ? saladPrices.reduce((t, v) => t + v, 0) / saladPrices.length : offer.saladsFrom;
  const saladUpPerPerson = Math.max(0, avg - offer.saladsFrom);
  let base = 0;
  let perPerson = 0;
  let saladUp = 0;
  if (option === 'bowls') {
    perPerson = round2(avg);
    base = round2(avg * people);
  } else if (option === 'party') {
    perPerson = round2(offer.price + saladUpPerPerson);
    saladUp = round2(saladUpPerPerson * people);
    base = round2(offer.price * people + saladUp);
  }
  const extrasTotal = round2(extras.reduce((sum, e) => sum + extraPrice(offer, e), 0));
  const subtotal = round2(base + extrasTotal);
  const discount = codeOk ? Math.round(subtotal * offer.codePercent) / 100 : 0;
  return { perPerson, base, saladUp, extrasTotal, subtotal, discount, total: round2(subtotal - discount), quoted: option === 'bar' };
}

/** 19.5 -> "19,50 €" */
export function euro(n: number): string {
  return `${n.toFixed(2).replace('.', ',')} €`;
}

// ============================================
// Who is emailed about catering orders (kept out of the offer, which goes to the browser)
// ============================================
export const CATERING_NOTIFY_KEY = 'catering_notify_emails';
export const CATERING_NOTIFY_DEFAULT = ['anthony@thehappysalad.com', 'catering@thehappysalad.com'];

/** "a@x.com, b@y.com" (or a JSON list) -> valid, unique, lower-case addresses. */
export function parseEmailList(raw: unknown): string[] {
  let parts: string[] = [];
  if (Array.isArray(raw)) parts = raw.map(String);
  else if (typeof raw === 'string') parts = raw.split(/[,;\s]+/);
  const ok = parts
    .map((e) => e.trim().toLowerCase())
    .filter((e) => /^[^\s@<>",]+@[^\s@<>",]+\.[a-z]{2,}$/.test(e));
  return Array.from(new Set(ok));
}

const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const DAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** "2026-12-16 13:00" -> "Qua 16 Dez, 13:00" (anything else is returned as it is). */
export function niceEventDate(value: string | null | undefined): string {
  if (!value) return '';
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}:\d{2}))?/);
  if (!m) return value;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const day = `${DAYS_PT[d.getUTCDay()]} ${+m[3]} ${MONTHS_PT[+m[2] - 1]}`;
  return m[4] ? `${day}, ${m[4]}` : day;
}
