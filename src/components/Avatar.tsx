import { useEffect, useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  className?: string;
  fallbackClassName?: string;
}

export function Avatar({
  src,
  alt,
  initials,
  className = 'w-10 h-10',
  fallbackClassName = 'bg-light-primary-container text-light-primary dark:bg-dark-primary-container dark:text-dark-on-primary-container',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} rounded-full flex items-center justify-center font-label text-label-md font-semibold shrink-0 select-none ${fallbackClassName}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-full object-cover shrink-0`}
    />
  );
}
