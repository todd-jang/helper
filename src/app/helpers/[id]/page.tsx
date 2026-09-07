import { Badge } from "@/components/Badge";
import { RatingStars } from "@/components/RatingStars";
import { ArrowLeft, Phone, MessageCircle, Clock, MapPin } from "lucide-react";
import Link from "next/link";

const mockHelper = {
  id: "1",
  name: "김도우미",
  category: "청소",
  rating: 4.9,
  reviews: 128,
  price: 15000,
  distance: 0.3,
  badge: "verified" as const,
  bio: "3년간 전문 청소 서비스를 제공하고 있습니다. 깔끔하고 꼼꼼한 작업을 약속드립니다.",
  experience: 3,
  certifications: ["위생관리사", "청소전문가"],
  availableDays: ["월", "화", "수", "목", "금"],
  availableHours: "09:00-18:00",
  reviewList: [
    { id: "1", author: "박고객", rating: 5, content: "정말 깔끔하게 해주셨어요!", date: "2024-01-15" },
    { id: "2", author: "이님", rating: 5, content: "시간 약속도 잘 지키시고 만족합니다.", date: "2024-01-10" },
    { id: "3", author: "최씨", rating: 4, content: "좋았습니다. 추천해요.", date: "2024-01-05" },
  ],
};

export default function HelperDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href="/helpers" className="p-1">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="font-bold">헬퍼 프로필</h1>
      </div>

      {/* Profile Header */}
      <div className="px-4 py-6 text-center border-b">
        <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
          <span className="text-gray-500 text-3xl font-medium">{mockHelper.name[0]}</span>
        </div>
        <div className="flex items-center justify-center gap-2 mb-2">
          <h2 className="text-xl font-bold">{mockHelper.name}</h2>
          <Badge type={mockHelper.badge} size="md" />
        </div>
        <p className="text-gray-500 mb-3">{mockHelper.category} 전문</p>
        <RatingStars rating={mockHelper.rating} count={mockHelper.reviews} size="md" />
      </div>

      {/* Bio */}
      <div className="px-4 py-4 border-b">
        <h3 className="font-medium mb-2">자기소개</h3>
        <p className="text-gray-600 text-sm leading-relaxed">{mockHelper.bio}</p>
      </div>

      {/* Info */}
      <div className="px-4 py-4 border-b">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Clock size={16} className="text-gray-400" />
            <span className="text-gray-500">경력</span>
            <span className="font-medium">{mockHelper.experience}년</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-gray-400" />
            <span className="text-gray-500">거리</span>
            <span className="font-medium">{mockHelper.distance}km</span>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 py-4 border-b">
        <h3 className="font-medium mb-2">서비스 가능 카테고리</h3>
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">청소</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">사무실 청소</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">이사 청소</span>
        </div>
      </div>

      {/* Certifications */}
      <div className="px-4 py-4 border-b">
        <h3 className="font-medium mb-2">자격증</h3>
        <div className="flex flex-wrap gap-2">
          {mockHelper.certifications.map((cert) => (
            <span key={cert} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              {cert}
            </span>
          ))}
        </div>
      </div>

      {/* Available Time */}
      <div className="px-4 py-4 border-b">
        <h3 className="font-medium mb-2">가능 시간</h3>
        <div className="flex flex-wrap gap-2 mb-2">
          {mockHelper.availableDays.map((day) => (
            <span key={day} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
              {day}
            </span>
          ))}
        </div>
        <p className="text-sm text-gray-500">{mockHelper.availableHours}</p>
      </div>

      {/* Price */}
      <div className="px-4 py-4 border-b">
        <h3 className="font-medium mb-2">가격</h3>
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">시간당</span>
            <span className="text-xl font-bold text-blue-600">₩{mockHelper.price.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="px-4 py-4">
        <h3 className="font-medium mb-3">리뷰 ({mockHelper.reviews})</h3>
        <div className="space-y-4">
          {mockHelper.reviewList.map((review) => (
            <div key={review.id} className="border-b pb-4 last:border-0">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm">{review.author}</span>
                <span className="text-xs text-gray-400">{review.date}</span>
              </div>
              <RatingStars rating={review.rating} />
              <p className="text-sm text-gray-600 mt-2">{review.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
        <div className="flex gap-3 max-w-lg mx-auto">
          <button className="flex-1 py-3 border border-gray-300 rounded-xl font-medium flex items-center justify-center gap-2">
            <Phone size={18} />
            전화
          </button>
          <button className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium flex items-center justify-center gap-2">
            <MessageCircle size={18} />
            바로 예약
          </button>
        </div>
      </div>
    </div>
  );
}
