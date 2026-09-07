import { NextResponse } from 'next/server';
import { mockHelpers } from '@/lib/mock-data';

export async function GET() {
  // TODO: Connect to real database via src/lib/prisma.ts once a DB is provisioned.
  return NextResponse.json(mockHelpers);
}