'use client';

import { MapPin, Users, Calendar } from 'lucide-react';
import { Badge } from './Badge';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface MeetupCardProps {
  meetup: {
    id: number;
    title: string;
    description: string;
    location: string;
    date: Date;
    participantCount: number;
    maxParticipants: number;
    host: {
      name: string;
      isVerified: boolean;
      isPremium: boolean;
    };
  };
  onClick?: () => void;
}

export default function MeetupCard({ meetup, onClick }: MeetupCardProps) {
  const isFull = meetup.participantCount >= meetup.maxParticipants;
  
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900 flex-1">{meetup.title}</h3>
        {isFull && (
          <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full ml-2">
            마감
          </span>
        )}
      </div>
      
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{meetup.description}</p>
      
      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
        <span className="flex items-center gap-1">
          <Calendar size={14} />
          {format(new Date(meetup.date), 'M월 d일 (EEE)', { locale: ko })}
        </span>
        <span className="flex items-center gap-1">
          <MapPin size={14} />
          {meetup.location}
        </span>
      </div>
      
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs">
            {meetup.host.name[0]}
          </div>
          <span className="text-sm text-gray-700">{meetup.host.name}</span>
          {meetup.host.isVerified && <Badge type="verified" size="sm" />}
          {meetup.host.isPremium && <Badge type="premium" size="sm" />}
        </div>
        
        <span className={`text-xs ${isFull ? 'text-red-500' : 'text-gray-500'}`}>
          <Users size={14} className="inline mr-1" />
          {meetup.participantCount}/{meetup.maxParticipants}
        </span>
      </div>
    </div>
  );
}