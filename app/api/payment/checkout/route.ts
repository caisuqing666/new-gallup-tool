import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';
  const body = await request.json().catch(() => null);
  const locale = body?.locale;
  const successPath = locale === 'en' || locale === 'zh'
    ? `/${locale}/payment/success`
    : '/payment/success';

  const res = await fetch('https://api.creem.io/v1/checkouts', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.CREEM_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      product_id: process.env.CREEM_PRODUCT_ID,
      success_url: `${appUrl}${successPath}`,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error('Creem checkout error:', err);
    return NextResponse.json({ error: '创建支付失败，请稍后重试' }, { status: 500 });
  }

  const { checkout_url } = await res.json();
  if (typeof checkout_url !== 'string' || !URL.canParse(checkout_url)) {
    return NextResponse.json({ error: '未收到有效的收银台地址' }, { status: 502 });
  }

  const checkoutUrl = new URL(checkout_url);
  if (checkoutUrl.protocol !== 'https:') {
    return NextResponse.json({ error: '未收到有效的收银台地址' }, { status: 502 });
  }
  if (locale === 'en' || locale === 'zh') {
    checkoutUrl.searchParams.set('locale', locale);
  }

  return NextResponse.json({ url: checkoutUrl.href });
}
