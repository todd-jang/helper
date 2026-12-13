'use client';

import { MapPin, Navigation } from 'lucide-react';
import Link from 'next/link';
import { useI18n } from '@/components/I18nProvider';
import { formatDistance } from '@/lib/geo';

export type MapPinHelper = {
  id: number;
  name: string;
  category: string;
  latitude: number | null;
  longitude: number | null;
  distanceKm: number;
  price: number;
};

export function HelperMap({
  helpers,
  centerLat,
  centerLng,
  radiusKm,
  onUseMyLocation,
}: {
  helpers: MapPinHelper[];
  centerLat: number;
  centerLng: number;
  radiusKm: number | null;
  onUseMyLocation: () => void;
}) {
  const { locale } = useI18n();

  // Project lat/lng around center onto percentage (10%..90%)
  const span = radiusKm ? Math.max(radiusKm / 111, 0.02) : 0.12;
  const toPercent = (lat: number | null, lng: number | null, idx: number) => {
    if (lat == null || lng == null) {
      return { x: 25 + ((idx * 23) % 50), y: 25 + ((idx * 19) % 50) };
    }
    const dx = (lng - centerLng) / span;
    const dy = (centerLat - lat) / span;
    const x = Math.min(88, Math.max(12, 50 + dx * 35));
    const y = Math.min(84, Math.max(16, 50 + dy * 35));
    return { x, y };
  };

  return (
    <div
      data-testid="helper-map"
      className="h-[34vh] bg-gradient-to-br from-sky-50 via-blue-50 to-emerald-50 relative overflow-hidden border-b border-gray-200"
    >
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Radius ring */}
      {radiusKm && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-2 border-dashed border-blue-400/60 bg-blue-400/5 pointer-events-none" />
      )}

      {/* Current user center pin */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
        title={locale === 'en' ? 'Your location' : '현재 위치'}
      >
        <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-md ring-4 ring-blue-500/25" />
      </div>

      {/* Helper pins */}
      {helpers.map((h, idx) => {
        const pos = toPercent(h.latitude, h.longitude, idx);
        return (
          <Link
            key={h.id}
            href={`/helpers/${h.id}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
          >
            <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-md border border-blue-200 text-xs font-medium text-gray-800 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <MapPin size={12} className="text-blue-500 group-hover:text-white flex-shrink-0" />
              <span className="max-w-[72px] truncate">{h.name}</span>
              <span className="text-[10px] opacity-75">{formatDistance(h.distanceKm, locale)}</span>
            </div>
          </Link>
        );
      })}

      {/* Controls overlay */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-30 pointer-events-none">
        <div className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm text-xs text-gray-700 font-medium">
          {locale === 'en'
            ? `${helpers.length} helpers${radiusKm ? ` within ${radiusKm}km` : ''}`
            : `${radiusKm ? `반경 ${radiusKm}km 내 ` : ''}헬퍼 ${helpers.length}명`}
        </div>
        <button
          type="button"
          onClick={onUseMyLocation}
          className="pointer-events-auto flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-200 text-xs font-medium text-blue-600 hover:bg-blue-50"
        >
          <Navigation size={12} />
          <span>{locale === 'en' ? 'My Location' : '내 위치'}</span>
        </button>
      </div>
    </div>
  );
}
