import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.CREEM_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('Creem webhook secret is not configured');
    return NextResponse.json({ error: 'Webhook unavailable' }, { status: 503 });
  }

  const body = await req.text();
  const signature = Buffer.from(req.headers.get('creem-signature') || req.headers.get('x-creem-signature') || '');
  const expected = Buffer.from(crypto.createHmac('sha256', webhookSecret).update(body).digest('hex'));
  if (signature.length !== expected.length || !crypto.timingSafeEqual(signature, expected)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (!event || typeof event !== 'object' || Array.isArray(event)) {
    return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
  }

  // 保存自愿支持的付款记录。报告访问不依赖这张表。
  const eventType = event.eventType as string;
  if (eventType === 'checkout.completed' || eventType === 'payment.succeeded') {
    const obj = (event.object || event.data) as Record<string, unknown>;
    const customer = obj?.customer as Record<string, unknown> | undefined;
    const email = (customer?.email as string) || (event.customer_email as string);
    const orderId = (obj?.id as string) || (obj?.order_id as string);

    if (email) {
      const { error } = await supabaseAdmin.from('user_licenses').upsert(
        {
          email,
          paid: true,
          paid_at: new Date().toISOString(),
          creem_order_id: orderId || null,
        },
        { onConflict: 'email' }
      );

      if (error) {
        console.error('Supabase upsert error:', error);
        return NextResponse.json({ error: 'DB error' }, { status: 500 });
      }

      console.info('Creem support payment recorded');
    }
  }

  return NextResponse.json({ received: true });
}
