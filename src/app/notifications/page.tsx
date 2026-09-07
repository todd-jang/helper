'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell } from 'lucide-react';
import { useState } from 'react';

export default function NotificationSettingsPage() {
  const router = useRouter();
  const [setting, setSetting] = useState({
    meetup: true,
    message: true,
    market: false,
    marketing: false,
  });

  const toggle = (key: keyof typeof setting) => {
    setSetting((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const rows: { key: keyof typeof setting; label: string; desc: string }[] = [
    { key: 'meetup', label: '밋업 알림', desc: '참여한 밋업의 일정 변경 알림' },
    { key: 'message', label: '채팅 알림', desc: '새 채팅 메시지 알림' },
    { key: 'market', label: '마켓 알림', desc: '등록한 관심 상품의 새 소식' },
    { key: 'marketing', label: '마케팅 알림', desc: '이벤트 및 프로모션 소식' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-500">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold text-lg">알림 설정</h1>
      </div>

      <div className="p-4 space-y-3">
        {rows.map((row) => (
          <div
            key={row.key}
            className="bg-white rounded-xl p-4 flex items-center justify-between border border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                <Bell size={18} className="text-gray-600" />
              </div>
              <div>
                <p className="font-medium text-sm">{row.label}</p>
                <p className="text-xs text-gray-500">{row.desc}</p>
              </div>
            </div>
            <button
              onClick={() => toggle(row.key)}
              className={`w-11 h-6 rounded-full transition-colors ${
                setting[row.key] ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`block w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                  setting[row.key] ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}