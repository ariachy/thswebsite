'use client';

import { useEffect, useState } from 'react';

/**
 * Christmas season: 1 December to 3 January (Lisbon time), every year.
 * Checked in the visitor's browser, so it switches on and off by itself
 * without a new build (pages are partly built ahead of time).
 */
export function isFestiveSeason(date: Date = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);
  return month === 12 || (month === 1 && day <= 3);
}

/**
 * Positions as a share of the logo picture, so the hat follows any logo size.
 * - wordmark: logo-dark.png (637 x 82), hat on the yellow dot above the Y.
 * - mark: trademark-*.png (401 x 622), hat on the figure's yellow head.
 * - markSquare: the same figure centred in a square box.
 */
const PLACEMENT = {
  wordmark: { left: '51.4%', top: '-37%', width: '9.2%' },
  mark: { left: '20%', top: '-18%', width: '55%' },
  // the same figure shown with object-contain in a square box (menu page)
  markSquare: { left: '31%', top: '-18%', width: '35%' },
} as const;

/**
 * A small Santa hat drawn over the logo during the Christmas season.
 * Put it inside a `relative` wrapper that holds only the logo image.
 */
export default function FestiveHat({ variant }: { variant: keyof typeof PLACEMENT }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(isFestiveSeason());
  }, []);

  if (!show) return null;

  const place = PLACEMENT[variant];
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 40 34"
      className="pointer-events-none absolute"
      style={{ left: place.left, top: place.top, width: place.width, height: 'auto', transform: 'rotate(-12deg)', overflow: 'visible' }}
    >
      <path
        d="M5 26 C8 14 16 4 28 3 C33 3 37 7 37 11 L33 12 C31 9 29 8 27 9 C30 14 33 20 35 26 Z"
        fill="#C8102E"
      />
      <rect x="3" y="24" width="34" height="8" rx="4" fill="#ffffff" stroke="#dddddd" strokeWidth="1" />
      <circle cx="35" cy="12" r="4.5" fill="#ffffff" stroke="#dddddd" strokeWidth="1" />
    </svg>
  );
}
