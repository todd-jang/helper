'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Award } from 'lucide-react';

const badges = [
  { type: 'verified' as const, description: '휴대폰 인증을 완료한 회원' },
  { type: 'premium' as const, description: '유료 멤버십 가입 회원' },
  { type: 'senior' as const, description: '어르신 헬퍼' },
  { type: 'popular' as const, description: '리뷰가 많은 인기 헬퍼' },
  { type: 'new' as const, description: '새로 가입한 신규 회원' },
];

export default function BadgesPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-500">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold text-lg">내 뱃지</h1>
      </div>

      <div className="p-4 space-y-3">
        {badges.map((badge) => (
          <div
            key={badge.type}
            className="bg-white rounded-xl p-4 flex items-center gap-4 border border-gray-100"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
              <Award size={22} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold capitalize">{badge.type}</p>
              <p className="text-sm text-gray-500">{badge.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}