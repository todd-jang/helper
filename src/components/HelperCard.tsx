import { Badge } from "@/components/Badge";
import { RatingStars } from "@/components/RatingStars";
import Link from "next/link";

interface HelperCardProps {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  price: number;
  distance: number;
  badge: "verified" | "premium" | "senior" | "popular" | "new";
}

export function HelperCard({ id, name, category, rating, reviews, price, distance, badge }: HelperCardProps) {
  return (
    <Link
      href={`/helpers/${id}`}
      className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
        <span className="text-gray-500 font-medium text-lg">{name[0]}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium truncate">{name}</p>
          <Badge type={badge} size="sm" />
        </div>
        <p className="text-xs text-gray-500 mb-1">{category}</p>
        <RatingStars rating={rating} count={reviews} />
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-bold text-blue-600">₩{price.toLocaleString()}</p>
        <p className="text-xs text-gray-400">/시간</p>
        <p className="text-xs text-gray-400 mt-1">{distance}km</p>
      </div>
    </Link>
  );
}
