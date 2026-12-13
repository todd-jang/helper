import type { Locale } from './i18n';

export const DEFAULT_COORDS = {
  lat: 37.5006, // Gangnam-gu, Seoul
  lng: 127.0364,
};

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance in kilometers between two coordinates.
 */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

export function formatDistance(km: number, locale: Locale = 'ko'): string {
  if (locale === 'en') {
    const miles = (km * 0.621371).toFixed(1);
    return `${miles} mi`;
  }
  return `${km.toFixed(1)}km`;
}
