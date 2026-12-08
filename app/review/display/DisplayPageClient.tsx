// ============================================
// FILE: app/review/display/DisplayPageClient.tsx
// iPad kiosk display — client component
// English only
// Portrait: staff holds iPad / Landscape: iPad on stand
// ============================================

'use client';

import { useState, useEffect } from 'react';

const kale      = '#013036';
const kaleLight = '#024a54';
const yellow    = '#F9AF17';

// ── Y watermark ──────────────────────────────────────────
function YMark({ size = 220, opacity = 0.038 }: { size?: number; opacity?: number }) {
  const h = size * (532 / 343);
  return (
    <svg width={size} height={h} viewBox="0 0 343 532" fill="none" style={{ display: 'block' }}>
      <path d="M 202.79 510.10 C199.38,511.85 196.67,512.00 169.29,511.94 C148.74,511.90 138.53,511.52 136.38,510.69 C131.88,508.97 128.50,505.93 126.10,501.45 C124.02,497.57 124.00,496.81 124.00,423.73 C124.00,363.84 123.74,349.32 122.64,346.69 C121.30,343.48 115.55,335.04 76.52,279.00 C65.61,263.33 54.36,247.12 51.53,243.00 C48.70,238.88 44.29,232.57 41.74,229.00 C27.49,209.02 17.78,193.97 17.05,190.71 C15.94,185.82 17.17,180.77 20.53,176.37 C25.32,170.09 25.98,170.00 66.01,170.00 C99.87,170.00 102.32,170.12 105.92,171.96 C109.14,173.60 113.72,179.64 133.92,208.90 C160.14,246.89 161.23,248.07 170.41,248.72 C179.97,249.40 180.77,248.55 206.09,210.47 C222.52,185.77 229.84,175.61 232.92,173.25 L 237.16 170.00 L 274.93 170.00 C312.46,170.00 312.73,170.01 316.01,172.25 C317.83,173.49 320.21,175.70 321.30,177.18 C323.66,180.36 324.66,188.67 323.20,192.87 C322.20,195.74 315.11,205.84 273.98,263.00 C225.49,330.40 215.18,345.05 214.13,348.05 C213.33,350.35 213.00,372.62 213.00,424.58 C213.00,474.07 212.65,498.78 211.93,500.68 C210.50,504.48 207.27,507.80 202.79,510.10 Z"
        fill="white" fillOpacity={opacity} />
      <path d="M 185.30 142.51 C176.69,144.75 159.03,144.45 151.50,141.93 C128.82,134.34 113.38,117.58 108.39,95.13 C106.32,85.87 106.96,72.37 109.90,62.98 C115.18,46.09 129.87,30.43 146.18,24.28 C156.41,20.43 158.72,20.00 169.07,20.00 C187.84,20.00 200.33,25.23 213.84,38.75 C223.23,48.15 227.64,56.13 230.58,69.05 C233.71,82.81 230.87,101.14 223.75,113.13 C215.36,127.27 200.63,138.52 185.30,142.51 Z"
        fill="white" fillOpacity={opacity * 1.5} />
    </svg>
  );
}

// ── Y logo (header) ──────────────────────────────────────
function YLogo({ width = 32 }: { width?: number }) {
  const h = width * (532 / 343);
  return (
    <svg width={width} height={h} viewBox="0 0 343 532" fill="none">
      <path d="M 202.79 510.10 C199.38,511.85 196.67,512.00 169.29,511.94 C148.74,511.90 138.53,511.52 136.38,510.69 C131.88,508.97 128.50,505.93 126.10,501.45 C124.02,497.57 124.00,496.81 124.00,423.73 C124.00,363.84 123.74,349.32 122.64,346.69 C121.30,343.48 115.55,335.04 76.52,279.00 C65.61,263.33 54.36,247.12 51.53,243.00 C48.70,238.88 44.29,232.57 41.74,229.00 C27.49,209.02 17.78,193.97 17.05,190.71 C15.94,185.82 17.17,180.77 20.53,176.37 C25.32,170.09 25.98,170.00 66.01,170.00 C99.87,170.00 102.32,170.12 105.92,171.96 C109.14,173.60 113.72,179.64 133.92,208.90 C160.14,246.89 161.23,248.07 170.41,248.72 C179.97,249.40 180.77,248.55 206.09,210.47 C222.52,185.77 229.84,175.61 232.92,173.25 L 237.16 170.00 L 274.93 170.00 C312.46,170.00 312.73,170.01 316.01,172.25 C317.83,173.49 320.21,175.70 321.30,177.18 C323.66,180.36 324.66,188.67 323.20,192.87 C322.20,195.74 315.11,205.84 273.98,263.00 C225.49,330.40 215.18,345.05 214.13,348.05 C213.33,350.35 213.00,372.62 213.00,424.58 C213.00,474.07 212.65,498.78 211.93,500.68 C210.50,504.48 207.27,507.80 202.79,510.10 Z" fill="white" />
      <path d="M 185.30 142.51 C176.69,144.75 159.03,144.45 151.50,141.93 C128.82,134.34 113.38,117.58 108.39,95.13 C106.32,85.87 106.96,72.37 109.90,62.98 C115.18,46.09 129.87,30.43 146.18,24.28 C156.41,20.43 158.72,20.00 169.07,20.00 C187.84,20.00 200.33,25.23 213.84,38.75 C223.23,48.15 227.64,56.13 230.58,69.05 C233.71,82.81 230.87,101.14 223.75,113.13 C215.36,127.27 200.63,138.52 185.30,142.51 Z" fill="#F9AF17" />
    </svg>
  );
}

