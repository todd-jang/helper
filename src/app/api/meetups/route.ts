import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const q = searchParams.get('q')?.trim().toLowerCase();

    const meetups = await orm.Meetup
      .include('author')
      .include('participants', (p) => p.where({ status: 'APPROVED' }).count())
      .orderBy((m) => m.startTime.asc())
      .all();

    let result = meetups
      .filter((m) => !m.author.isBlocked)
      .map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        category: m.category,
        location: m.location,
        date: m.startTime,
        participantCount: m.participants,
        maxParticipants: m.maxParticipants,
        host: {
          id: m.author.id,
          name: m.author.name,
          isVerified: m.author.isPhoneVerified,
          isPremium: m.author.membershipType === 'PREMIUM',
        },
      }));

    if (category && category !== 'ALL') {
      result = result.filter((m) => m.category === category);
    }
    if (q) {
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q),
      );
    }

    return NextResponse.json({ meetups: result });
  } catch (error) {
    console.error('GET /api/meetups error:', error);
    return NextResponse.json({ error: '밋업 목록을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  if (user.isBlocked) {
    return NextResponse.json({ error: '차단된 계정입니다.' }, { status: 403 });
  }

  const body = await request.json();
  const title = String(body?.title ?? '').trim();
  const description = String(body?.description ?? '').trim();
  const location = String(body?.location ?? '').trim();
  const category = String(body?.category ?? 'REGULAR').trim();
  const maxParticipants = Math.max(2, Number(body?.maxParticipants ?? 15));
  const startTime = body?.startTime ? new Date(body.startTime).toISOString() : new Date(Date.now() + 86400000).toISOString();

  if (!title || !description || !location) {
    return NextResponse.json({ error: '제목, 설명, 장소를 모두 입력해주세요.' }, { status: 400 });
  }

  const meetup = await orm.Meetup.create({
    title,
    description,
    category,
    location,
    startTime,
    maxParticipants,
    authorId: user.id,
  });

  await orm.MeetupParticipant.create({
    userId: user.id,
    meetupId: meetup.id,
    status: 'APPROVED',
  });

  await orm.ChatRoom.create({
    meetupId: meetup.id,
    name: `${title} 채팅방`,
  });

  return NextResponse.json({ meetup }, { status: 201 });
}
