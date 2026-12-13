"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { HelperCard } from "@/components/HelperCard";
import { HelperMap } from "@/components/HelperMap";
import { useI18n } from "@/components/I18nProvider";
import { DEFAULT_COORDS } from "@/lib/geo";

const categories = ["전체", "청소", "어르신", "수리", "이사", "육아", "기타"];
const radiusOptions: Array<{ labelKo: string; labelEn: string; value: number | null }> = [
  { labelKo: "전체 거리", labelEn: "Any distance", value: null },
  { labelKo: "1km 이내", labelEn: "Within 1km", value: 1 },
  { labelKo: "3km 이내", labelEn: "Within 3km", value: 3 },
  { labelKo: "5km 이내", labelEn: "Within 5km", value: 5 },
  { labelKo: "10km 이내", labelEn: "Within 10km", value: 10 },
];

type ApiHelper = {
  id: number;
  name: string;
  category: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  price: number;
  currency?: string;
  isVerified: boolean;
  isPremium: boolean;
  isElderly: boolean;
  isPopular: boolean;
  bio: string;
};

function toBadge(h: ApiHelper): "verified" | "premium" | "senior" | "popular" | "new" {
  if (h.isElderly) return "senior";
  if (h.isPremium) return "premium";
  if (h.isVerified) return "verified";
  return "new";
}

export default function HelpersPage() {
  const { locale, t } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [searchQuery, setSearchQuery] = useState("");
  const [coords, setCoords] = useState(DEFAULT_COORDS);
  const [radiusKm, setRadiusKm] = useState<number | null>(null);
  const [helpers, setHelpers] = useState<ApiHelper[]>([]);
  const [loading, setLoading] = useState(true);

  const handleUseMyLocation = () => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          setCoords(DEFAULT_COORDS);
        },
      );
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    params.set("lat", String(coords.lat));
    params.set("lng", String(coords.lng));
    if (radiusKm !== null) params.set("radiusKm", String(radiusKm));
    if (selectedCategory !== "전체") params.set("category", selectedCategory);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    setLoading(true);
    fetch(`/api/helpers?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        setHelpers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [selectedCategory, searchQuery, coords, radiusKm]);

  return (
    <div className="min-h-screen">
      <HelperMap
        helpers={helpers}
        centerLat={coords.lat}
        centerLng={coords.lng}
        radiusKm={radiusKm}
        onUseMyLocation={handleUseMyLocation}
      />

      {/* Filters */}
      <div className="bg-white px-4 py-3 border-b space-y-2">
        <div className="flex items-center gap-2">
          <SearchBar placeholder={t("helpersSearch")} onSearch={setSearchQuery} />
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("전체");
              setSearchQuery("");
              setRadiusKm(null);
            }}
            className="p-2.5 bg-gray-100 rounded-xl"
            title="Reset"
          >
            <SlidersHorizontal size={18} className="text-gray-600" />
          </button>
        </div>
        <FilterChips categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
        <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
          {radiusOptions.map((opt) => (
            <button
              key={opt.labelKo}
              type="button"
              onClick={() => setRadiusKm(opt.value)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                radiusKm === opt.value
                  ? "bg-blue-50 border-blue-500 text-blue-600"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {locale === "en" ? opt.labelEn : opt.labelKo}
            </button>
          ))}
        </div>
      </div>

      {/* Helper List */}
      <div className="px-4 py-4 space-y-3">
        <p className="text-sm text-gray-500">
          {loading
            ? t("loading")
            : locale === "en"
              ? `${helpers.length}${t("helpersTotal")}`
              : `총 ${helpers.length}${t("helpersTotal")}`}
        </p>
        {!loading && helpers.length === 0 && (
          <div className="bg-white rounded-xl p-6 text-center text-sm text-gray-500">
            {t("helpersEmpty")}
          </div>
        )}
        {helpers.map((helper) => (
          <HelperCard
            key={helper.id}
            id={String(helper.id)}
            name={helper.name}
            category={`${helper.category} · ${helper.location}`}
            rating={helper.rating}
            reviews={helper.reviewCount}
            price={helper.price}
            distance={helper.distanceKm}
            badge={toBadge(helper)}
          />
        ))}
      </div>
    </div>
  );
}
