'use client';

import { useState } from 'react';
import Image from 'next/image';

interface IconDisplayProps {
  icon: string | null | undefined;
  alt: string;
  size?: number;
  className?: string;
}

/**
 * Smart icon component that handles:
 * - Emojis (renders as text)
 * - SVG/image paths (renders with Next/Image)
 * - Error fallback (hides if image fails to load)
 * - Null/undefined (renders nothing)
 */
export default function IconDisplay({ 
  icon, 
  alt, 
  size = 20, 
  className = '' 
}: IconDisplayProps) {
  const [hasError, setHasError] = useState(false);

  // No icon provided
  if (!icon) {
    return null;
  }

  // If image failed to load, hide it
  if (hasError) {
    return null;
  }

  // Check if it's an emoji
  // Emojis: don't start with '/' or 'http', and are typically short
  // Also check for common emoji patterns
  const isPath = icon.startsWith('/') || icon.startsWith('http');
  const isEmoji = !isPath && (
    // Check for emoji unicode patterns
    /\p{Emoji}/u.test(icon) ||
    // Very short strings that aren't paths are likely emojis
    icon.length <= 4
  );

  // Render emoji as text
  if (isEmoji) {
    return (
      <span 
        className={`inline-flex items-center justify-center ${className}`}
        style={{ fontSize: size * 0.8 }}
        title={alt}
      >
        {icon}
      </span>
    );
  }

  // Render as image
  return (
    <div 
      className={`relative ${className}`} 
      style={{ width: size, height: size }}
      title={alt}
    >
      <Image
        src={icon}
        alt={alt}
        fill
        className="object-contain"
        onError={() => setHasError(true)}
        unoptimized={icon.endsWith('.svg')} // SVGs don't need optimization
      />
    </div>
  );
}
