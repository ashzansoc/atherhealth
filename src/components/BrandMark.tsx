import { useState } from 'react';

export const AETHER_LOGO_COLOR = '/aether-color.png';
export const AETHER_LOGO_DARK = '/aether-dark.png';
export const AETHER_LOGO_WHITE = '/aether-white.png';
export const AETHER_LOGO_AI = '/aether-color.png';

interface BrandMarkProps {
  variant: 'color' | 'dark' | 'white' | 'ai';
  alt?: string;
  className?: string;
}

export function BrandMark({
  variant,
  alt = 'AetherHealth mark',
  className = 'w-6 h-6',
}: BrandMarkProps) {
  const [failed, setFailed] = useState(false);

  const src =
    variant === 'white'
      ? AETHER_LOGO_WHITE
      : variant === 'dark'
      ? AETHER_LOGO_DARK
      : AETHER_LOGO_COLOR;

  const blendClass =
    variant === 'white'
      ? 'mix-blend-screen'
      : variant === 'dark'
      ? 'mix-blend-multiply dark:invert dark:mix-blend-screen'
      : 'mix-blend-multiply dark:mix-blend-normal dark:rounded-full dark:bg-white/95 dark:p-0.5';

  if (failed) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-label={alt}
        className={`${className} shrink-0`}
        fill="none"
      >
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          fill={variant === 'white' ? '#FFFFFF' : variant === 'dark' ? '#111827' : '#2563EB'}
        />
      </svg>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0 ${blendClass}`}
    />
  );
}
