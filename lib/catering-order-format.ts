// ============================================
// FILE: lib/catering-order-format.ts
// One catering order, described once. The order API builds an OrderInfo; from it
// come the lines saved with the request (English, one "Label: value" per line, so
// Admin > Catering orders can read them back into sections) and the team email
// (Portuguese, in lib/email.ts). Safe to import in the browser.
// ============================================

import { euro } from '@/lib/catering-offer';

export interface OrderInfo {
  option: 'party' | 'bowls' | 'bar';
  optionName_pt: string;
  optionName_en: string;
  people: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM or ''
  fulfilment: 'pickup' | 'delivery';
  address: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  nif: string;
  note: string;
  locale: string;
  salads: { name: string; price: number }[];
  extras: { name_pt: string; name_en: string; price: number }[];
  partyPrice: number; // per person, full table
  perPerson: number; // salad bowls: average of the salads
  base: number; // table or bowls before extras
  saladUp: number; // full table: dearer salads on their share
  saladBarFrom: number;
  code: { typed: string; ok: boolean; code: string; percent: number; discount: number };
  total: number;
  quoted: boolean; // salad bar: price sent by the team
}

export const INCLUDED_PT = 'Falafel Bites, Super Hummus com pão crocante e um doce para cada pessoa';
export const INCLUDED_EN = 'Falafel Bites, Super Hummus with crispy bread and a sweet bite for each person';

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Price lines in either language: [label, amount] (amount already formatted). */
export function priceLines(info: OrderInfo, lang: 'pt' | 'en'): [string, string][] {
  const pt = lang === 'pt';
  const out: [string, string][] = [];
  if (info.option === 'party') {
    out.push([`${pt ? info.optionName_pt : info.optionName_en}: ${info.people} × ${euro(info.partyPrice)}`, euro(round2(info.partyPrice * info.people))]);
    if (info.saladUp > 0) out.push([pt ? 'Saladas mais caras (na sua parte)' : 'Dearer salads (on their share)', `+${euro(info.saladUp)}`]);
  } else if (info.option === 'bowls') {
    out.push([`${pt ? 'Saladas' : 'Salads'}: ${info.people} × ${euro(info.perPerson)}`, euro(info.base)]);
  } else {
    out.push([pt ? 'Salad bar' : 'Salad bar', pt ? `a orçamentar (desde ${euro(info.saladBarFrom)}/pessoa)` : `to quote (from ${euro(info.saladBarFrom)} pp)`]);
  }
  for (const x of info.extras) out.push([pt ? x.name_pt : x.name_en, euro(x.price)]);
  if (info.code.ok && info.code.discount > 0) {
    out.push([`${pt ? 'Código' : 'Code'} ${info.code.code} (-${info.code.percent}%)`, `-${euro(info.code.discount)}`]);
  }
  return out;
}

/** Text for the total, or '' when there is nothing to total (salad bar without extras). */
export function totalText(info: OrderInfo): string {
  if (info.quoted && info.extras.length === 0) return '';
  return euro(info.total);
}

/** Lines saved with the request (English). */
export function buildOrderLines(info: OrderInfo): string[] {
  const lines: (string | null)[] = [
    `${info.quoted ? 'QUOTE REQUEST' : 'ORDER'}: ${info.optionName_en} for ${info.people} people`,
    `When: ${info.time ? `${info.date} ${info.time}` : info.date}`,
    `Pickup or delivery: ${info.fulfilment === 'delivery' ? 'Delivery and setup' : 'Pickup at the restaurant'}`,
    info.address ? `Address: ${info.address}` : null,
    info.company ? `Company: ${info.company}` : null,
    info.nif ? `NIF: ${info.nif}` : null,
    info.salads.length ? `Salads: ${info.salads.map((s) => `${s.name} (${euro(s.price)} pp)`).join(' | ')}` : null,
    info.option === 'party' ? `Included: ${INCLUDED_EN}` : null,
    info.extras.length ? `Extras: ${info.extras.map((x) => `${x.name_en} (${euro(x.price)})`).join(' | ')}` : null,
    ...priceLines(info, 'en').map(([label, amount]) => `Price line: ${label} = ${amount}`),
    info.code.ok
      ? `Code: ${info.code.code} valid (-${info.code.percent}%)`
      : info.code.typed
        ? `Code: "${info.code.typed}" typed, NOT valid (no discount)`
        : null,
    totalText(info)
      ? `${info.quoted ? 'Extras total' : 'Estimated total'}: ${totalText(info)}${info.fulfilment === 'delivery' ? ' + delivery and setup (to confirm)' : ''}`
      : 'Estimated total: price to quote',
    info.note ? `Note: ${info.note.replace(/\r?\n/g, ' / ')}` : null,
    `Language: ${info.locale.toUpperCase()}`,
  ];
  return lines.filter((l): l is string => !!l);
}

