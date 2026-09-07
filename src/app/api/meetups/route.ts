import { NextResponse } from 'next/server';
import { mockMeetups } from '@/lib/mock-data';

export async function GET() {
  // TODO: Connect to real database once provisioned.
  return NextResponse.json({ meetups: mockMeetups });
}