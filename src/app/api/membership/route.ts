import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { activatePremiumMembership, createStripeCheckoutSession } from '@/lib/stripe';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  return NextResponse.json({
    membershipType: user.membershipType,
    membershipExpiry: user.membershipExpiry,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }

  let plan: 'monthly' | 'yearly' = 'monthly';
  let locale: 'ko' | 'en' = 'ko';
  try {
    const body = await request.json();
    if (body?.plan === 'yearly') plan = 'yearly';
    if (body?.locale === 'en') locale = 'en';
  } catch {
    // empty body defaults to monthly / ko
  }

  const origin = new URL(request.url).origin;
  const session = await createStripeCheckoutSession({
    userId: user.id,
    plan,
    locale,
    origin,
  });

  if (session.mode === 'stripe') {
    return NextResponse.json({
      mode: 'stripe',
      checkoutUrl: session.checkoutUrl,
    });
  }

  const activated = await activatePremiumMembership(user.id, plan);
  return NextResponse.json({
    mode: 'sandbox',
    ...activated,
  });
}
