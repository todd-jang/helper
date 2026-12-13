import { createHmac, timingSafeEqual } from 'node:crypto';
import { orm } from '@/prisma/db';
import type { Locale } from './i18n';

export async function activatePremiumMembership(
  userId: number,
  plan: 'monthly' | 'yearly' = 'monthly',
) {
  const days = plan === 'yearly' ? 365 : 30;
  const expiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  const updated = await orm.User.where({ id: userId }).update({
    membershipType: 'PREMIUM',
    membershipExpiry: expiry,
  });

  const premiumBadge = await orm.Badge.where({ name: '프리미엄 회원' }).first();
  if (premiumBadge) {
    const existing = await orm.UserBadge
      .where({ userId, badgeId: premiumBadge.id })
      .first();
    if (!existing) {
      await orm.UserBadge.create({ userId, badgeId: premiumBadge.id });
    }
  }

  await orm.Notification.create({
    userId,
    title: '프리미엄 멤버십 가입 완료',
    content:
      plan === 'yearly'
        ? '연간 프리미엄 멤버십이 활성화되었습니다.'
        : '₩49,000/월 프리미엄 멤버십이 활성화되었습니다.',
    type: 'SYSTEM',
    link: '/membership',
  });

  return {
    membershipType: updated?.membershipType ?? 'PREMIUM',
    membershipExpiry: expiry,
  };
}

export async function createStripeCheckoutSession({
  userId,
  plan,
  locale,
  origin,
}: {
  userId: number;
  plan: 'monthly' | 'yearly';
  locale: Locale;
  origin: string;
}): Promise<{ mode: 'stripe'; checkoutUrl: string } | { mode: 'sandbox' }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return { mode: 'sandbox' };
  }

  const isEn = locale === 'en';
  const currency = isEn ? 'usd' : 'krw';
  const unitAmount = isEn
    ? plan === 'yearly'
      ? 39000 // $390.00 in cents
      : 3900 // $39.00 in cents
    : plan === 'yearly'
      ? 499000
      : 49000;

  const params = new URLSearchParams({
    mode: 'payment',
    success_url: `${origin}/membership?success=true`,
    cancel_url: `${origin}/membership?canceled=true`,
    client_reference_id: String(userId),
    'metadata[userId]': String(userId),
    'metadata[plan]': plan,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': currency,
    'line_items[0][price_data][unit_amount]': String(unitAmount),
    'line_items[0][price_data][product_data][name]':
      isEn
        ? `HelperMatch Premium (${plan})`
        : `헬퍼매치 프리미엄 멤버십 (${plan === 'yearly' ? '연간' : '월간'})`,
  });

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  const data = await res.json();
  if (!res.ok || !data?.url) {
    throw new Error(data?.error?.message ?? 'Stripe Checkout session creation failed');
  }

  return { mode: 'stripe', checkoutUrl: data.url as string };
}

export function verifyStripeWebhookSignature(
  payload: string,
  sigHeader: string,
  secret: string,
): boolean {
  const parts = sigHeader.split(',').reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split('=');
    if (k && v) acc[k] = v;
    return acc;
  }, {});

  const timestamp = parts['t'];
  const signature = parts['v1'];
  if (!timestamp || !signature) return false;

  const signedPayload = `${timestamp}.${payload}`;
  const expected = createHmac('sha256', secret).update(signedPayload).digest('hex');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;

  return timingSafeEqual(sigBuf, expBuf);
}
