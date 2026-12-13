'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { MapPin, Users, Calendar, MessageCircle, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Badge } from '@/components/Badge';

type MeetupDetail = {
  id: number;
  title: string;
  description: string;
  location: string;
  date: string;
  participantCount: number;
  maxParticipants: number;
  isJoined: boolean;
  host: { id: number; name: string; isVerified: boolean; isPremium: boolean };
  participants: Array<{ id: number; name: string; isVerified: boolean }>;
};

export default function MeetupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [meetup, setMeetup] = useState<MeetupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const loadMeetup = async () => {
    try {
      const res = await fetch(`/api/meetups/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setMeetup(data.meetup ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeetup();
  }, [id]);

  const handleJoin = async () => {
    setJoining(true);
    try {
      const res = await fetch(`/api/meetups/${id}`, { method: 'POST' });
      if (res.status === 401) {
        router.push('/auth/login');
        return;
      }
      if (res.ok) {
        await loadMeetup();
      }
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-6 text-center text-sm text-gray-500">불러오는 중...</div>;
  }

  if (!meetup) {
    return <div className="min-h-screen bg-gray-50 p-6 text-center text-sm text-gray-500">밋업을 찾을 수 없습니다.</div>;
  }

  const isFull = meetup.participantCount >= meetup.maxParticipants;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-500">
            <Calendar size={14} className="inline mr-1" />
            {format(new Date(meetup.date), 'yyyy년 M월 d일 (EEE) a h시', { locale: ko })}
          </span>
          {isFull && (
            <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">
              마감
            </span>
          )}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{meetup.title}</h1>
      </div>

      <div className="bg-white p-4 mb-2">
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
          <MapPin size={16} />
          {meetup.location}
        </div>
        <p className="text-gray-700 whitespace-pre-line">{meetup.description}</p>
      </div>

      <div className="bg-white p-4 mb-2">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">주최자</h2>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-gray-600 font-medium">{meetup.host.name[0]}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{meetup.host.name}</span>
            {meetup.host.isPremium ? (
              <Badge type="premium" size="sm" />
            ) : meetup.host.isVerified ? (
              <Badge type="verified" size="sm" />
            ) : null}
          </div>
        </div>
      </div>

      <div className="bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
            <Users size={16} />
            참여자 ({meetup.participantCount}/{meetup.maxParticipants})
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {meetup.participants.map((p) => (
            <div key={p.id} className="px-3 py-1.5 bg-gray-100 rounded-full text-xs flex items-center gap-1">
              <span>{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 flex gap-3 max-w-lg mx-auto">
        {!meetup.isJoined && (
          <button
            onClick={handleJoin}
            disabled={isFull || joining}
            className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <UserPlus size={18} />
            {joining ? '참여 중...' : '참여하기'}
          </button>
        )}
        <Link
          href={`/community/${meetup.id}/chat`}
          className="flex-1 bg-green-500 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2"
        >
          <MessageCircle size={18} />
          채팅방 입장
        </Link>
      </div>
    </div>
  );
}
