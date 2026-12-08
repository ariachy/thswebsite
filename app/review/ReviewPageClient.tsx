// ============================================
// FILE: app/review/ReviewPageClient.tsx
// Customer mobile review page — client component
// English only
// ============================================

'use client';

import { useState, useEffect } from 'react';

interface ReviewPlatform {
  id: string;
  name: string;
  url: string;
  icon: string | null;
  color: string;
  description_en: string;
}

// ── Shuffle message with fade ────────────────────────────
function ShuffleMessage({ messages }: { messages: string[] }) {
  const [idx, setIdx]   = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (messages.length < 2) return;
    const id = setInterval(() => {
      setFade(false);
      setTimeout(() => { setIdx((i) => (i + 1) % messages.length); setFade(true); }, 280);
    }, 3600);
    return () => clearInterval(id);
  }, [messages.length]);

  if (!messages.length) return null;

  return (
    <p style={{
      color: 'rgba(204,227,195,0.45)',
      fontSize: 12,
      fontFamily: 'system-ui, sans-serif',
      fontStyle: 'italic',
      textAlign: 'center',
      margin: 0,
      opacity: fade ? 1 : 0,
      transition: 'opacity 0.28s ease',
    }}>
      {messages[idx]}
    </p>
  );
}

// ── Y watermark ──────────────────────────────────────────
function YMark({ size = 180, opacity = 0.042 }: { size?: number; opacity?: number }) {
  const h = size * (532 / 343);
  return (
    <svg width={size} height={h} viewBox="0 0 343 532" fill="none" style={{ display: 'block' }}>
      <path
        d="M 202.79 510.10 C199.38,511.85 196.67,512.00 169.29,511.94 C148.74,511.90 138.53,511.52 136.38,510.69 C131.88,508.97 128.50,505.93 126.10,501.45 C124.02,497.57 124.00,496.81 124.00,423.73 C124.00,363.84 123.74,349.32 122.64,346.69 C121.30,343.48 115.55,335.04 76.52,279.00 C65.61,263.33 54.36,247.12 51.53,243.00 C48.70,238.88 44.29,232.57 41.74,229.00 C27.49,209.02 17.78,193.97 17.05,190.71 C15.94,185.82 17.17,180.77 20.53,176.37 C25.32,170.09 25.98,170.00 66.01,170.00 C99.87,170.00 102.32,170.12 105.92,171.96 C109.14,173.60 113.72,179.64 133.92,208.90 C160.14,246.89 161.23,248.07 170.41,248.72 C179.97,249.40 180.77,248.55 206.09,210.47 C222.52,185.77 229.84,175.61 232.92,173.25 L 237.16 170.00 L 274.93 170.00 C312.46,170.00 312.73,170.01 316.01,172.25 C317.83,173.49 320.21,175.70 321.30,177.18 C323.66,180.36 324.66,188.67 323.20,192.87 C322.20,195.74 315.11,205.84 273.98,263.00 C225.49,330.40 215.18,345.05 214.13,348.05 C213.33,350.35 213.00,372.62 213.00,424.58 C213.00,474.07 212.65,498.78 211.93,500.68 C210.50,504.48 207.27,507.80 202.79,510.10 Z"
        fill="white" fillOpacity={opacity}
      />
      <path
        d="M 185.30 142.51 C176.69,144.75 159.03,144.45 151.50,141.93 C128.82,134.34 113.38,117.58 108.39,95.13 C106.32,85.87 106.96,72.37 109.90,62.98 C115.18,46.09 129.87,30.43 146.18,24.28 C156.41,20.43 158.72,20.00 169.07,20.00 C187.84,20.00 200.33,25.23 213.84,38.75 C223.23,48.15 227.64,56.13 230.58,69.05 C233.71,82.81 230.87,101.14 223.75,113.13 C215.36,127.27 200.63,138.52 185.30,142.51 Z"
        fill="white" fillOpacity={opacity * 1.5}
      />
    </svg>
  );
}

