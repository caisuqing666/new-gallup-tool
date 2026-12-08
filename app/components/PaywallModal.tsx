'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

interface PaywallModalProps {
  onSuccess: (email: string) => void;
  onClose: () => void;
}

export default function PaywallModal({ onSuccess, onClose }: PaywallModalProps) {
  const locale = useLocale();
  const t = useTranslations('paywall');
  const [loading, setLoading] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [showVerify, setShowVerify] = useState(false);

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

  // 已购买用邮箱验证
  const handleVerify = async () => {
    if (!verifyEmail || !verifyEmail.includes('@')) {
      setError(t('invalidEmail'));
      return;
    }
    setVerifying(true);
    setError('');
    try {
      const res = await fetch(`/api/payment/verify?email=${encodeURIComponent(verifyEmail)}`);
      const data = await res.json();
      if (data.paid) {
        localStorage.setItem('gallup_user_email', verifyEmail);
        localStorage.setItem('gallup_paid', 'true');
        onSuccess(verifyEmail);
      } else {
        setError(t(res.ok ? 'purchaseNotFound' : 'verifyFailed'));
      }
    } catch {
      setError(t('verifyFailed'));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="paywall-title"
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
          <div className="text-4xl mb-3">🔓</div>
          <h2 id="paywall-title" className="text-xl font-semibold text-gray-900 mb-1">{t('title')}</h2>
          <p className="text-gray-500 text-sm">{t('paymentTerms')}</p>
        </div>

        {/* 价格展示 */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
          <span className="text-3xl font-bold text-gray-900">$5.99</span>
          <p className="text-gray-500 text-sm mt-1">{t('accessTerms')}</p>
        </div>

        {error && <p role="alert" className="text-red-500 text-xs mb-3 text-center">{error}</p>}

        {/* 立即支付 */}
        {!showVerify ? (
          <>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-brand text-white py-3 rounded-xl font-medium mb-3 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? t('openingCheckout') : t('unlock')}
            </button>
            <button
              onClick={() => { setShowVerify(true); setError(''); }}
              className="w-full text-gray-500 text-sm py-2 hover:text-gray-700 transition-colors"
            >
              {t('alreadyPurchased')}
            </button>
          </>
        ) : (
          <>
            <input
              type="email"
              aria-label={t('email')}
              placeholder={t('email')}
              value={verifyEmail}
              onChange={(e) => { setVerifyEmail(e.target.value); setError(''); }}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <button
              onClick={handleVerify}
              disabled={verifying}
              className="w-full bg-brand text-white py-3 rounded-xl font-medium mb-3 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {verifying ? t('verifying') : t('verify')}
            </button>
            <button
              onClick={() => { setShowVerify(false); setError(''); }}
              className="w-full text-gray-500 text-sm py-2 hover:text-gray-700 transition-colors"
            >
              {t('back')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
