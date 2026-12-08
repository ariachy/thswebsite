'use client';

import { useEffect } from 'react';
import { Home, RotateCcw, UtensilsCrossed } from 'lucide-react';

// ============================================
// FILE: app/global-error.tsx
// Created: Mar 1, 2026
// Catches unhandled server errors (500s)
// Must be a client component with its own
// <html> and <body> tags
// ============================================

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error for debugging (console.error preserved in production)
    console.error('Global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#013036',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center' }}>
            {/* Animated icon */}
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: 'rgba(249, 175, 23, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
              }}
            >
              <UtensilsCrossed
                style={{ width: '36px', height: '36px', color: '#F9AF17' }}
              />
            </div>

            {/* Error code */}
            <p
              style={{
                color: '#F9AF17',
                fontSize: '0.875rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '0.75rem',
              }}
            >
              500 · Server Error
            </p>

            {/* Headline */}
            <h1
              style={{
                color: '#CCE3C3',
                fontSize: '1.75rem',
                fontWeight: 800,
                lineHeight: 1.3,
                marginBottom: '0.75rem',
              }}
            >
              Something went wrong in our kitchen!
            </h1>

            {/* Subtitle */}
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.55)',
                fontSize: '1rem',
                lineHeight: 1.6,
                marginBottom: '2rem',
              }}
            >
              Our chefs are working on fixing this. Please try again, or head
              back to the homepage.
            </p>

            {/* Buttons */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                onClick={() => reset()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#F9AF17',
                  color: '#013036',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'opacity 0.2s',
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.opacity = '0.9')
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.opacity = '1')
                }
              >
                <RotateCcw style={{ width: '16px', height: '16px' }} />
                Try Again
              </button>

              <a
                href="/en"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  borderRadius: '0.75rem',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    'rgba(255, 255, 255, 0.1)')
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    'rgba(255, 255, 255, 0.06)')
                }
              >
                <Home style={{ width: '16px', height: '16px' }} />
                Go Home
              </a>
            </div>

            {/* Error digest for debugging */}
            {error.digest && (
              <p
                style={{
                  color: 'rgba(255, 255, 255, 0.15)',
                  fontSize: '0.7rem',
                  marginTop: '2rem',
                  fontFamily: 'monospace',
                }}
              >
                Error ID: {error.digest}
              </p>
            )}

            {/* Footer */}
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.12)',
                fontSize: '0.75rem',
                marginTop: '3rem',
              }}
            >
              © {new Date().getFullYear()} The Happy Salad · Crave it ‧ Love it
              ‧ Guilt-free
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}