// ── Main component ───────────────────────────────────────
export default function ReviewPageClient({
  initialPlatforms,
  shuffleMessages,
  businessName,
  city,
}: {
  initialPlatforms: ReviewPlatform[];
  shuffleMessages: string[];
  businessName: string;
  city: string;
}) {
  const hasPlatforms = initialPlatforms.length > 0;
  const footerLabel  = city ? `${businessName} · ${city}` : businessName;

  return (
    <div style={{
      minHeight: '100dvh',
      background: 'linear-gradient(162deg, #013036 0%, #024a54 55%, #025a65 100%)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: 'Georgia, serif',
    }}>
      {/* Watermarks */}
      <div style={{ position: 'absolute', top: -55, right: -60, transform: 'rotate(13deg)', pointerEvents: 'none', zIndex: 0 }}>
        <YMark size={190} opacity={0.042} />
      </div>
      <div style={{ position: 'absolute', bottom: -45, left: -35, transform: 'rotate(-17deg)', pointerEvents: 'none', zIndex: 0 }}>
        <YMark size={130} opacity={0.026} />
      </div>

      {/* Header */}
      <div style={{ padding: '12px 20px 0', display: 'flex', alignItems: 'center', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <svg width="18" height={18 * (532 / 343)} viewBox="0 0 343 532" fill="none">
            <path d="M 202.79 510.10 C199.38,511.85 196.67,512.00 169.29,511.94 C148.74,511.90 138.53,511.52 136.38,510.69 C131.88,508.97 128.50,505.93 126.10,501.45 C124.02,497.57 124.00,496.81 124.00,423.73 C124.00,363.84 123.74,349.32 122.64,346.69 C121.30,343.48 115.55,335.04 76.52,279.00 C65.61,263.33 54.36,247.12 51.53,243.00 C48.70,238.88 44.29,232.57 41.74,229.00 C27.49,209.02 17.78,193.97 17.05,190.71 C15.94,185.82 17.17,180.77 20.53,176.37 C25.32,170.09 25.98,170.00 66.01,170.00 C99.87,170.00 102.32,170.12 105.92,171.96 C109.14,173.60 113.72,179.64 133.92,208.90 C160.14,246.89 161.23,248.07 170.41,248.72 C179.97,249.40 180.77,248.55 206.09,210.47 C222.52,185.77 229.84,175.61 232.92,173.25 L 237.16 170.00 L 274.93 170.00 C312.46,170.00 312.73,170.01 316.01,172.25 C317.83,173.49 320.21,175.70 321.30,177.18 C323.66,180.36 324.66,188.67 323.20,192.87 C322.20,195.74 315.11,205.84 273.98,263.00 C225.49,330.40 215.18,345.05 214.13,348.05 C213.33,350.35 213.00,372.62 213.00,424.58 C213.00,474.07 212.65,498.78 211.93,500.68 C210.50,504.48 207.27,507.80 202.79,510.10 Z" fill="white" />
            <path d="M 185.30 142.51 C176.69,144.75 159.03,144.45 151.50,141.93 C128.82,134.34 113.38,117.58 108.39,95.13 C106.32,85.87 106.96,72.37 109.90,62.98 C115.18,46.09 129.87,30.43 146.18,24.28 C156.41,20.43 158.72,20.00 169.07,20.00 C187.84,20.00 200.33,25.23 213.84,38.75 C223.23,48.15 227.64,56.13 230.58,69.05 C233.71,82.81 230.87,101.14 223.75,113.13 C215.36,127.27 200.63,138.52 185.30,142.51 Z" fill="#F9AF17" />
          </svg>
          <span style={{ color: 'rgba(255,255,255,0.32)', fontSize: 9, letterSpacing: '0.13em', fontFamily: 'system-ui', fontWeight: 600 }}>
            {businessName.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Stars */}
      <div style={{ padding: '28px 24px 0', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ color: '#F9AF17', fontSize: 16, lineHeight: 1 }}>★</span>
          ))}
        </div>
      </div>

      {/* Headline */}
      <div style={{ padding: '12px 28px 0', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <h1 style={{ color: 'white', fontSize: 20, fontWeight: 400, lineHeight: 1.28, margin: 0, letterSpacing: '-0.02em' }}>
          Thank you for dining with us
        </h1>
      </div>

      {/* Subtitle */}
      <div style={{ padding: '10px 28px 0', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <p style={{ color: 'rgba(204,227,195,0.7)', fontSize: 13, lineHeight: 1.6, margin: 0, fontFamily: 'system-ui, sans-serif' }}>
          Your experience means the world to us. We would love to hear how we did.
        </p>
      </div>

      {/* Divider */}
      <div style={{ margin: '22px 28px 0', height: 1, background: 'rgba(255,255,255,0.08)', position: 'relative', zIndex: 10 }} />

      {/* Review label */}
      <div style={{ padding: '14px 28px 0', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <span style={{ color: 'rgba(255,255,255,0.28)', fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '0.14em', fontFamily: 'system-ui' }}>
          leave us a review
        </span>
      </div>

      {/* Platform buttons */}
      <div style={{ padding: '12px 18px 0', position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {hasPlatforms ? (
          initialPlatforms.map((platform) => (
            <a
              key={platform.id}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: 'white',
                borderRadius: 14,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 13,
                boxShadow: '0 8px 28px rgba(0,0,0,0.26)',
                textDecoration: 'none',
              }}
            >
              <div style={{
                width: 42,
                height: 42,
                background: platform.color || '#013036',
                borderRadius: 11,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: 18,
                fontWeight: 900,
                color: 'white',
                fontFamily: 'system-ui',
              }}>
                {platform.icon || platform.name[0]}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontWeight: 700, color: '#013036', fontSize: 14, fontFamily: 'system-ui', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {platform.name}
                </div>
                <div style={{ color: '#aaa', fontSize: 11.5, marginTop: 2, fontFamily: 'system-ui', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {platform.description_en}
                </div>
              </div>
              <div style={{ width: 32, height: 32, background: '#013036', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F9AF17', fontSize: 14, flexShrink: 0 }}>
                →
              </div>
            </a>
          ))
        ) : (
          <div style={{ padding: '20px 10px', textAlign: 'center' }}>
            <ShuffleMessage messages={shuffleMessages} />
          </div>
        )}
      </div>

      {/* Shuffle message below platforms */}
      {hasPlatforms && shuffleMessages.length > 0 && (
        <div style={{ padding: '18px 28px 0', textAlign: 'center', position: 'relative', zIndex: 10 }}>
          <ShuffleMessage messages={shuffleMessages} />
        </div>
      )}

      {/* Footer */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0 0 24px', position: 'relative', zIndex: 10 }}>
        <span style={{ color: 'rgba(204,227,195,0.22)', fontSize: 10, fontFamily: 'system-ui', letterSpacing: '0.05em' }}>
          {footerLabel}
        </span>
      </div>
    </div>
  );
}
