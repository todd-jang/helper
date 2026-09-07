import { NextResponse } from 'next/server';
import { mockMarketItems } from '@/lib/mock-data';

export async function GET() {
  // TODO: Connect to real database once provisioned.
  return NextResponse.json({ items: mockMarketItems });
}