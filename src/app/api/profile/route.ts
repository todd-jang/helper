import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const userBadges = await orm.UserBadge
    .where({ userId: user.id })
    .include('badge')
    .all();

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      nickname: user.nickname,
      phone: user.phone,
      email: user.email,
      membershipType: user.membershipType,
      isPhoneVerified: user.isPhoneVerified,
      isIdentityVerified: user.isIdentityVerified,
      isHelper: user.isHelper,
      helperType: user.helperType,
      riskLevel: user.riskLevel,
      warningCount: user.warningCount,
      badges: userBadges.map((ub) => ub.badge),
    },
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const body = await request.json();
  const name = body?.name ? String(body.name).trim() : user.name;
  const nickname = body?.nickname !== undefined ? String(body.nickname).trim() : user.nickname;
  const email = body?.email !== undefined ? (String(body.email).trim() || null) : user.email;

  await orm.User.where({ id: user.id }).update({ name, nickname, email });

  return NextResponse.json({ ok: true });
}
