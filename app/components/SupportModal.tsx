'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

interface SupportModalProps {
  onClose: () => void;
}

export default function SupportModal({ onClose }: SupportModalProps) {
  const locale = useLocale();
  const t = useTranslations('support');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 发起 Creem 支付（跳转到 Creem 收银台）
  const handleCheckout = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(t('checkoutFailed'));
        setLoading(false);
      }
    } catch {
      setError(t('networkError'));
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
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
          onClick={handleCheckout}
          disabled={loading}
          className="w-full bg-brand text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? t('openingCheckout') : t('checkout')}
        </button>
      </div>
    </div>
  );
}
