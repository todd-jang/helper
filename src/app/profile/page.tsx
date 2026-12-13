'use client';

import { useEffect, useState } from 'react';
import { Settings, Bell, CreditCard, Shield, LogOut, ChevronRight, Award, Download, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Badge } from '@/components/Badge';
import { useI18n } from '@/components/I18nProvider';

type ProfileUser = {
  id: number;
  name: string;
  phone: string;
  membershipType: string;
  isPhoneVerified: boolean;
  badges: Array<{ id: number; name: string }>;
};

export default function ProfilePage() {
  const router = useRouter();
  const { locale } = useI18n();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setUser(data?.user ?? null);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteAccount = async () => {
    const msg =
      locale === 'en'
        ? 'Delete your account and all personal data permanently?'
        : '계정과 모든 개인정보를 영구 삭제하시겠습니까?';
    if (!window.confirm(msg)) return;

    setDeleting(true);
    try {
      const res = await fetch('/api/account/delete', { method: 'DELETE' });
      if (res.ok) {
        await signOut({ redirect: false });
        router.push('/');
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 text-center text-sm text-gray-500">
        {locale === 'en' ? 'Loading...' : '불러오는 중...'}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-2">
          {locale === 'en' ? 'Sign in required' : '로그인이 필요합니다'}
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          {locale === 'en'
            ? 'Sign in to manage your profile, membership, and data.'
            : '프로필, 멤버십, 개인정보 관리를 위해 로그인해주세요.'}
        </p>
        <div className="flex gap-3">
          <Link href="/auth/login" className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium">
            {locale === 'en' ? 'Sign In' : '로그인'}
          </Link>
          <Link href="/auth/register" className="px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium">
            {locale === 'en' ? 'Sign Up' : '회원가입'}
          </Link>
        </div>
      </div>
    );
  }

  const isPremium = user.membershipType === 'PREMIUM';

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            {locale === 'en' ? 'My Profile' : '내 정보'}
          </h1>
          <Link href="/profile/edit" className="text-gray-500">
            <Settings size={20} />
          </Link>
        </div>
      </div>

      <div className="bg-white p-4 mb-2">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-2xl font-medium">
            {user.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">{user.name}</span>
              {user.isPhoneVerified && <Badge type="verified" size="sm" />}
              {isPremium && <Badge type="premium" size="sm" />}
            </div>
            <p className="text-sm text-gray-500">{user.phone}</p>
          </div>
        </div>
      </div>

      <div className="bg-white mb-2">
        <Link href="/profile/edit" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <Settings size={18} className="text-gray-600" />
            </div>
            <span className="text-gray-900">{locale === 'en' ? 'Edit Profile' : '프로필 수정'}</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/membership" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <CreditCard size={18} className="text-blue-600" />
            </div>
            <div>
              <span className="text-gray-900">{locale === 'en' ? 'Membership' : '유료 회원십'}</span>
              {isPremium && (
                <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                  PREMIUM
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
            <span className="text-gray-900">
              {locale === 'en' ? `My Badges (${user.badges.length})` : `내 뱃지 (${user.badges.length})`}
            </span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/notifications" className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Bell size={18} className="text-green-600" />
            </div>
            <span className="text-gray-900">{locale === 'en' ? 'Notifications' : '알림 설정'}</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>

        <Link href="/safety" className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <Shield size={18} className="text-red-600" />
            </div>
            <span className="text-gray-900">{locale === 'en' ? 'Safety Center' : '안전 센터'}</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </Link>
      </div>

      {/* GDPR / CCPA Privacy Controls */}
      <div className="bg-white mb-2">
        <a
          href="/api/account/export"
          download="helper-match-data.json"
          className="flex items-center justify-between p-4 border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center">
              <Download size={18} className="text-indigo-600" />
            </div>
            <span className="text-gray-900">
              {locale === 'en' ? 'Export My Data (JSON)' : '내 데이터 내보내기 (GDPR)'}
            </span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </a>

        <button
          type="button"
          onClick={handleDeleteAccount}
          disabled={deleting}
          className="w-full flex items-center justify-between p-4 text-left disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
              <Trash2 size={18} className="text-red-600" />
            </div>
            <span className="text-red-600">
              {locale === 'en' ? 'Delete Account Permanently' : '계정 영구 삭제 (GDPR)'}
            </span>
          </div>
        </button>
      </div>

      <div className="bg-white">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full flex items-center gap-3 p-4 text-gray-600"
        >
          <LogOut size={18} />
          <span>{locale === 'en' ? 'Sign Out' : '로그아웃'}</span>
        </button>
      </div>
    </div>
  );
}
