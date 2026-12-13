'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown, Star, Shield, MessageCircle, CreditCard } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { formatCurrency } from '@/lib/i18n';

export default function MembershipPage() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const currency = locale === 'en' ? 'USD' : 'KRW';
  const monthlyPrice = locale === 'en' ? 39 : 49000;
  const yearlyPrice = locale === 'en' ? 390 : 499000;
  const price = selectedPlan === 'monthly' ? monthlyPrice : yearlyPrice;

  const perks = locale === 'en'
    ? [
        { icon: Star, title: 'Full Profile Access', description: 'View all verified helper details and reviews' },
        { icon: Shield, title: 'Verified Member Badge', description: 'Premium badge shown across profiles and chat' },
        { icon: MessageCircle, title: 'Meetup Chat Access', description: 'Join community meetup group chats freely' },
        { icon: CreditCard, title: 'Safe Trade Protection', description: 'Dispute support for local marketplace deals' },
      ]
    : [
        { icon: Star, title: '전체 프로필 열람', description: '인증된 헬퍼의 모든 정보와 리뷰를 제한 없이 확인' },
        { icon: Shield, title: '신원 인증 뱃지', description: '본인 인증 완료 회원에게 유료회원 뱃지 제공' },
        { icon: MessageCircle, title: '밋업 채팅 참여', description: '커뮤니티 밋업에서 개인 채팅 자유롭게 이용' },
        { icon: CreditCard, title: '안전 거래 보호', description: '사고팔기 거래 분쟁 시 보상 지원' },
      ];

  const handleSubscribe = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/membership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: selectedPlan, locale }),
      });
      if (res.status === 401) {
        router.push('/auth/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setMessage(locale === 'en' ? 'Failed to activate membership.' : '멤버십 활성화에 실패했습니다.');
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setMessage(locale === 'en' ? 'Premium membership activated!' : '프리미엄 멤버십이 활성화되었습니다!');
    } catch {
      setMessage(locale === 'en' ? 'Error occurred.' : '처리 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white px-4 pt-4 pb-6 mb-4">
        <h1 className="text-xl font-bold text-gray-900 mb-2">{t('membershipTitle')}</h1>
        <p className="text-gray-600 text-sm">{t('membershipSubtitle')}</p>
      </div>

      <div className="px-4 mb-4">
        {message && (
          <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-sm text-green-700 font-medium">
            {message}
          </div>
        )}

        <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Crown size={20} className="text-amber-300" />
            <span className="font-semibold">{t('membershipBadge')}</span>
          </div>
          <div className="flex items-end gap-1 mb-1">
            <span className="text-3xl font-bold">{formatCurrency(price, currency, locale)}</span>
            <span className="text-blue-100 text-sm mb-1">
              / {selectedPlan === 'monthly' ? (locale === 'en' ? 'mo' : '월') : (locale === 'en' ? 'yr' : '년')}
            </span>
          </div>
          {selectedPlan === 'yearly' && (
            <p className="text-xs text-amber-300">
              {locale === 'en' ? '2 months free with annual billing (15% off)' : '연간 결제 시 2개월 무료 (15% 할인)'}
            </p>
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
            {t('membershipMonthly')} {formatCurrency(monthlyPrice, currency, locale)}
          </button>
          <button
            onClick={() => setSelectedPlan('yearly')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              selectedPlan === 'yearly'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600'
            }`}
          >
            {t('membershipYearly')} {formatCurrency(yearlyPrice, currency, locale)}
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

      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-lg mx-auto">
        <button
          onClick={handleSubscribe}
          disabled={loading}
          className="w-full bg-blue-500 text-white py-3.5 rounded-xl font-semibold active:scale-[0.99] transition-transform disabled:opacity-50"
        >
          {loading ? t('loading') : `${formatCurrency(price, currency, locale)} ${t('membershipCta')}`}
        </button>
      </div>
    </div>
  );
}
