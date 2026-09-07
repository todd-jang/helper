'use client';

import { useParams } from 'next/navigation';
import { MapPin, Users, Calendar, MessageCircle, UserPlus, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Badge } from '@/components/Badge';

const mockMeetup = {
  id: 1,
  title: '주말 자전거 라이딩',
  description: '한강 따라서 자전거 라이딩 하실 분~ 초보자 환영!\n\n매주 토요일 오전 10시 반포한강공원에서 출발합니다.\n자전거는 대여 가능합니다.',
  location: '반포한강공원',
  date: new Date('2026-09-14T10:00:00'),
  participantCount: 8,
  maxParticipants: 15,
  host: {
    id: 1,
    name: '김영수',
    isVerified: true,
    isPremium: true,
    profileImage: null,
  },
  participants: [
    { id: 2, name: '박지민', isVerified: true },
    { id: 3, name: '이수진', isVerified: false },
  ],
  chatEnabled: true,
};

export default function MeetupDetailPage() {
  const params = useParams();
  const isFull = mockMeetup.participantCount >= mockMeetup.maxParticipants;
  const isHost = false;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-500">
            <Calendar size={14} className="inline mr-1" />
            {format(new Date(mockMeetup.date), 'yyyy년 M월 d일 (EEE) a h시', { locale: ko })}
          </span>
          {isFull && (
            <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">
              마감
            </span>
          )}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{mockMeetup.title}</h1>
      </div>

      <div className="bg-white p-4 mb-2">
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
          <MapPin size={16} />
          {mockMeetup.location}
        </div>
        <p className="text-gray-700 whitespace-pre-line">{mockMeetup.description}</p>
      </div>

      <div className="bg-white p-4 mb-2">
        <h2 className="font-semibold text-gray-900 mb-3">주최자</h2>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-lg font-medium">
            {mockMeetup.host.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">{mockMeetup.host.name}</span>
              {mockMeetup.host.isVerified && <Badge type="verified" size="sm" />}
              {mockMeetup.host.isPremium && <Badge type="premium" size="sm" />}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 mb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900">참여자</h2>
          <span className="text-sm text-gray-500">
            {mockMeetup.participantCount}/{mockMeetup.maxParticipants}명
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {mockMeetup.participants.map((p) => (
            <div key={p.id} className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-full">
              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs">
                {p.name[0]}
              </div>
              <span className="text-sm">{p.name}</span>
              {p.isVerified && <Badge type="verified" size="sm" />}
            </div>
          ))}
        </div>
      </div>

      {!mockMeetup.host.isVerified && (
        <div className="mx-4 mb-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-medium text-amber-800">
                이 밋업의 상세 정보는 인증된 회원에게만 공개됩니다
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="flex gap-3">
          {mockMeetup.chatEnabled && (
            <button className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium flex items-center justify-center gap-2">
              <MessageCircle size={18} />
              채팅방
            </button>
          )}
          <button
            disabled={isFull || isHost}
            className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 ${
              isFull || isHost
                ? 'bg-gray-200 text-gray-400'
                : 'bg-blue-500 text-white'
            }`}
          >
            <UserPlus size={18} />
            {isHost ? '내 밋업' : isFull ? '마감' : '참여하기'}
          </button>
        </div>
      </div>
    </div>
  );
}