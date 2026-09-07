import { Badge } from "@/components/Badge";
import { ArrowLeft, MapPin, Flag, MessageCircle } from "lucide-react";
import Link from "next/link";

const mockItem = {
  id: "1",
  title: "중고 자전거",
  price: 50000,
  description: "3개월 사용한 자전거입니다. 상태 깨끗합니다. 강남역 근처에서 직거래 가능합니다.",
  seller: { name: "박판매자", badge: "verified" as const, isVerified: true },
  distance: 0.3,
  time: "2시간 전",
  location: "강남역 2번 출구",
};

export default function MarketDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href="/market" className="p-1">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="font-bold">상품 상세</h1>
      </div>

      {/* Image */}
      <div className="aspect-video bg-gray-200 flex items-center justify-center">
        <span className="text-gray-400 text-6xl">📷</span>
      </div>

      {/* Content */}
      <div className="p-4">
        <h2 className="text-xl font-bold mb-2">{mockItem.title}</h2>
        <p className="text-2xl font-bold text-blue-600 mb-4">₩{mockItem.price.toLocaleString()}</p>
        
        <p className="text-gray-600 mb-4">{mockItem.description}</p>

        {/* Location */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <MapPin size={16} />
          <span>{mockItem.location} ({mockItem.distance}km)</span>
        </div>

        {/* Seller Info */}
        <div className="border-t pt-4 mt-4">
          <h3 className="font-medium mb-2">판매자 정보</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-gray-500 font-medium">{mockItem.seller.name[0]}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{mockItem.seller.name}</span>
                <Badge type={mockItem.seller.badge} size="sm" />
              </div>
              <p className="text-xs text-gray-400">{mockItem.time} 등록</p>
            </div>
          </div>
        </div>

        {/* Warning for non-verified */}
        {!mockItem.seller.isVerified && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-2">
              <Flag size={18} className="text-amber-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">주의: 신원 미인증 회원</p>
                <p className="text-xs text-amber-600 mt-1">
                  이 회원은 신원 미인증 상태입니다. 거래 시 주의가 필요합니다.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
        <div className="flex gap-3 max-w-lg mx-auto">
          <button className="flex-1 py-3 border border-gray-300 rounded-xl font-medium flex items-center justify-center gap-2">
            <Flag size={18} />
            신고
          </button>
          <button className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium flex items-center justify-center gap-2">
            <MessageCircle size={18} />
            채팅하기
          </button>
        </div>
      </div>
    </div>
  );
}
