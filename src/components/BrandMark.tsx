import { useState } from 'react';

export const AETHER_LOGO_COLOR =
  'https://lh3.googleusercontent.com/aida/ALJJyrC2_f695CQkw9VYiT2G5fUsmstahTPBV_oyn8kfdnxA4d2-ID9GRvwLezPJ34nUX4C4vXr_LiVf6wD4an0v4bbT-EY-oJV3FdY2mfFlgA_Soj9xbWB6gqlyCChdj8Sois070fdRaztO_LxOwVsoOppP6-dztU3SXFdwxso_jLRmKzjRSVFNtt1EwiHO35UjlXQL63Z2m-XbAbcBuupy1c2GT6uRQ333cFSVqTVrpUj_06hYS9xiUAszaobV';

export const AETHER_LOGO_DARK =
  'https://lh3.googleusercontent.com/aida/ALJJyrC77w8lof5EF1Rw5RpniC-MCVAiLsACncWOIXqXzLQuGV55Ljtgmmp1AMbFd66NiUtjq7hOlNeN4GwSO5t9uvp5UzDLELnoCFsSOZUBwbZ_PutGDe8bXsw_oIRVaUHR24OaHKWr7ozac7H1mn3i9DBior8L1EJFTVUNsT3NUDpYPZc746lhmZAP_Vk_sCp_Sp7W6_UkTXEhwIHk7ClT9yI2etEq212ohFEG9-jjy2M87rzehmnbSYxGZ_KW';

export const AETHER_LOGO_WHITE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAbmESjzH81pRG_DJjEksMJ7X8jRo9exgwnWj_BAuilo8e3qGc4KZQnv9faizaxcKqcHZvvRVssrrcnrYBTyXZRHHJ3qFIbO9wekhZ0uW9QQ7EcaZ_0FdBwDXlX_SlyjRW3sTd6RrXHAFdWk8ZZqUlwVPFP_uL2YPzOIEQmWifa6N6zKFt3PRF2P7Ql-jhzrJSR5YLBniaPt9eD6ulqxzXF0OP8uYaczPU2iIL3YJ-uECAS3pl06FisY6g';

interface BrandMarkProps {
  variant: 'color' | 'dark' | 'white';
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
    variant === 'color'
      ? AETHER_LOGO_COLOR
      : variant === 'white'
      ? AETHER_LOGO_WHITE
      : AETHER_LOGO_DARK;

  const blendClass =
    variant === 'white'
      ? 'mix-blend-screen'
      : 'mix-blend-multiply dark:mix-blend-normal';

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
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0 ${blendClass}`}
    />
  );
}
