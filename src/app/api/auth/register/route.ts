import { NextResponse } from 'next/server';
import { orm } from '@/prisma/db';
import { getPhoneLookupCandidates, hashPassword, normalizePhone } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawPhone = String(body?.phone ?? '');
    const countryCode = body?.countryCode ? String(body.countryCode) : undefined;
    const name = String(body?.name ?? '').trim();
    const password = String(body?.password ?? '');
    const nickname = body?.nickname ? String(body.nickname).trim() : null;
    const isHelper = Boolean(body?.isHelper);
    const helperType = isHelper ? (body?.helperType === 'SENIOR' ? 'SENIOR' : 'GENERAL') : null;

    if (!rawPhone || !name || !password) {
      return NextResponse.json(
        { error: '휴대폰 번호, 이름, 비밀번호를 모두 입력해주세요.' },
        { status: 400 },
      );
    }

    const phone = normalizePhone(rawPhone, countryCode);
    const candidates = getPhoneLookupCandidates(rawPhone, countryCode);

    // Prevent re-registration of permanently blocked phone numbers
    for (const candidate of candidates) {
      const blocked = await orm.BlockedPhone.where({ phone: candidate }).first();
      if (blocked) {
        return NextResponse.json(
          { error: '영구 차단된 전화번호로 가입할 수 없습니다.' },
          { status: 403 },
        );
      }
    }

    for (const candidate of candidates) {
      const existing = await orm.User.where({ phone: candidate }).first();
      if (existing) {
        return NextResponse.json(
          { error: '이미 가입된 휴대폰 번호입니다.' },
          { status: 409 },
        );
      }
    }

    const latestVerification = await orm.VerificationCode
      .where((v) => v.phone.eq(phone))
      .orderBy((v) => v.createdAt.desc())
      .first();

    const isPhoneVerified = Boolean(latestVerification?.verified);

    const user = await orm.User.create({
      phone,
      name,
      nickname,
      passwordHash: hashPassword(password),
      membershipType: 'FREE',
      isPhoneVerified,
      isIdentityVerified: false,
      riskLevel: isPhoneVerified ? 'LOW' : 'MEDIUM',
      isHelper,
      helperType,
    });

    if (isPhoneVerified) {
      const badge = await orm.Badge.where({ name: '본인인증 완료' }).first();
      if (badge) {
        await orm.UserBadge.create({ userId: user.id, badgeId: badge.id });
      }
    }

    if (isHelper) {
      await orm.HelperProfile.create({
        userId: user.id,
        category: String(body?.category ?? '청소'),
        categoriesJson: JSON.stringify([String(body?.category ?? '청소')]),
        location: String(body?.location ?? '강남구'),
        price: Number(body?.price ?? 30000),
        isElderly: helperType === 'SENIOR',
        bio: String(body?.bio ?? '안녕하세요, 친절하게 도와드리겠습니다.'),
      });
    }

    await orm.Notification.create({
      userId: user.id,
      title: '헬퍼매치 가입을 환영합니다!',
      content: isPhoneVerified
        ? '휴대폰 인증이 완료되어 안전하게 서비스를 이용하실 수 있습니다.'
        : '휴대폰 인증을 완료하면 더 높은 신뢰도를 얻을 수 있습니다.',
      type: 'SYSTEM',
      link: '/profile',
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          isPhoneVerified: user.isPhoneVerified,
          membershipType: user.membershipType,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('auth/register error:', error);
    return NextResponse.json({ error: '회원가입 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
