"use client";

import { useEffect, useState } from "react";
import { SearchBar } from "@/components/SearchBar";
import { ItemCard } from "@/components/ItemCard";
import { useI18n } from "@/components/I18nProvider";

type ApiMarketItem = {
  id: number;
  title: string;
  price: number;
  currency?: string;
  isFree: boolean;
  type: "SELL" | "FREE";
  location: string;
  category: string;
  seller: { name: string; isVerified: boolean };
  createdAt: string;
};

export default function MarketPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"sell" | "free">("sell");
  const [searchQuery, setSearchQuery] = useState("");
  const [items, setItems] = useState<ApiMarketItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    params.set("type", activeTab === "sell" ? "SELL" : "FREE");
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    setLoading(true);
    fetch(`/api/market?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        setItems(Array.isArray(data?.items) ? data.items : []);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [activeTab, searchQuery]);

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
            {t("marketSell")}
          </button>
          <button
            onClick={() => setActiveTab("free")}
            className={`flex-1 py-3 text-center font-medium border-b-2 transition-colors ${
              activeTab === "free"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            {t("marketFree")}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3 bg-white">
        <SearchBar placeholder={t("marketSearch")} onSearch={setSearchQuery} />
      </div>

      {/* Items Grid */}
      <div className="px-4 py-4">
        {loading ? (
          <p className="text-sm text-gray-500 text-center py-8">{t("loading")}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">{t("marketEmpty")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                id={String(item.id)}
                title={item.title}
                price={item.price}
                image={null}
                seller={item.seller.name}
                badge={item.seller.isVerified ? "verified" : "new"}
                distance={0.8}
                time={item.location}
                type={item.isFree ? "free" : "sell"}
              />
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button className="fixed bottom-20 right-4 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 transition-colors z-40">
        <span className="text-2xl">+</span>
      </button>
    </div>
  );
}
