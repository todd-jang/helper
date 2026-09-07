"use client";

import { useState } from "react";
import { MapPin, SlidersHorizontal } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { HelperCard } from "@/components/HelperCard";

const categories = ["전체", "청소", "수리", "이사", "육아", "테크", "기타"];

const mockHelpers = [
  { id: "1", name: "김도우미", category: "청소", rating: 4.9, reviews: 128, price: 15000, distance: 0.3, badge: "verified" as const },
  { id: "2", name: "이수리꾼", category: "수리", rating: 4.8, reviews: 89, price: 20000, distance: 0.8, badge: "premium" as const },
  { id: "3", name: "박이사팀", category: "이사", rating: 4.7, reviews: 156, price: 50000, distance: 1.2, badge: "verified" as const },
  { id: "4", name: "정어르신", category: "청소", rating: 4.9, reviews: 67, price: 12000, distance: 0.5, badge: "senior" as const },
  { id: "5", name: "최테크맨", category: "테크", rating: 4.5, reviews: 23, price: 25000, distance: 2.1, badge: "new" as const },
  { id: "6", name: "한육아맘", category: "육아", rating: 4.8, reviews: 45, price: 18000, distance: 1.5, badge: "verified" as const },
];

export default function HelpersPage() {
  const [selectedCategory, setSelectedCategory] = useState("전체");

  return (
    <div className="min-h-screen">
      {/* Map Placeholder */}
      <div className="h-[40vh] bg-gray-200 relative">
        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
          <div className="text-center">
            <MapPin size={48} className="mx-auto mb-2 text-blue-500" />
            <p className="font-medium">지도 영역</p>
            <p className="text-sm">위치 정보를 불러오는 중...</p>
          </div>
        </div>
        {/* Current location marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg"></div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white px-4 py-3 border-b">
        <div className="flex items-center gap-2 mb-3">
          <SearchBar placeholder="헬퍼 검색" />
          <button className="p-2.5 bg-gray-100 rounded-xl">
            <SlidersHorizontal size={18} className="text-gray-600" />
          </button>
        </div>
        <FilterChips categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
      </div>

      {/* Helper List */}
      <div className="px-4 py-4 space-y-3">
        <p className="text-sm text-gray-500">총 {mockHelpers.length}명의 헬퍼</p>
        {mockHelpers.map((helper) => (
          <HelperCard key={helper.id} {...helper} />
        ))}
      </div>
    </div>
  );
}
