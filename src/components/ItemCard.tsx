import { Badge } from "@/components/Badge";
import Link from "next/link";

interface ItemCardProps {
  id: string;
  title: string;
  price: number;
  image: string | null;
  seller: string;
  badge: "verified" | "premium" | "senior" | "popular" | "new";
  distance: number;
  time: string;
  type: "sell" | "free";
}

export function ItemCard({ id, title, price, seller, badge, distance, time, type }: ItemCardProps) {
  return (
    <Link
      href={`/market/${id}`}
      className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="aspect-square bg-gray-200 flex items-center justify-center">
        <span className="text-gray-400 text-4xl">📷</span>
      </div>
      <div className="p-3">
        <h3 className="font-medium text-sm truncate mb-1">{title}</h3>
        <p className={`font-bold text-sm mb-2 ${type === "free" ? "text-green-600" : "text-gray-900"}`}>
          {type === "free" ? "무료" : `₩${price.toLocaleString()}`}
        </p>
        <div className="flex items-center gap-1 mb-1">
          <span className="text-xs text-gray-500 truncate">{seller}</span>
          <Badge type={badge} size="sm" />
        </div>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{distance}km</span>
          <span>{time}</span>
        </div>
      </div>
    </Link>
  );
}
