import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ notifications: [] });
  }

  const notifications = await orm.Notification
    .where({ userId: user.id })
    .orderBy((n) => n.createdAt.desc())
    .limit(30)
    .all();

  return NextResponse.json({ notifications });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  const body = await request.json();
  const id = body?.id ? Number(body.id) : null;
  if (id) {
    await orm.Notification.where({ id, userId: user.id }).update({ isRead: true });
  } else {
    await orm.Notification.where({ userId: user.id }).update({ isRead: true });
  }

  return NextResponse.json({ ok: true });
}