// ── Y logo for QR overlay ────────────────────────────────
function YLogoQR({ size = 36 }: { size?: number }) {
  const h = size * (532 / 343);
  return (
    <svg width={size} height={h} viewBox="0 0 343 532" fill="none">
      <path d="M 202.79 510.10 C199.38,511.85 196.67,512.00 169.29,511.94 C148.74,511.90 138.53,511.52 136.38,510.69 C131.88,508.97 128.50,505.93 126.10,501.45 C124.02,497.57 124.00,496.81 124.00,423.73 C124.00,363.84 123.74,349.32 122.64,346.69 C121.30,343.48 115.55,335.04 76.52,279.00 C65.61,263.33 54.36,247.12 51.53,243.00 C48.70,238.88 44.29,232.57 41.74,229.00 C27.49,209.02 17.78,193.97 17.05,190.71 C15.94,185.82 17.17,180.77 20.53,176.37 C25.32,170.09 25.98,170.00 66.01,170.00 C99.87,170.00 102.32,170.12 105.92,171.96 C109.14,173.60 113.72,179.64 133.92,208.90 C160.14,246.89 161.23,248.07 170.41,248.72 C179.97,249.40 180.77,248.55 206.09,210.47 C222.52,185.77 229.84,175.61 232.92,173.25 L 237.16 170.00 L 274.93 170.00 C312.46,170.00 312.73,170.01 316.01,172.25 C317.83,173.49 320.21,175.70 321.30,177.18 C323.66,180.36 324.66,188.67 323.20,192.87 C322.20,195.74 315.11,205.84 273.98,263.00 C225.49,330.40 215.18,345.05 214.13,348.05 C213.33,350.35 213.00,372.62 213.00,424.58 C213.00,474.07 212.65,498.78 211.93,500.68 C210.50,504.48 207.27,507.80 202.79,510.10 Z" fill={kale} />
      <path d="M 185.30 142.51 C176.69,144.75 159.03,144.45 151.50,141.93 C128.82,134.34 113.38,117.58 108.39,95.13 C106.32,85.87 106.96,72.37 109.90,62.98 C115.18,46.09 129.87,30.43 146.18,24.28 C156.41,20.43 158.72,20.00 169.07,20.00 C187.84,20.00 200.33,25.23 213.84,38.75 C223.23,48.15 227.64,56.13 230.58,69.05 C233.71,82.81 230.87,101.14 223.75,113.13 C215.36,127.27 200.63,138.52 185.30,142.51 Z" fill={yellow} />
    </svg>
  );
}

// ── Stars ────────────────────────────────────────────────
function Stars({ size = 20 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', gap: 5, justifyContent: 'flex-start' }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ color: yellow, fontSize: size, lineHeight: 1 }}>★</span>
      ))}
    </div>
  );
}

// ── Animated NFC arrows ──────────────────────────────────
function NFCArrows({ tick }: { tick: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
      {[0, 1, 2].map((i) => {
        const reverse = 2 - i;
        return (
          <span
            key={i}
            style={{
              color: yellow,
              fontSize: 18,
              lineHeight: 1.1,
              opacity: tick === reverse ? 1 : tick === (reverse + 1) % 3 ? 0.35 : 0.09,
              transition: 'opacity 0.3s',
            }}
          >
            ▲
          </span>
        );
      })}
    </div>
  );
}

