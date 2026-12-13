import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { moderateAndRecordMessage } from '@/lib/moderation';
import { orm } from '@/prisma/db';

type Params = { params: Promise<{ roomId: string }> };

async function resolveChatRoom(roomIdParam: string) {
  const numericId = Number(roomIdParam);
  if (!Number.isFinite(numericId)) return null;

  let room = await orm.ChatRoom.where({ meetupId: numericId }).first();
  if (!room) {
    room = await orm.ChatRoom.where({ id: numericId }).first();
  }
  return room;
}

export async function GET(_request: Request, { params }: Params) {
  const { roomId } = await params;
  const room = await resolveChatRoom(roomId);
  if (!room) {
    return NextResponse.json({ roomId, messages: [] });
  }

  const rows = await orm.ChatMessage
    .where({ roomId: room.id, isBlocked: false })
    .include('sender')
    .orderBy((m) => m.createdAt.asc())
    .all();

  const messages = rows.map((m) => ({
    id: m.id,
    senderId: m.senderId,
    senderName: m.sender.name,
    isVerified: m.sender.isPhoneVerified,
    isPremium: m.sender.membershipType === 'PREMIUM',
    content: m.content,
    timestamp: m.createdAt,
  }));

  return NextResponse.json({ roomId: String(room.id), roomName: room.name, messages });
}

export async function POST(request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '채팅을 보내려면 로그인이 필요합니다.' }, { status: 401 });
  }

  const { roomId } = await params;
  const room = await resolveChatRoom(roomId);
  if (!room) {
    return NextResponse.json({ error: '채팅방을 찾을 수 없습니다.' }, { status: 404 });
  }

  const body = await request.json();
  const content = String(body?.content ?? '').trim();
  if (!content) {
    return NextResponse.json({ error: '메시지를 입력해주세요.' }, { status: 400 });
  }

  const mod = await moderateAndRecordMessage(user.id, content);
  if (!mod.allowed) {
    return NextResponse.json(
      {
        error: mod.reason,
        blocked: mod.blocked,
        warningCount: mod.warningCount,
      },
      { status: mod.blocked ? 403 : 400 },
    );
  }

  const created = await orm.ChatMessage.create({
    roomId: room.id,
    senderId: user.id,
    content,
    type: 'TEXT',
    isBlocked: false,
  });

  return NextResponse.json(
    {
      message: {
        id: created.id,
        senderId: user.id,
        senderName: user.name,
        isVerified: user.isPhoneVerified,
        isPremium: user.membershipType === 'PREMIUM',
        content: created.content,
        timestamp: created.createdAt,
      },
    },
    { status: 201 },
  );
}
