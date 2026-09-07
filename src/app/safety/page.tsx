'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, ShieldCheck, ShieldAlert, Phone, Ban } from 'lucide-react';

export default function SafetyPage() {
  const router = useRouter();

  const rules = [
    {
      icon: Phone,
      title: '휴대폰 인증 필수',
      desc: '모든 회원은 휴대폰 인증을 통해 신원이 확인됩니다.',
    },
    {
      icon: ShieldCheck,
      title: '인증 회원 우대',
      desc: '인증된 회원에게만 상세 정보가 공개됩니다.',
    },
    {
      icon: Ban,
      title: '자동 차단 시스템',
      desc: '불쾌한 언행이나 폭력적인 대화는 자동으로 차단되며 재인증이 불가합니다.',
    },
    {
      icon: ShieldAlert,
      title: '거래 시 주의사항',
      desc: '마켓 거래는 가까운 곳에서 직접 만나 거래하는 것을 권장합니다.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-500">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold text-lg">안전 센터</h1>
      </div>

      <div className="p-4 space-y-3">
        {rules.map((rule) => (
          <div
            key={rule.title}
            className="bg-white rounded-xl p-4 flex items-start gap-4 border border-gray-100"
          >
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
              <rule.icon size={18} className="text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-sm">{rule.title}</p>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{rule.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}