import { NextResponse } from 'next/server';
import { activatePremiumMembership, verifyStripeWebhookSignature } from '@/lib/stripe';

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sigHeader = request.headers.get('stripe-signature') ?? '';
  const rawBody = await request.text();

  if (secret && !verifyStripeWebhookSignature(rawBody, sigHeader, secret)) {
    return NextResponse.json({ error: 'Invalid Stripe signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody);
    if (event?.type === 'checkout.session.completed') {
      const session = event.data?.object;
      const userId = Number(session?.metadata?.userId ?? session?.client_reference_id);
      const plan = session?.metadata?.plan === 'yearly' ? 'yearly' : 'monthly';

      if (Number.isFinite(userId)) {
        await activatePremiumMembership(userId, plan);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 400 });
  }
}
