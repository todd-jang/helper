import { Badge } from "@/components/Badge";
import { ArrowLeft, MapPin, Flag, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { orm } from "@/prisma/db";

export const dynamic = "force-dynamic";

export default async function MarketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isFinite(itemId)) notFound();

  const item = await orm.MarketItem
    .where({ id: itemId })
    .include("seller", (s) =>
      s.select("id", "name", "isPhoneVerified", "membershipType"),
    )
    .first();

  if (!item) notFound();

  const sellerBadge = item.seller.membershipType === "PREMIUM"
    ? ("premium" as const)
    : item.seller.isPhoneVerified
      ? ("verified" as const)
      : ("new" as const);

  return (
    <div className="min-h-screen bg-white pb-24">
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
        <h2 className="text-xl font-bold mb-2">{item.title}</h2>
        <p className={`text-2xl font-bold mb-4 ${item.isFree ? "text-green-600" : "text-blue-600"}`}>
          {item.isFree ? "무료나눔" : `₩${item.price.toLocaleString()}`}
        </p>

        <p className="text-gray-600 mb-4 whitespace-pre-line">{item.description}</p>

        {/* Location */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <MapPin size={16} />
          <span>{item.address ?? item.location}</span>
        </div>

        {/* Non-verified warning */}
        {!item.seller.isPhoneVerified && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 mb-4">
            판매자가 아직 휴대폰 인증을 완료하지 않았습니다. 직거래 시 주의하세요.
          </div>
        )}

        {/* Seller Info */}
        <div className="border-t pt-4 mt-4">
          <h3 className="font-medium mb-2">판매자 정보</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-gray-500 font-medium">{item.seller.name[0]}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.seller.name}</span>
                <Badge type={sellerBadge} size="sm" />
              </div>
              <p className="text-xs text-gray-400">{item.category} · {item.location}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <Link
            href="/safety"
            className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium flex items-center gap-1.5"
          >
            <Flag size={16} />
            신고하기
          </Link>
          <Link
            href="/community"
            className="flex-1 py-3 bg-blue-500 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-1.5"
          >
            <MessageCircle size={16} />
            커뮤니티에서 만나기
          </Link>
        </div>
      </div>
    </div>
  );
}
