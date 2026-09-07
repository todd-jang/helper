import { MapPin, ChevronRight, Star, Clock, Shield, GraduationCap } from "lucide-react";
import { Badge } from "@/components/Badge";
import { RatingStars } from "@/components/RatingStars";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import Link from "next/link";

const categories = ["전체", "청소", "수리", "이사", "육아", "테크", "기타"];

const popularHelpers = [
  { id: "1", name: "김도우미", category: "청소", rating: 4.9, reviews: 128, price: 15000, distance: 0.3, badge: "verified" as const, image: null },
  { id: "2", name: "이수리꾼", category: "수리", rating: 4.8, reviews: 89, price: 20000, distance: 0.8, badge: "premium" as const, image: null },
  { id: "3", name: "박이사팀", category: "이사", rating: 4.7, reviews: 156, price: 50000, distance: 1.2, badge: "verified" as const, image: null },
  { id: "4", name: "정어르신", category: "청소", rating: 4.9, reviews: 67, price: 12000, distance: 0.5, badge: "senior" as const, image: null },
];

const recentHelpers = [
  { id: "5", name: "최테크맨", category: "테크", rating: 4.5, reviews: 23, price: 25000, distance: 2.1, badge: "new" as const, image: null },
  { id: "6", name: "한육아맘", category: "육아", rating: 4.8, reviews: 45, price: 18000, distance: 1.5, badge: "verified" as const, image: null },
  { id: "7", name: "강청소달", category: "청소", rating: 4.6, reviews: 34, price: 14000, distance: 0.9, badge: "popular" as const, image: null },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white px-4 py-8">
        <h1 className="text-xl font-bold mb-2">내 주변의 검증된 도우미를 찾아보세요</h1>
        <p className="text-blue-100 text-sm mb-4">청소, 수리, 이사, 육아 등 다양한 서비스</p>
        <div className="flex items-center gap-2 text-sm text-blue-100 mb-4">
          <MapPin size={16} />
          <span>현재 위치: 강남구</span>
        </div>
        <SearchBar placeholder="어떤 도움이 필요하신가요?" />
      </div>

      {/* AI 과외 서비스 */}
      <section className="px-4 py-4">
        <a
          href="http://localhost:3100"
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-gradient-to-r from-violet-500 to-purple-600 rounded-2xl p-5 text-white active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-violet-200 font-medium">헬퍼매치 서비스</p>
              <h2 className="text-lg font-bold mt-1">AI 과외</h2>
              <p className="text-sm text-violet-100 mt-1">
                수능 수학·영어를 AI 튜터와 함께
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <GraduationCap size={24} />
            </div>
          </div>
        </a>
      </section>

      {/* Categories */}
      <div className="px-4 py-3 bg-white">
        <FilterChips categories={categories} selected="전체" />
      </div>

      {/* Warning for non-verified */}
      <div className="mx-4 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <div className="flex items-start gap-2">
          <Shield size={18} className="text-amber-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">무료 회원 이용 안내</p>
            <p className="text-xs text-amber-600 mt-1">
              무료 회원은 프로필 열람이 제한됩니다. 신원 인증 후 전체 서비스를 이용하세요.
            </p>
          </div>
        </div>
      </div>

      {/* Popular Helpers */}
      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">인기 헬퍼</h2>
          <Link href="/helpers" className="text-sm text-blue-500 flex items-center">
            더보기 <ChevronRight size={16} />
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
                  <span className="text-gray-500 font-medium">{helper.name[0]}</span>
                </div>
                <div>
                  <p className="font-medium text-sm">{helper.name}</p>
                  <Badge type={helper.badge} size="sm" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-1">{helper.category}</p>
              <RatingStars rating={helper.rating} count={helper.reviews} />
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-bold text-blue-600">
                  ₩{helper.price.toLocaleString()}/시간
                </span>
                <span className="text-xs text-gray-400">{helper.distance}km</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Helpers */}
      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">최근 등록</h2>
          <Link href="/helpers" className="text-sm text-blue-500 flex items-center">
            더보기 <ChevronRight size={16} />
          </Link>
        </div>
        <div className="space-y-3">
          {recentHelpers.map((helper) => (
            <Link
              key={helper.id}
              href={`/helpers/${helper.id}`}
              className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm border border-gray-100"
            >
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-gray-500 font-medium">{helper.name[0]}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{helper.name}</p>
                  <Badge type={helper.badge} size="sm" />
                </div>
                <p className="text-xs text-gray-500">{helper.category}</p>
                <RatingStars rating={helper.rating} count={helper.reviews} />
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-blue-600">
                  ₩{helper.price.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">{helper.distance}km</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAB */}
      <Link
        href="/helpers/request"
        className="fixed bottom-20 right-4 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 transition-colors z-40"
      >
        <span className="text-2xl">+</span>
      </Link>
    </div>
  );
}
