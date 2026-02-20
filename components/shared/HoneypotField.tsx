/**
 * Honeypot hidden field for spam protection
 * Location: components/shared/HoneypotField.tsx
 * 
 * Renders a visually hidden input that bots auto-fill but real users never see.
 * The field name is "website" to lure bots into filling it.
 * 
 * Usage:
 *   import HoneypotField from '@/components/shared/HoneypotField';
 *   <HoneypotField value={honeypot} onChange={setHoneypot} />
 */

'use client';

interface HoneypotFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function HoneypotField({ value, onChange }: HoneypotFieldProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '-9999px',
        top: '-9999px',
        width: 0,
        height: 0,
        overflow: 'hidden',
        opacity: 0,
        pointerEvents: 'none',
      }}
    >
      <label htmlFor="form-website">Website</label>
      <input
        type="text"
        id="form-website"
        name="website"
        autoComplete="off"
        tabIndex={-1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