export interface ParsedOrder {
  kind: 'Order' | 'Quote request' | 'Quote form';
  title: string;
  when: string;
  fulfilment: string;
  delivery: boolean;
  address: string;
  company: string;
  nif: string;
  salads: string[];
  included: string;
  extras: string[];
  priceLines: { label: string; amount: string }[];
  code: string;
  codeOk: boolean;
  total: string;
  note: string;
  language: string;
  other: string[]; // anything not recognised (older requests, the old quote form)
}

/** Reads the saved lines back (works for new orders; older requests land in `other`). */
export function parseOrderMessage(message: string | null | undefined): ParsedOrder {
  const p: ParsedOrder = {
    kind: 'Quote form',
    title: '',
    when: '',
    fulfilment: '',
    delivery: false,
    address: '',
    company: '',
    nif: '',
    salads: [],
    included: '',
    extras: [],
    priceLines: [],
    code: '',
    codeOk: false,
    total: '',
    note: '',
    language: '',
    other: [],
  };
  const lines = (message || '').split('\n').map((l) => l.trim()).filter(Boolean);
  lines.forEach((line, i) => {
    const m = line.match(/^([A-Za-z][A-Za-z ]*?):\s*(.*)$/);
    const key = m ? m[1].toLowerCase() : '';
    const value = m ? m[2] : line;
    if (i === 0 && (key === 'order' || key === 'quote request')) {
      p.kind = key === 'order' ? 'Order' : 'Quote request';
      p.title = value;
      return;
    }
    switch (key) {
      case 'when':
        p.when = value;
        break;
      case 'pickup or delivery':
        p.fulfilment = value;
        p.delivery = /delivery/i.test(value);
        break;
      case 'address':
        p.address = value;
        break;
      case 'company':
        p.company = value;
        break;
      case 'nif':
        p.nif = value;
        break;
      case 'salads':
        p.salads = value.split(' | ').filter(Boolean);
        break;
      case 'included':
        p.included = value;
        break;
      case 'extras':
        p.extras = value.split(' | ').filter(Boolean);
        break;
      case 'price line': {
        const at = value.lastIndexOf(' = ');
        p.priceLines.push(at > 0 ? { label: value.slice(0, at), amount: value.slice(at + 3) } : { label: value, amount: '' });
        break;
      }
      case 'code':
        p.code = value;
        p.codeOk = /\bvalid\b/.test(value) && !/NOT valid/.test(value);
        break;
      case 'estimated total':
      case 'extras total':
        p.total = value;
        break;
      case 'note':
        p.note = value;
        break;
      case 'language':
        p.language = value;
        break;
      default:
        p.other.push(line);
    }
  });
  return p;
}

// ============================================
// Notes on a request: a few fixed lines at the top, then the team's own notes
//   Final price: 185,00 €
//   Payment link: https://buy.stripe.com/... | 185,00 € | plink_123
//   Paid online: 16/12/2026, 14:02 | 185,00 €
// ============================================
export interface LeadNotes {
  final: string;
  payment: { url: string; amount: string; id: string } | null;
  paid: string;
  rest: string;
}

export function splitLeadNotes(notes: string | null | undefined): LeadNotes {
  const out: LeadNotes = { final: '', payment: null, paid: '', rest: '' };
  const lines = (notes || '').split(/\r?\n/);
  let i = 0;
  for (; i < lines.length; i++) {
    const line = lines[i];
    let m = line.match(/^Final price: ([0-9]+(?:[.,][0-9]{1,2})?) €\s*$/);
    if (m) {
      out.final = m[1];
      continue;
    }
    m = line.match(/^Payment link: (https:\/\/\S+) \| ([^|]+?) \| (\S+)\s*$/);
    if (m) {
      out.payment = { url: m[1], amount: m[2].trim(), id: m[3] };
      continue;
    }
    m = line.match(/^Paid online: (.+)$/);
    if (m) {
      out.paid = m[1].trim();
      continue;
    }
    break;
  }
  out.rest = lines.slice(i).join('\n').trim();
  return out;
}

export function joinLeadNotes(n: LeadNotes): string {
  const head: string[] = [];
  const final = n.final.trim().replace('.', ',');
  if (final) head.push(`Final price: ${final} €`);
  if (n.payment) head.push(`Payment link: ${n.payment.url} | ${n.payment.amount} | ${n.payment.id}`);
  if (n.paid) head.push(`Paid online: ${n.paid}`);
  return [...head, n.rest.trim()].filter((l, i, all) => l || i < all.length - 1).join('\n').trim();
}

/** "262,62 € + delivery..." or "185,00" -> 262.62 / 185 (0 if none). */
export function firstAmount(text: string | null | undefined): number {
  const m = (text || '').match(/([0-9]+(?:[.,][0-9]{1,2})?)/);
  return m ? parseFloat(m[1].replace(',', '.')) : 0;
}
