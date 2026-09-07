'use client';

import { useState } from 'react';
import { Plus, Calendar, MapPin, Users } from 'lucide-react';
import Link from 'next/link';
import MeetupCard from '@/components/MeetupCard';

const mockMeetups = [
  {
    id: 1,
    title: '주말 자전거 라이딩',
    description: '한강 따라서 자전거 라이딩 하실 분~ 초보자 환영!',
    location: '반포한강공원',
    date: new Date('2026-09-14T10:00:00'),
    participantCount: 8,
    maxParticipants: 15,
    host: { name: '김영수', isVerified: true, isPremium: true },
  },
  {
    id: 2,
    title: '금요일 저녁 보드게임',
    description: '직장인들의 보드게임 모임입니다. 퇴근 후 편하게 오세요!',
    location: '강남역 보드게임 카페',
    date: new Date('2026-09-12T19:00:00'),
    participantCount: 12,
    maxParticipants: 12,
    host: { name: '박지민', isVerified: true, isPremium: false },
  },
  {
    id: 3,
    title: '등산 동호회 정기 모임',
    description: '매월 첫째 주 토요일 관악산 등산',
    location: '관악산역 2번 출구',
    date: new Date('2026-09-07T07:00:00'),
    participantCount: 5,
    maxParticipants: 20,
    host: { name: '이철희', isVerified: true, isPremium: true },
  },
];

export default function CommunityPage() {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">커뮤니티 밋업</h1>
        <p className="text-sm text-gray-500 mt-1">같은 관심사를 가진 사람들과 만나보세요</p>
      </div>

      <div className="flex bg-white border-b border-gray-100">
        <button
          onClick={() => setTab('upcoming')}
          className={`flex-1 py-3 text-sm font-medium ${
            tab === 'upcoming' 
              ? 'text-blue-600 border-b-2 border-blue-600' 
              : 'text-gray-500'
          }`}
        >
          예정된 밋업
        </button>
        <button
          onClick={() => setTab('past')}
          className={`flex-1 py-3 text-sm font-medium ${
            tab === 'past' 
              ? 'text-blue-600 border-b-2 border-blue-600' 
              : 'text-gray-500'
          }`}
        >
          지난 밋업
        </button>
      </div>

      <div className="p-4 space-y-3">
        {mockMeetups.map((meetup) => (
          <MeetupCard
            key={meetup.id}
            meetup={meetup}
            onClick={() => window.location.href = `/community/${meetup.id}`}
          />
        ))}
      </div>

      <Link
        href="/community/create"
        className="fixed bottom-24 right-4 bg-blue-500 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform"
      >
        <Plus size={24} />
      </Link>
    </div>
  );
}