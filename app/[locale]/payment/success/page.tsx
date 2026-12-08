'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('paymentSuccess');
  const email = searchParams.get('email') || '';

  useEffect(() => {
    if (email) {
      localStorage.setItem('gallup_user_email', email);
      localStorage.setItem('gallup_paid', 'true');
    }
  }, [email]);

  return (
    <div className="text-center max-w-md px-6">
      <div className="text-5xl mb-6">🎉</div>
      <h1 className="text-2xl font-semibold text-text-primary mb-3">
        {t('title')}
      </h1>
      <p className="text-text-secondary mb-2">{t('thanks')}</p>
      {email && (
        <p className="text-text-secondary text-sm mb-8">
          {t('email')} <span className="text-brand font-medium">{email}</span>
        </p>
      )}
      <button
        onClick={() => router.push(`/${locale}`)}
        className="bg-brand text-white px-8 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
      >
        {t('start')}
      </button>
    </div>
  );
}

export default function PaymentSuccessPage() {
  const t = useTranslations('common');
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary">
      <Suspense fallback={<div className="text-text-secondary">{t('loading')}</div>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
