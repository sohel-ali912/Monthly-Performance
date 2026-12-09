import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { generateEmployeeTrendSummary } from '../services/aiService';
import {
  PerformanceReview,
  TrendSummaryResult,
  UserAccount,
} from '../types';

interface TrendInsightsCardProps {
  employee: UserAccount;
  reviews: PerformanceReview[];
  onOpenSetup: () => void;
  rolePerspective: 'manager' | 'employee';
}

export const TrendInsightsCard: React.FC<TrendInsightsCardProps> = ({
  employee,
  reviews,
  onOpenSetup,
  rolePerspective,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missingKey, setMissingKey] = useState(false);
  const [result, setResult] = useState<TrendSummaryResult | null>(null);

  const employeeReviews = reviews
    .filter((r) => r.employee_id === employee.id)
    .sort((a, b) => a.review_month.localeCompare(b.review_month));

  const recentThree = employeeReviews.slice(-3);

  // Reset cached summary when switching selected employee or when a new review is saved
  const reviewSignature = recentThree
    .map((r) => `${r.review_month}:${r.score}:${r.comment.length}`)
    .join('|');

  useEffect(() => {
    setResult(null);
    setError(null);
    setMissingKey(false);
  }, [employee.id, reviewSignature]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setMissingKey(false);
    try {
      const response = await generateEmployeeTrendSummary(employee, recentThree);
      setResult(response.result);
    } catch (err) {
      if (err instanceof Error && err.name === 'MissingGeminiKeyError') {
        setMissingKey(true);
      }
      setError(
        err instanceof Error ? err.message : 'Unable to generate AI summary.'
      );
    } finally {
      setLoading(false);
    }
  };

  const trajectoryMeta = {
    improving: {
      label: 'Improving Trend',
      badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
      icon: ArrowUpRight,
    },
    steady: {
      label: 'Steady Performance',
      badge: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
      icon: ArrowRight,
    },
    declining: {
      label: 'Declining Trend',
      badge: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
      icon: ArrowDownRight,
    },
    'needs-attention': {
      label: 'Needs Attention',
      badge: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
      icon: AlertTriangle,
    },
  };

  return (
    <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/30 to-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              AI 3-Month Trend & Action Plan
            </h3>
            <p className="text-xs text-slate-500">
              {recentThree.length > 0
                ? `Synthesizes ${employee.name}'s last ${recentThree.length} monthly check-ins (${recentThree
                    .map((r) => r.review_month)
                    .join(', ')}) via Gemini.`
                : 'No monthly check-ins recorded yet.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading || recentThree.length === 0}
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analyzing...
            </>
          ) : result ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh AI Summary
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Generate AI Summary
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <p className="font-medium">{error}</p>
          {missingKey && (
            <button
              type="button"
              onClick={onOpenSetup}
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Configure Gemini API Key
            </button>
          )}
        </div>
      )}

      {!result && !loading && !error && (
        <div className="mt-4 rounded-xl border border-dashed border-indigo-200 bg-white/70 p-4 text-xs text-slate-600">
          {rolePerspective === 'manager'
            ? `Click "Generate AI Summary" to summarize ${employee.name}'s 3-month trajectory and generate concrete coaching actions if scores dipped.`
            : 'Click "Generate AI Summary" to get a plain-English summary of your 3-month progress and tailored next-month growth actions.'}
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(() => {
              const meta = trajectoryMeta[result.trajectory];
              const Icon = meta.icon;
              return (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.badge}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {meta.label}
                </span>
              );
            })()}

            {result.isLowScorerAlert && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                Coaching Plan Recommended
              </span>
            )}
          </div>

          <p className="rounded-xl bg-white p-3.5 text-sm leading-relaxed text-slate-800 ring-1 ring-slate-200/80">
            {result.summary}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-emerald-50/70 p-3.5 ring-1 ring-emerald-200/70">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Observed Strengths
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {result.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-amber-50/70 p-3.5 ring-1 ring-amber-200/70">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5" />
                Focus Areas
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {result.focusAreas.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className={`rounded-xl p-4 ring-1 ${
              result.isLowScorerAlert
                ? 'bg-rose-50/60 ring-rose-200'
                : 'bg-indigo-50/60 ring-indigo-200'
            }`}
          >
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-900">
              <Lightbulb className="h-4 w-4 text-indigo-600" />
              {result.isLowScorerAlert
                ? 'Recommended 30-Day Improvement Actions'
                : 'Next-Month Growth Actions'}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-800">
              {result.improvementActions.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-semibold text-indigo-700">{idx + 1}.</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
