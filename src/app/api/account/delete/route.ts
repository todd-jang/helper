import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  // If the user was blocked, keep their phone in BlockedPhone to prevent ban evasion.
  if (user.isBlocked) {
    const existing = await orm.BlockedPhone.where({ phone: user.phone }).first();
    if (!existing) {
      await orm.BlockedPhone.create({
        phone: user.phone,
        reason: user.blockReason ?? '영구 차단된 계정 탈퇴 기록',
      });
    }
  }

  await orm.User.where({ id: user.id }).delete();

  return NextResponse.json({ deleted: true });
}
