import { cookies } from "next/headers";
import { MapPin, ChevronRight, Shield, GraduationCap } from "lucide-react";
import { Badge } from "@/components/Badge";
import { RatingStars } from "@/components/RatingStars";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import Link from "next/link";
import { orm } from "@/prisma/db";
import { formatCurrency, getTranslations, type Locale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const categoriesByLocale = {
  ko: ["전체", "청소", "수리", "이사", "육아", "어르신", "기타"],
  en: ["All", "Cleaning", "Repair", "Moving", "Childcare", "Senior Care", "Other"],
};

function getHelperBadge(h: { isElderly: boolean; user: { membershipType: string; isPhoneVerified: boolean } }) {
  if (h.isElderly) return "senior" as const;
  if (h.user.membershipType === "PREMIUM") return "premium" as const;
  if (h.user.isPhoneVerified) return "verified" as const;
  return "new" as const;
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get("locale")?.value === "en" ? "en" : "ko";
  const t = getTranslations(locale);
  const categories = categoriesByLocale[locale];

  const profiles = await orm.HelperProfile
    .where({ isActive: true })
    .include("user", (u) =>
      u.select("id", "name", "isPhoneVerified", "membershipType", "isBlocked"),
    )
    .orderBy((h) => h.rating.desc())
    .all();

  const activeProfiles = profiles.filter((p) => !p.user.isBlocked);
  const popularHelpers = activeProfiles.filter((p) => p.isPopular).slice(0, 6);
  const recentHelpers = [...activeProfiles]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white px-4 py-8">
        <h1 className="text-xl font-bold mb-2">{t.heroTitle}</h1>
        <p className="text-blue-100 text-sm mb-4">{t.heroSubtitle}</p>
        <div className="flex items-center gap-2 text-sm text-blue-100 mb-4">
          <MapPin size={16} />
          <span>{t.currentLocation}</span>
        </div>
        <SearchBar placeholder={t.searchPlaceholder} />
      </div>

      {/* AI 과외 서비스 */}
      <section className="px-4 py-4">
        <a
          href="/tutor"
          className="block bg-gradient-to-r from-violet-500 to-purple-600 rounded-2xl p-5 text-white active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-violet-200 font-medium">{t.aiTutorBadge}</p>
              <h2 className="text-lg font-bold mt-1">{t.aiTutorTitle}</h2>
              <p className="text-sm text-violet-100 mt-1">{t.aiTutorDesc}</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <GraduationCap size={24} />
            </div>
          </div>
        </a>
      </section>

      {/* Categories */}
      <div className="px-4 py-3 bg-white">
        <FilterChips categories={categories} selected={categories[0]} />
      </div>

      {/* Warning for non-verified */}
      <div className="mx-4 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <div className="flex items-start gap-2">
          <Shield size={18} className="text-amber-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">{t.freeNoticeTitle}</p>
            <p className="text-xs text-amber-600 mt-1">{t.freeNoticeDesc}</p>
          </div>
        </div>
      </div>

      {/* Popular Helpers */}
      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">{t.popularHelpers}</h2>
          <Link href="/helpers" className="text-sm text-blue-500 flex items-center">
            {t.seeMore} <ChevronRight size={16} />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
          {popularHelpers.map((helper) => (
            <Link
              key={helper.id}
              href={`/helpers/${helper.id}`}
              className="flex-shrink-0 w-48 bg-white rounded-xl p-3 shadow-sm border border-gray-100"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-500 font-medium">{helper.user.name[0]}</span>
                </div>
                <div>
                  <p className="font-medium text-sm">{helper.user.name}</p>
                  <Badge type={getHelperBadge(helper)} size="sm" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-1">{helper.category} · {helper.location}</p>
              <RatingStars rating={helper.rating} count={helper.reviewCount} />
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-bold text-blue-600">
                  {formatCurrency(helper.price, helper.currency, locale)}{t.perHour}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Helpers */}
      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">{t.recentHelpers}</h2>
          <Link href="/helpers" className="text-sm text-blue-500 flex items-center">
            {t.seeMore} <ChevronRight size={16} />
          </Link>
        </div>
        <div className="space-y-3">
          {recentHelpers.map((helper) => (
            <Link
              key={helper.id}
              href={`/helpers/${helper.id}`}
              className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100"
            >
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-gray-500 font-medium text-lg">{helper.user.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium truncate">{helper.user.name}</p>
                  <Badge type={getHelperBadge(helper)} size="sm" />
                </div>
                <p className="text-xs text-gray-500 mb-1">{helper.category} · {helper.location}</p>
                <RatingStars rating={helper.rating} count={helper.reviewCount} />
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-blue-600">
                  {formatCurrency(helper.price, helper.currency, locale)}
                </p>
                <p className="text-xs text-gray-400">{t.perHour}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
