'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { useLocale, useTranslations } from 'next-intl';

interface SupportModalProps {
  onClose: () => void;
}

declare global {
  interface Window {
    Creem?: {
      openCheckout: (options: { checkoutUrl: string; locale: string }) => void;
    };
  }
}

export default function SupportModal({ onClose }: SupportModalProps) {
  const locale = useLocale();
  const t = useTranslations('support');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [embedReady, setEmbedReady] = useState(false);
  const checkoutRequest = useRef<AbortController | null>(null);

  useEffect(() => () => checkoutRequest.current?.abort(), []);

  const handleCheckout = async (hosted = false) => {
    if (checkoutRequest.current) return;
    const request = new AbortController();
    checkoutRequest.current = request;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
        signal: request.signal,
      });
      const data = await res.json();
      if (request.signal.aborted) return;
      if (!res.ok || typeof data.url !== 'string' || !data.url) {
        setError(t('checkoutFailed'));
        return;
      }

      if (hosted || !window.Creem?.openCheckout) {
        window.location.assign(data.url);
        return;
      }

      window.Creem.openCheckout({
        checkoutUrl: data.url,
        locale: locale === 'zh' ? 'zh-CN' : 'en-US',
      });
      onClose();
    } catch {
      if (!request.signal.aborted) setError(t('networkError'));
    } finally {
      checkoutRequest.current = null;
      if (!request.signal.aborted) setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Script
        src="https://www.creem.io/embed.js"
        strategy="afterInteractive"
        onReady={() => setEmbedReady(typeof window.Creem?.openCheckout === 'function')}
        onError={() => setError(t('embedFailed'))}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-title"
        className="relative bg-white rounded-2xl max-w-sm max-h-[90vh] overflow-y-auto w-full p-8 shadow-2xl"
      >
        <button
          onClick={onClose}
          aria-label={t('close')}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl leading-none"
        >
          ×
        </button>

        <div className="text-center mb-6">
          <h2 id="support-title" className="text-xl font-semibold text-gray-900 mb-1">{t('title')}</h2>
          <p className="text-gray-500 text-sm">{t('description')}</p>
        </div>

        {/* 价格展示 */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
          <span className="text-3xl font-bold text-gray-900">$5.99</span>
          <p className="text-gray-500 text-sm mt-1">{t('paymentTerms')}</p>
        </div>

        {error && <p role="alert" className="text-red-500 text-xs mb-3 text-center">{error}</p>}

        <button
          onClick={() => handleCheckout()}
          disabled={loading || !embedReady}
          className="w-full bg-brand text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? t('openingCheckout') : t('checkout')}
        </button>
        <button
          onClick={() => handleCheckout(true)}
          disabled={loading}
          className="w-full mt-3 py-2 text-sm text-text-secondary underline hover:text-brand-dark disabled:opacity-50"
        >
          {t('hostedCheckout')}
        </button>
      </div>
    </div>
  );
}
