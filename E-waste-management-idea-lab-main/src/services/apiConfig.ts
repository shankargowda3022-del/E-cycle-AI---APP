import { Capacitor } from '@capacitor/core';

/**
 * Production backend URL for native Android/iOS builds.
 * Override at build time using VITE_API_BASE_URL in .env / CI.
 * Never defaults to localhost on native platforms.
 */
const PRODUCTION_API_URL = 'https://api.ecycle-ai.org';

export const getApiBaseUrl = (): string => {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '');

  if (configured) {
    return configured;
  }

  // Native Capacitor WebView serves from https://localhost or capacitor://localhost,
  // so relative "/api/..." requests must target the production backend URL.
  if (Capacitor.isNativePlatform()) {
    return PRODUCTION_API_URL;
  }

  // On web, empty string keeps same-origin relative "/api/..." requests working.
  return '';
};

export const apiUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
};
