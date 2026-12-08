'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

export default function PaymentSuccessPage() {
  const locale = useLocale();
  const t = useTranslations('paymentSuccess');

  return (
    <main className="min-h-screen flex items-center justify-center bg-bg-primary">
      <div className="text-center max-w-md px-6">
        <h1 className="text-2xl font-semibold text-text-primary mb-3">{t('title')}</h1>
        <p className="text-text-secondary mb-6">{t('description')}</p>
        <Link
          href={`/${locale}`}
          className="inline-block bg-brand text-white px-8 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          {t('start')}
        </Link>
      </div>
    </main>
  );
}
