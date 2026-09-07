'use client';

import { Settings, Bell, CreditCard, Shield, LogOut, ChevronRight, Star, Award } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/Badge';

const mockUser = {
  name: '홍길동',
  phone: '010-1234-5678',
  isVerified: true,
  isPremium: true,
  badges: ['verified', 'premium'],
  stats: {
    meetups: 5,
    reviews: 12,
    helpful: 28,
  },
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">내 정보</h1>
          <button className="text-gray-500">
            <Settings size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white p-4 mb-2">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-2xl font-medium">
            {mockUser.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">{mockUser.name}</span>
              {mockUser.badges.map((badge) => (
                <Badge key={badge} type={badge as any} size="sm" />
              ))}
            </div>
            <p className="text-sm text-gray-500">{mockUser.phone}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 mb-2">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-xl font-bold text-gray-900">{mockUser.stats.meetups}</div>
            <div className="text-xs text-gray-500">참여 밋업</div>
          </div>
          <div>
            <div className="text-xl font-bold text-gray-900">{mockUser.stats.reviews}</div>
            <div className="text-xs text-gray-500">작성 리뷰</div>
          </div>
          <div>
            <div className="text-xl font-bold text-gray-900">{mockUser.stats.helpful}</div>
            <div className="text-xs text-gray-500">받은 좋아요</div>
          </div>
        </div>
      </div>

      <div className="bg-white mb-2">
        <Link href="/profile/edit" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <Settings size={18} className="text-gray-600" />
            </div>
            <span className="text-gray-900">프로필 수정</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/membership" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <CreditCard size={18} className="text-blue-600" />
            </div>
            <div>
              <span className="text-gray-900">유료 회원십</span>
              {mockUser.isPremium && (
                <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                  ₩49,000/월
                </span>
              )}
            </div>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/profile/badges" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <Award size={18} className="text-amber-600" />
            </div>
            <span className="text-gray-900">내 뱃지</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/notifications" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Bell size={18} className="text-green-600" />
            </div>
            <span className="text-gray-900">알림 설정</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/safety" className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <Shield size={18} className="text-red-600" />
            </div>
            <span className="text-gray-900">안전 센터</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>
      </div>

      <div className="bg-white">
        <button className="w-full flex items-center justify-center gap-2 p-4 text-red-500">
          <LogOut size={18} />
          로그아웃
        </button>
      </div>
    </div>
  );
}