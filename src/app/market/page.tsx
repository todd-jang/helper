"use client";

import { useState } from "react";
import { SearchBar } from "@/components/SearchBar";
import { ItemCard } from "@/components/ItemCard";

const mockItems = [
  { id: "1", title: "중고 자전거", price: 50000, image: null, seller: "박 sellers", badge: "verified" as const, distance: 0.3, time: "2시간 전", type: "sell" as const },
  { id: "2", title: "아이폰 14 케이스", price: 15000, image: null, seller: "이 구매자", badge: "premium" as const, distance: 0.8, time: "3시간 전", type: "sell" as const },
  { id: "3", title: "이케아 책상", price: 80000, image: null, seller: "최 판매자", badge: "verified" as const, distance: 1.2, time: "5시간 전", type: "sell" as const },
  { id: "4", title: "아기 옷 세트", price: 0, image: null, seller: "한 육아맘", badge: "verified" as const, distance: 0.5, time: "1일 전", type: "free" as const },
  { id: "5", title: "책 10권", price: 0, image: null, seller: "김 나눔", badge: "new" as const, distance: 1.5, time: "2일 전", type: "free" as const },
  { id: "6", title: "에어컨 리모컨", price: 20000, image: null, seller: "강 판매", badge: "verified" as const, distance: 2.1, time: "3일 전", type: "sell" as const },
];

export default function MarketPage() {
  const [activeTab, setActiveTab] = useState<"sell" | "free">("sell");

  const filteredItems = mockItems.filter((item) =>
    activeTab === "sell" ? item.type === "sell" : item.type === "free"
  );

  return (
    <div className="min-h-screen">
      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="flex">
          <button
            onClick={() => setActiveTab("sell")}
            className={`flex-1 py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === "sell"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            사고팔기
          </button>
          <button
            onClick={() => setActiveTab("free")}
            className={`flex-1 py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === "free"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            무료나눔
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3 bg-white">
        <SearchBar placeholder="물건 검색" />
      </div>

      {/* Items Grid */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} {...item} />
          ))}
        </div>
      </div>

      {/* FAB */}
      <button className="fixed bottom-20 right-4 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 transition-colors z-40">
        <span className="text-2xl">+</span>
      </button>
    </div>
  );
}
