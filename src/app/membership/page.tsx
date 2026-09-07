'use client';

import { useState } from 'react';
import { Check, Crown, Star, Shield, MessageCircle, CreditCard } from 'lucide-react';

const perks = [
  {
    icon: Star,
    title: '전체 프로필 열람',
    description: '인증된 헬퍼의 모든 정보와 리뷰를 제한 없이 확인',
  },
  {
    icon: Shield,
    title: '신원 인증 뱃지',
    description: '본인 인증 완료 회원에게 유료회원 뱃지 제공',
  },
  {
    icon: MessageCircle,
    title: '밋업 채팅 참여',
    description: '커뮤니티 밋업에서 개인 채팅 자유롭게 이용',
  },
  {
    icon: CreditCard,
    title: '안전 거래 보호',
    description: '사고팔기 거래 분쟁 시 보상 지원',
  },
];

export default function MembershipPage() {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');

  const price = selectedPlan === 'monthly' ? 49000 : 499000;

  const handleSubscribe = () => {
    // TODO: Wire to payment provider (e.g. PortOne/Iamport or Toss Payments).
    alert(`₩${price.toLocaleString()} 결제 화면으로 이동합니다`);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white px-4 pt-4 pb-6 mb-4">
        <h1 className="text-xl font-bold text-gray-900 mb-2">헬퍼매치 유료회원</h1>
        <p className="text-gray-600 text-sm">
          검증된 헬퍼와 안전하게 연결되세요. 인증된 회원에게는 모든 서비스가 열립니다.
        </p>
      </div>

      <div className="px-4 mb-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Crown size={20} className="text-amber-300" />
            <span className="font-semibold">프리미엄 멤버십</span>
          </div>
          <div className="flex items-end gap-1 mb-1">
            <span className="text-3xl font-bold">₩{price.toLocaleString()}</span>
            <span className="text-blue-100 text-sm mb-1">
              / {selectedPlan === 'monthly' ? '월' : '년'}
            </span>
          </div>
          {selectedPlan === 'yearly' && (
            <p className="text-xs text-amber-300">연간 결제 시 2개월 무료 (15% 할인)</p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-2 mb-4 flex">
          <button
            onClick={() => setSelectedPlan('monthly')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              selectedPlan === 'monthly'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600'
            }`}
          >
            월간 ₩49,000
          </button>
          <button
            onClick={() => setSelectedPlan('yearly')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              selectedPlan === 'yearly'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600'
            }`}
          >
            연간 ₩499,000
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 space-y-4">
          {perks.map((perk) => (
            <div key={perk.title} className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                <perk.icon size={18} className="text-blue-500" />
              </div>
              <div>
                <p className="font-medium text-sm">{perk.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{perk.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <button
          onClick={handleSubscribe}
          className="w-full bg-blue-500 text-white py-3.5 rounded-xl font-semibold active:scale-[0.99] transition-transform"
        >
          ₩{price.toLocaleString()} 결제하고 시작하기
        </button>
        <p className="text-center text-xs text-gray-400 mt-2">
          결제 취소는 언제든 가능합니다. 첫 달은 7일 무료 체험.
        </p>
      </div>
    </div>
  );
}