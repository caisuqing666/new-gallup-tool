'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useLocale } from 'next-intl';
import type { Locale } from '@/i18n/config';
import LandingPage from '../components/LandingPage';
import PathSelectionPage from '../components/PathSelectionPage';
import ScenarioPage from '../components/ScenarioPage';
import StrengthsPage from '../components/StrengthsPage';
import InputPage from '../components/InputPage';
import LoadingPage from '../components/LoadingPage';
import ResultPage from '../components/ResultPage';
import GuideResultPage from '../components/GuideResultPage';
import CareerResultPage from '../components/CareerResultPage';
import OcrUploadWithTesseract from '../components/OcrUploadWithTesseract';
import ReportResultPlaceholder from '../components/ReportResultPlaceholder';
import PaywallModal from '../components/PaywallModal';
import { useStepMachine } from '../hooks/useStepMachine';
import { GallupResult } from '@/lib/types';
import { ALL_STRENGTHS } from '@/lib/gallup-strengths';
import { generateMockResult } from '@/lib/mock-data';
import { generateMockGuideResult } from '@/lib/strength-guide';
import { generateMockCareerResult } from '@/lib/mock-career';
import { generateMockReportResult } from '@/lib/mock-report';
import { addHistory } from '@/lib/history';

export default function Home() {
  const locale: Locale = useLocale() === 'en' ? 'en' : 'zh';
  const { state, actions } = useStepMachine();
  const [mounted, setMounted] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 确保 hydration 匹配
  useEffect(() => {
    setMounted(true);
    // 从 localStorage 恢复付费状态
    const storedEmail = localStorage.getItem('gallup_user_email');
    const storedPaid = localStorage.getItem('gallup_paid');
    if (storedEmail && storedPaid === 'true') {
      // 二次验证后端确认
      fetch(`/api/payment/verify?email=${encodeURIComponent(storedEmail)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.paid) setIsPaid(true);
          else {
            localStorage.removeItem('gallup_paid');
          }
        })
        .catch(() => {});
    }
  }, []);

  // 取消生成
  const handleCancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    actions.back();
  }, [actions]);

  // 提交表单，生成方案
  useEffect(() => {
    if (state.step === 'loading' && !state.resultData && !state.guideData) {
      // 付费检查：未付费则弹出付费墙，回退到上一步
      if (!isPaid) {
        actions.back();
        setShowPaywall(true);
        return;
      }

      // 创建新的 AbortController
      abortControllerRef.current = new AbortController();

      const generateResult = async () => {
        try {
          // 根据路径选择不同的 API
          if (state.path === 'career-match') {
            // 职业匹配路径
            const response = await fetch('/api/career', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                strengths: state.formData.strengths,
                locale,
              }),
              signal: abortControllerRef.current?.signal,
            });

            if (!response.ok) {
              throw new Error('生成职业匹配失败');
            }

            const responseJson = await response.json();
            const usedMockFallback = responseJson.metadata?.usedMockFallback ?? false;
            actions.careerSuccess(responseJson.data, usedMockFallback);
          } else if (state.path === 'strength-guide') {
            // 优势指南路径
            const response = await fetch('/api/guide', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                strengths: state.formData.strengths,
                locale,
              }),
              signal: abortControllerRef.current?.signal,
            });

            if (!response.ok) {
              throw new Error('生成优势指南失败');
            }

            const responseJson = await response.json();
            const usedMockFallback = responseJson.metadata?.usedMockFallback ?? false;
            actions.guideSuccess(responseJson.data, usedMockFallback);
          } else if (state.path === 'breakthrough') {
            // 突破方案路径（现有功能）
            const response = await fetch('/api/generate', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                scenario: state.formData.scenario,
                strengths: state.formData.strengths,
                confusion: state.formData.confusion,
                locale,
              }),
              signal: abortControllerRef.current?.signal,
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: '生成方案失败' }));
              throw new Error(errorData.error || '生成方案失败');
            }

            const responseJson = await response.json();
            const usedMockFallback = responseJson.metadata?.usedMockFallback ?? false;
            actions.submitSuccess(responseJson.data, usedMockFallback);
          } else {
            // 其他路径暂时使用 mock
            throw new Error('该功能即将推出');
          }
        } catch (error) {
          console.error('Error generating result:', error);

          // 根据路径使用不同的 mock 数据
          if (state.path === 'career-match') {
            const mockData = generateMockCareerResult(state.formData.strengths, locale);
            actions.careerSuccess(mockData, true);
          } else if (state.path === 'strength-guide') {
            const mockData = generateMockGuideResult(state.formData.strengths);
            actions.guideSuccess(mockData, true);
          } else {
            const mockData = generateMockResult(
              state.formData.scenario || '',
              state.formData.strengths,
              state.formData.confusion
            );
            actions.submitSuccess(mockData, true);
          }
        }
      };

      generateResult();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step, state.path, isPaid]);

  const handleSave = (savedData: GallupResult) => {
    console.log('用户保存了方案:', {
      scenario: state.formData.scenario,
      strengthsCount: state.formData.strengths.length,
      timestamp: new Date().toISOString(),
    });

    // 添加到历史记录
    addHistory({
      scenario: state.formData.scenario || 'work-decision',
      strengths: state.formData.strengths,
      confusion: state.formData.confusion,
      result: savedData,
    });
  };

  // hydration 前显示占位符
  if (!mounted) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // 渲染当前步骤（使用状态机统一管理）
  let pageContent: React.ReactNode;
  switch (state.step) {
    case 'landing':
      pageContent = <LandingPage onStart={actions.start} />;
      break;

    case 'path-selection':
      pageContent = (
        <PathSelectionPage
          onSelectPath={actions.selectPath}
          onBack={actions.back}
        />
      );
      break;

    case 'scenario':
      pageContent = (
        <ScenarioPage
          selectedScenario={state.formData.scenario}
          onSelectScenario={actions.selectScenario}
          onNext={actions.nextToStrengths}
          onBack={actions.back}
        />
      );
      break;

    case 'strengths': {
      // 根据路径决定下一步的处理
      const handleNext = () => {
        if (state.path === 'breakthrough') {
          // 突破方案需要输入困惑
          actions.nextToInput();
        } else {
          // 其他路径直接生成
          actions.nextToLoading();
        }
      };

      pageContent = (
        <StrengthsPage
          selectedStrengths={state.formData.strengths}
          onSelectStrength={(strengthId) => {
            if (state.formData.strengths.includes(strengthId)) {
              actions.deselectStrength(strengthId);
            } else {
              actions.selectStrength(strengthId);
            }
          }}
          onMoveUp={actions.moveStrengthUp}
          onMoveDown={actions.moveStrengthDown}
          onNext={handleNext}
          onBack={actions.back}
          path={state.path}
        />
      );
      break;
    }

    case 'input':
      pageContent = (
        <InputPage
          selectedStrengths={state.formData.strengths}
          confusion={state.formData.confusion}
          onConfusionChange={actions.updateConfusion}
          onSubmit={actions.submit}
          onBack={actions.back}
        />
      );
      break;

    case 'loading':
      pageContent = (
        <LoadingPage
          selectedStrengths={state.formData.strengths}
          confusion={state.formData.confusion}
          onCancel={handleCancelGeneration}
        />
      );
      break;

    case 'result':
      pageContent = state.resultData ? (
        <ResultPage
          explainData={state.resultData.explain}
          decideData={state.resultData.decide}
          onSave={handleSave}
          onRegenerate={actions.regenerate}
          onBack={actions.back}
        />
      ) : (
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-600">加载中...</p>
        </div>
      );
      break;

    case 'guide-result':
      pageContent = state.guideData ? (
        <GuideResultPage
          guideData={state.guideData}
          strengths={state.formData.strengths}
          onRegenerate={actions.regenerate}
          onBack={actions.back}
        />
      ) : (
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-600">加载中...</p>
        </div>
      );
      break;

    case 'career-result':
      pageContent = state.careerData ? (
        <CareerResultPage
          careerData={state.careerData}
          strengths={state.formData.strengths}
          onRegenerate={actions.regenerate}
          onBack={actions.back}
        />
      ) : (
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-600">加载中...</p>
        </div>
      );
      break;

    case 'ocr-upload':
      return (
        <OcrUploadWithTesseract
          onNext={async (strengths) => {
            // OCR 识别完成后，自动设置优势
            strengths.forEach(strengthId => {
              if (!state.formData.strengths.includes(strengthId)) {
                actions.selectStrength(strengthId);
              }
            });

            // 准备优势数据（包含排名和领域信息）
            const top5Strengths = strengths.map((strengthId, index) => {
              const strength = ALL_STRENGTHS.find(s => s.id === strengthId);
              return {
                rank: index + 1,
                name: strength?.name || strengthId,
                domain: strength?.domain || '未知领域',
              };
            });

            try {
              // 调用报告解读 API
              const response = await fetch('/api/interpret', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  strengths: top5Strengths,
                  useAi: true,
                  locale,
                }),
              });

              if (!response.ok) {
                throw new Error('生成解读失败');
              }

              const responseJson = await response.json();
              const usedMockFallback = responseJson.metadata?.usedMockFallback ?? false;
              actions.reportSuccess(responseJson.data, usedMockFallback);
            } catch (error) {
              console.error('解读生成失败，使用 Mock 数据:', error);
              // 降级到 Mock 数据
              const mockData = generateMockReportResult(state.formData.strengths);
              actions.reportSuccess(mockData, true);
            }
          }}
          onBack={actions.back}
        />
      );
      break;

    case 'report-result':
      pageContent = state.reportData ? (
        <ReportResultPlaceholder
          reportData={state.reportData}
          onBack={actions.back}
        />
      ) : (
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-600">加载中...</p>
        </div>
      );
      break;

    default:
      pageContent = <LandingPage onStart={actions.start} />;
  }

  return (
    <>
      {pageContent}
      {showPaywall && (
        <PaywallModal
          onSuccess={(email) => {
            setIsPaid(true);
            setShowPaywall(false);
          }}
          onClose={() => setShowPaywall(false)}
        />
      )}
    </>
  );
}
