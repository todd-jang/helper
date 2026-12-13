import { NextResponse } from 'next/server';
import { orm } from '@/prisma/db';
import { getPhoneLookupCandidates, normalizePhone } from '@/lib/auth';
import { sendSmsVerification } from '@/lib/sms';

const RESEND_COOLDOWN_MS = 30_000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body?.action as 'send' | 'confirm' | undefined;
    const rawPhone = String(body?.phone ?? '');
    const countryCode = body?.countryCode ? String(body.countryCode) : undefined;
    const locale = body?.locale === 'en' ? 'en' : 'ko';

    if (!rawPhone) {
      return NextResponse.json({ error: '휴대폰 번호를 입력해주세요.' }, { status: 400 });
    }

    const phone = normalizePhone(rawPhone, countryCode);
    const candidates = getPhoneLookupCandidates(rawPhone, countryCode);

    // Check permanent phone block across E.164 and local formats
    for (const candidate of candidates) {
      const blocked = await orm.BlockedPhone.where({ phone: candidate }).first();
      if (blocked) {
        return NextResponse.json(
          { error: '영구 차단된 전화번호로 재인증이 불가능합니다.', blocked: true },
          { status: 403 },
        );
      }
    }

    if (action === 'confirm') {
      const code = String(body?.code ?? '').trim();
      if (!code) {
        return NextResponse.json({ error: '인증번호를 입력해주세요.' }, { status: 400 });
      }

      const latest = await orm.VerificationCode
        .where((v) => v.phone.eq(phone))
        .orderBy((v) => v.createdAt.desc())
        .first();

      if (!latest || latest.code !== code) {
        return NextResponse.json({ error: '인증번호가 일치하지 않습니다.' }, { status: 400 });
      }
      if (new Date(latest.expiresAt).getTime() < Date.now()) {
        return NextResponse.json({ error: '인증번호가 만료되었습니다.' }, { status: 400 });
      }

      await orm.VerificationCode.where({ id: latest.id }).update({ verified: true });

      for (const candidate of candidates) {
        const user = await orm.User.where({ phone: candidate }).first();
        if (user) {
          await orm.User.where({ id: user.id }).update({ isPhoneVerified: true });
          break;
        }
      }

      return NextResponse.json({ verified: true, phone });
    }

    // Rate limit: 30s cooldown between SMS sends for the same phone
    const recent = await orm.VerificationCode
      .where((v) => v.phone.eq(phone))
      .orderBy((v) => v.createdAt.desc())
      .first();

    if (recent && Date.now() - new Date(recent.createdAt).getTime() < RESEND_COOLDOWN_MS) {
      return NextResponse.json(
        { error: '잠시 후(30초) 다시 요청해주세요.' },
        { status: 429 },
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    await orm.VerificationCode.create({
      phone,
      code,
      expiresAt,
      verified: false,
    });

    const smsResult = await sendSmsVerification(phone, code, locale);

    return NextResponse.json({
      sent: smsResult.sent,
      provider: smsResult.provider,
      phone,
      devCode: smsResult.devCode,
      message: '인증번호가 발송되었습니다.',
    });
  } catch (error) {
    console.error('auth/verify error:', error);
    return NextResponse.json({ error: '인증 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
