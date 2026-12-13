import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const [badges, helperProfile, meetups, marketItems, chatMessages, reviewsGiven, notifications] =
    await Promise.all([
      orm.UserBadge.where({ userId: user.id }).include('badge').all(),
      orm.HelperProfile.where({ userId: user.id }).first(),
      orm.Meetup.where({ authorId: user.id }).all(),
      orm.MarketItem.where({ sellerId: user.id }).all(),
      orm.ChatMessage.where({ senderId: user.id }).all(),
      orm.Review.where({ authorId: user.id }).all(),
      orm.Notification.where({ userId: user.id }).all(),
    ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    user: {
      id: user.id,
      phone: user.phone,
      email: user.email,
      name: user.name,
      nickname: user.nickname,
      membershipType: user.membershipType,
      isPhoneVerified: user.isPhoneVerified,
      createdAt: user.createdAt,
    },
    badges: badges.map((b) => b.badge),
    helperProfile,
    meetups,
    marketItems,
    chatMessages,
    reviewsGiven,
    notifications,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="helper-match-data.json"',
    },
  });
}
