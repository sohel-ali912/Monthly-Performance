import React, { useMemo } from 'react';
import {
  Award,
  Calendar,
  Clock,
  MessageSquareQuote,
  TrendingUp,
  User,
} from 'lucide-react';
import { PerformanceReview, UserAccount } from '../types';
import { getScoreStyles, ScoreBadge } from './ScoreBadge';
import { TrendInsightsCard } from './TrendInsightsCard';

interface EmployeeDashboardProps {
  employee: UserAccount;
  reviews: PerformanceReview[];
  onOpenSetup: () => void;
}

function formatMonthLabel(ym: string): string {
  const [yearStr, monthStr] = ym.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return ym;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({
  employee,
  reviews,
  onOpenSetup,
}) => {
  const myReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === employee.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, employee.id]
  );

  const stats = useMemo(() => {
    if (myReviews.length === 0) {
      return {
        latest: null,
        threeMonthAvg: 0,
        bestDimension: '—',
      };
    }

    const latest = myReviews[0];
    const recentThree = myReviews.slice(0, 3);
    const threeMonthAvg =
      recentThree.reduce((sum, r) => sum + r.score, 0) / recentThree.length;

    const avgOQ =
      recentThree.reduce((s, r) => s + r.output_quality, 0) / recentThree.length;
    const avgAtt =
      recentThree.reduce((s, r) => s + r.attendance, 0) / recentThree.length;
    const avgTW =
      recentThree.reduce((s, r) => s + r.teamwork, 0) / recentThree.length;

    const dims = [
      { name: 'Output Quality', val: avgOQ },
      { name: 'Attendance', val: avgAtt },
      { name: 'Teamwork', val: avgTW },
    ].sort((a, b) => b.val - a.val);

    return {
      latest,
      threeMonthAvg,
      bestDimension: `${dims[0].name} (${dims[0].val.toFixed(1)}/5)`,
    };
  }, [myReviews]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      {/* Personal Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold text-white shadow-sm ${employee.avatarColor}`}
          >
            {employee.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{employee.name}</h1>
            <p className="text-sm text-slate-500">
              {employee.jobTitle} · {employee.department}
            </p>
          </div>
        </div>
        {stats.latest && <ScoreBadge score={stats.latest.score} showLabel />}
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Latest Score</span>
            <Calendar className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.latest ? stats.latest.score.toFixed(2) : '—'}{' '}
            <span className="text-sm font-normal text-slate-400">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.latest
              ? formatMonthLabel(stats.latest.review_month)
              : 'No reviews yet'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>3-Month Average</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.threeMonthAvg > 0 ? stats.threeMonthAvg.toFixed(2) : '—'}{' '}
            <span className="text-sm font-normal text-slate-400">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Rolling recent check-ins</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Top Strength</span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-base font-bold text-slate-900">
            {stats.bestDimension}
          </p>
          <p className="mt-1 text-xs text-slate-500">Highest 3-month dimension</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Check-Ins Logged</span>
            <Clock className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {myReviews.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Monthly reviews in timeline</p>
        </div>
      </div>

      {/* AI 3-Month Trend Summary & Improvement Actions */}
      <TrendInsightsCard
        employee={employee}
        reviews={reviews}
        onOpenSetup={onOpenSetup}
        rolePerspective="employee"
      />

      {/* Timeline View */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Performance Check-In Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Monthly scores across Output Quality, Attendance, and Teamwork with
              manager feedback.
            </p>
          </div>
        </div>

        {myReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            No monthly reviews have been submitted for your profile yet.
          </div>
        ) : (
          <div className="relative space-y-6 before:absolute before:bottom-3 before:left-4 before:top-3 before:w-0.5 before:bg-slate-200">
            {myReviews.map((review) => {
              const styles = getScoreStyles(review.score);
              const dimensions = [
                { label: 'Output Quality', value: review.output_quality },
                { label: 'Attendance', value: review.attendance },
                { label: 'Teamwork', value: review.teamwork },
              ];

              return (
                <div key={review.id} className="relative pl-11">
                  {/* Timeline Dot */}
                  <span
                    className={`absolute left-2.5 top-5 h-3.5 w-3.5 rounded-full ring-4 ring-white ${styles.bar}`}
                  />

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-slate-300 hover:bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {formatMonthLabel(review.review_month)}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            Reviewed by {review.reviewer_name}
                          </span>
                          <span>·</span>
                          <span>Logged {formatTimestamp(review.created_at)}</span>
                        </p>
                      </div>
                      <ScoreBadge score={review.score} showLabel />
                    </div>

                    {/* Dimension Breakdown Bars */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {dimensions.map((dim) => (
                        <div
                          key={dim.label}
                          className="rounded-xl border border-slate-200/80 bg-white p-3"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-600">
                              {dim.label}
                            </span>
                            <span className="font-bold text-slate-900">
                              {dim.value} / 5
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${
                                getScoreStyles(dim.value).bar
                              }`}
                              style={{ width: `${(dim.value / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Manager Written Feedback */}
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80">
                      <MessageSquareQuote className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                      <p className="text-sm leading-relaxed text-slate-700">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
