'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Phone, Lock, User, MessageSquare, Eye, EyeOff } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { COUNTRY_CODES } from '@/lib/i18n';

export default function RegisterPage() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [countryCode, setCountryCode] = useState('+82');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone, countryCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to send code.');
        return;
      }
      setCodeSent(true);
      if (data.devCode) {
        setDevCodeHint(data.devCode);
      }
    } catch {
      setError('Failed to send code.');
    }
  };

  const handleVerify = async () => {
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'confirm', phone, countryCode, code: verificationCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Invalid verification code.');
        return;
      }
      setVerified(true);
    } catch {
      setError('Verification failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!verified) {
      setError(locale === 'en' ? 'Please verify your phone number.' : '전화번호 인증을 완료해주세요.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, countryCode, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Registration failed.');
        return;
      }
      await signIn('credentials', { phone, countryCode, password, redirect: false });
      router.push('/profile');
      router.refresh();
    } catch {
      setError('Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('brand')}</h1>
          <p className="text-gray-500 mt-2">{t('registerTitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('nameLabel')}</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={locale === 'en' ? 'Your name' : '이름 입력'}
                required
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('phoneLabel')}</label>
            <div className="flex gap-2 mb-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                disabled={verified}
                aria-label="Country code"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl bg-white text-sm disabled:bg-gray-100"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-0000-0000"
                  disabled={verified}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 bg-white"
                />
              </div>
              <button
                type="button"
                onClick={handleSendCode}
                disabled={verified || phone.replace(/\D/g, '').length < 7}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium disabled:opacity-50"
              >
                {verified ? t('verifiedDone') : t('sendCode')}
              </button>
            </div>
          </div>

          {codeSent && !verified && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {locale === 'en' ? 'Verification Code' : '인증번호'}
              </label>
              {devCodeHint && (
                <p className="text-xs text-blue-600 mb-1">Dev code: {devCodeHint}</p>
              )}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <MessageSquare size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="6 digits"
                    maxLength={6}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={verificationCode.length !== 6}
                  className="px-4 py-3 bg-blue-500 text-white rounded-xl text-sm font-medium disabled:opacity-50"
                >
                  {t('verifyConfirm')}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('passwordLabel')}</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={locale === 'en' ? 'Enter password' : '비밀번호 입력'}
                required
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !verified}
            className="w-full bg-blue-500 text-white py-3 rounded-xl font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            {loading ? t('loading') : t('registerBtn')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/auth/login" className="text-sm text-blue-500 hover:underline">
            {t('loginBtn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