// ── QR code with Y logo overlaid in center ───────────────
function QRWithLogo({ url, size = 180 }: { url: string; size?: number }) {
  const encoded = encodeURIComponent(url);
  const px      = size * 2; // 2x retina
  const logoSize = Math.round(size * 0.18);
  const bgSize   = Math.round(logoSize * 1.5);

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://api.qrserver.com/v1/create-qr-code/?size=${px}x${px}&data=${encoded}&bgcolor=ffffff&color=013036&margin=8&qzone=1&ecc=H`}
        alt="QR code"
        width={size}
        height={size}
        style={{ display: 'block', borderRadius: 4 }}
      />
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: bgSize, height: bgSize,
        background: 'white', borderRadius: 6,
      }} />
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <YLogoQR size={logoSize} />
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────
export default function DisplayPageClient({
  reviewUrl,
  showNfc,
}: {
  reviewUrl: string;
  showNfc: boolean;
}) {
  const [tick, setTick]           = useState(0);
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    const check = () => setIsLandscape(window.innerWidth > window.innerHeight);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTick((x) => (x + 1) % 3), 650);
    return () => clearInterval(id);
  }, []);

  const bgStyle = {
    width: '100%',
    height: '100dvh',
    background: `linear-gradient(168deg, ${kale} 0%, ${kaleLight} 100%)`,
    display: 'flex',
    flexDirection: 'column' as const,
    position: 'relative' as const,
    overflow: 'hidden',
    fontFamily: 'Georgia, serif',
    userSelect: 'none' as const,
  };

  // ── LANDSCAPE ──────────────────────────────────────────
  if (isLandscape) {
    return (
      <div style={bgStyle}>
        <div style={{ position: 'absolute', top: -80, right: -60, transform: 'rotate(10deg)', pointerEvents: 'none', zIndex: 0 }}>
          <YMark size={300} opacity={0.036} />
        </div>
        <div style={{ position: 'absolute', bottom: -60, left: -40, transform: 'rotate(-16deg)', pointerEvents: 'none', zIndex: 0 }}>
          <YMark size={210} opacity={0.024} />
        </div>

        {/* Header */}
        <div style={{ height: 58, display: 'flex', alignItems: 'center', padding: '0 32px', flexShrink: 0, position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <YLogo width={34} />
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, letterSpacing: '0.13em', fontFamily: 'system-ui', fontWeight: 600 }}>
              THE HAPPY SALAD
            </span>
          </div>
        </div>

        {/* Split layout */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'stretch', padding: '0 40px 24px', position: 'relative', zIndex: 10 }}>

          {/* Left */}
          <div style={{ flex: 1, paddingRight: 28, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h1 style={{ color: 'white', fontSize: 'clamp(24px, 3.8vw, 38px)', fontWeight: 400, lineHeight: 1.2, margin: '0 0 12px', letterSpacing: '-0.03em' }}>
              Enjoyed your meal?
            </h1>
            <p style={{ color: 'rgba(204,227,195,0.65)', fontSize: 'clamp(13px, 1.7vw, 16px)', lineHeight: 1.6, margin: '0 0 18px', fontFamily: 'system-ui' }}>
              We would love your feedback. It only takes 30 seconds.
            </p>
            <Stars size={22} />
          </div>

          {/* Centre connector */}
          <div style={{ width: 52, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, flexShrink: 0, alignSelf: 'stretch', justifyContent: 'center' }}>
            <div style={{ flex: 1, width: 1, background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.1), transparent)', maxHeight: 80 }} />
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.18)' }} />
            <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.08)' }} />
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
            <div style={{ flex: 1, width: 1, background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.08), transparent)', maxHeight: 80 }} />
          </div>

          {/* Right — NFC + QR */}
          <div style={{ width: 240, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: showNfc ? 6 : 10, flexShrink: 0 }}>
            {showNfc && (
              <>
                <div style={{ textAlign: 'center', width: '100%' }}>
                  <NFCArrows tick={tick} />
                  <div style={{ marginTop: 6, background: 'rgba(249,175,23,0.09)', border: '1.5px dashed rgba(249,175,23,0.28)', borderRadius: 9, padding: '6px 18px', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ fontSize: 14 }}>📲</span>
                    <span style={{ color: 'rgba(249,175,23,0.8)', fontSize: 12, fontFamily: 'system-ui', fontWeight: 700, letterSpacing: '0.07em' }}>NFC</span>
                  </div>
                  <p style={{ color: 'rgba(204,227,195,0.65)', fontSize: 12, fontFamily: 'system-ui', margin: '4px 0 0', lineHeight: 1.4 }}>
                    Tap your phone to the top of this iPad
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                  <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: 10, fontFamily: 'system-ui' }}>or</span>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                </div>
              </>
            )}
            <div style={{ background: 'white', borderRadius: 20, padding: 14, boxShadow: '0 16px 50px rgba(0,0,0,0.45)' }}>
              <QRWithLogo url={reviewUrl} size={showNfc ? 140 : 170} />
            </div>
            <span style={{ color: 'rgba(204,227,195,0.4)', fontSize: 10, fontFamily: 'system-ui', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Scan with your camera
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ── PORTRAIT ───────────────────────────────────────────
  return (
    <div style={bgStyle}>
      <div style={{ position: 'absolute', top: -70, right: -70, transform: 'rotate(11deg)', pointerEvents: 'none', zIndex: 0 }}>
        <YMark size={240} opacity={0.038} />
      </div>
      <div style={{ position: 'absolute', bottom: -55, left: -45, transform: 'rotate(-14deg)', pointerEvents: 'none', zIndex: 0 }}>
        <YMark size={170} opacity={0.025} />
      </div>

      {/* Header */}
      <div style={{ padding: '16px 24px 0', display: 'flex', alignItems: 'center', flexShrink: 0, position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <YLogo width={30} />
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, letterSpacing: '0.14em', fontFamily: 'system-ui', fontWeight: 600 }}>
            THE HAPPY SALAD
          </span>
        </div>
      </div>

      {/* NFC — top of screen, pointing up to iPad top edge */}
      {showNfc && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 32px 0', flexShrink: 0, position: 'relative', zIndex: 10 }}>
            <NFCArrows tick={tick} />
            <div style={{ marginTop: 10, marginBottom: 6, background: 'rgba(249,175,23,0.09)', border: '1.5px dashed rgba(249,175,23,0.28)', borderRadius: 10, padding: '8px 22px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16 }}>📲</span>
              <span style={{ color: 'rgba(249,175,23,0.8)', fontSize: 14, fontFamily: 'system-ui', fontWeight: 700, letterSpacing: '0.07em' }}>NFC</span>
            </div>
            <p style={{ color: 'rgba(204,227,195,0.65)', fontSize: 'clamp(13px, 3vw, 16px)', fontFamily: 'system-ui', textAlign: 'center', margin: '6px 0 0', lineHeight: 1.5 }}>
              Tap your phone to the top of this iPad
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 28% 0', flexShrink: 0, position: 'relative', zIndex: 10 }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
            <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: 11, fontFamily: 'system-ui' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
          </div>
        </>
      )}

      {/* Title + subtitle + stars */}
      <div style={{ padding: '22px 32px 0', textAlign: 'center', flexShrink: 0, position: 'relative', zIndex: 10 }}>
        <h1 style={{ color: 'white', fontSize: 'clamp(22px, 5.5vw, 30px)', fontWeight: 400, lineHeight: 1.22, margin: '0 0 10px', letterSpacing: '-0.025em' }}>
          Enjoyed your meal?
        </h1>
        <p style={{ color: 'rgba(204,227,195,0.65)', fontSize: 'clamp(13px, 3vw, 15px)', lineHeight: 1.55, margin: '0 0 16px', fontFamily: 'system-ui' }}>
          We would love your feedback. It only takes 30 seconds.
        </p>
        <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ color: yellow, fontSize: 22, lineHeight: 1 }}>★</span>
          ))}
        </div>
      </div>

      {/* Connector */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '16px 0 0', flexShrink: 0, position: 'relative', zIndex: 10 }}>
        <div style={{ width: 1, height: 22, background: 'linear-gradient(to bottom, rgba(255,255,255,0.15), rgba(255,255,255,0.04))' }} />
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', margin: '2px 0' }} />
      </div>

      {/* QR */}
      <div style={{ flexShrink: 0, position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0 0' }}>
        <div style={{ background: 'white', borderRadius: 20, padding: 16, boxShadow: '0 14px 44px rgba(0,0,0,0.4)' }}>
          <QRWithLogo url={reviewUrl} size={155} />
        </div>
        <span style={{ marginTop: 10, color: 'rgba(204,227,195,0.4)', fontSize: 10, fontFamily: 'system-ui', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Scan with your camera
        </span>
      </div>

      <div style={{ flex: 1 }} />
    </div>
  );
}
