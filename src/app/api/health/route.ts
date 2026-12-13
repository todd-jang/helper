import { NextResponse } from 'next/server';
import { orm } from '@/prisma/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await orm.User.first();
    return NextResponse.json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      { status: 'error', db: 'disconnected', timestamp: new Date().toISOString() },
      { status: 503 },
    );
  }
}
