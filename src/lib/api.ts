import { Capacitor } from '@capacitor/core';

const DEFAULT_REMOTE_API_BASE =
  'https://ais-pre-5d2mocbdj5nzkptzvxxwpu-408162370530.asia-southeast1.run.app';

export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const configuredBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();

  if (Capacitor.isNativePlatform()) {
    const base = (configuredBase || DEFAULT_REMOTE_API_BASE).replace(/\/+$/, '');
    return `${base}${normalizedPath}`;
  }

  if (configuredBase) {
    return `${configuredBase.replace(/\/+$/, '')}${normalizedPath}`;
  }

  return normalizedPath;
}
