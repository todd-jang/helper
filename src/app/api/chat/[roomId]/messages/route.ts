import { NextResponse } from 'next/server';
import { mockChatMessages } from '@/lib/mock-data';

type Params = { params: Promise<{ roomId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { roomId } = await params;
  // TODO: Wire to DB once provisioned.
  return NextResponse.json({ roomId, messages: mockChatMessages });
}