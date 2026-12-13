'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MeetupCard from '@/components/MeetupCard';
import { useI18n } from '@/components/I18nProvider';

type ApiMeetup = {
  id: number;
  title: string;
  description: string;
  location: string;
  date: string;
  participantCount: number;
  maxParticipants: number;
  host: { name: string; isVerified: boolean; isPremium: boolean };
};

export default function CommunityPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [meetups, setMeetups] = useState<ApiMeetup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/meetups')
      .then((res) => res.json())
      .then((data) => {
        setMeetups(Array.isArray(data?.meetups) ? data.meetups : []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const now = Date.now();
  const filtered = meetups.filter((m) => {
    const time = new Date(m.date).getTime();
    return tab === 'upcoming' ? time >= now - 365 * 24 * 60 * 60 * 1000 : time < now - 365 * 24 * 60 * 60 * 1000;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">{t('communityTitle')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('communitySubtitle')}</p>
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
          {t('communityUpcoming')}
        </button>
        <button
          onClick={() => setTab('past')}
          className={`flex-1 py-3 text-sm font-medium ${
            tab === 'past'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500'
          }`}
        >
          {t('communityPast')}
        </button>
      </div>

      <div className="p-4 space-y-3">
        {loading ? (
          <p className="text-sm text-gray-500 text-center py-8">{t('loading')}</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">{t('communityEmpty')}</p>
        ) : (
          filtered.map((meetup) => (
            <MeetupCard
              key={meetup.id}
              meetup={{ ...meetup, date: new Date(meetup.date) }}
              onClick={() => router.push(`/community/${meetup.id}`)}
            />
          ))
        )}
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
