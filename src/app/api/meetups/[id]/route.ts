import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const meetupId = Number(id);
  if (!Number.isFinite(meetupId)) {
    return NextResponse.json({ error: '잘못된 밋업 ID입니다.' }, { status: 400 });
  }

  const meetup = await orm.Meetup
    .where({ id: meetupId })
    .include('author')
    .include('participants', (p) => p.where({ status: 'APPROVED' }).include('user'))
    .first();

  if (!meetup) {
    return NextResponse.json({ error: '밋업을 찾을 수 없습니다.' }, { status: 404 });
  }

  const currentUser = await getCurrentUser();
  const isJoined = currentUser
    ? meetup.participants.some((p) => p.userId === currentUser.id)
    : false;

  return NextResponse.json({
    meetup: {
      id: meetup.id,
      title: meetup.title,
      description: meetup.description,
      category: meetup.category,
      location: meetup.location,
      date: meetup.startTime,
      maxParticipants: meetup.maxParticipants,
      participantCount: meetup.participants.length,
      isJoined,
      host: {
        id: meetup.author.id,
        name: meetup.author.name,
        isVerified: meetup.author.isPhoneVerified,
        isPremium: meetup.author.membershipType === 'PREMIUM',
      },
      participants: meetup.participants.map((p) => ({
        id: p.user.id,
        name: p.user.name,
        isVerified: p.user.isPhoneVerified,
      })),
    },
  });
}

export async function POST(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  if (user.isBlocked) {
    return NextResponse.json({ error: '차단된 계정입니다.' }, { status: 403 });
  }

  const { id } = await params;
  const meetupId = Number(id);
  if (!Number.isFinite(meetupId)) {
    return NextResponse.json({ error: '잘못된 밋업 ID입니다.' }, { status: 400 });
  }

  const existing = await orm.MeetupParticipant
    .where({ userId: user.id, meetupId })
    .first();

  if (existing) {
    return NextResponse.json({ joined: true, message: '이미 참여 중인 밋업입니다.' });
  }

  await orm.MeetupParticipant.create({
    userId: user.id,
    meetupId,
    status: 'APPROVED',
  });

  return NextResponse.json({ joined: true }, { status: 201 });
}
