import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquareText,
  Search,
  Send,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AVAILABLE_MONTHS, CURRENT_MONTH, EMPLOYEES } from '../data/seedData';
import { askHRQuestion } from '../services/aiService';
import { upsertReview } from '../services/reviewsService';
import { HRQueryResult, PerformanceReview, UserAccount } from '../types';
import { ScoreBadge, ScoreSelector } from './ScoreBadge';
import { TrendInsightsCard } from './TrendInsightsCard';

interface ManagerDashboardProps {
  manager: UserAccount;
  reviews: PerformanceReview[];
  onReviewSaved: (review: PerformanceReview, source: 'supabase' | 'local') => void;
  onOpenSetup: () => void;
}

const SAMPLE_HR_QUESTIONS = [
  "Who hasn't been reviewed this month?",
  'Which employees scored below 3.0 recently and need coaching?',
  'Who improved the most over the last 3 months?',
  'Summarize Engineering team performance across recent months.',
];

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  manager,
  reviews,
  onReviewSaved,
  onOpenSetup,
}) => {
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    'emp-13' // Default to an unreviewed employee for Dec 2026
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'reviewed' | 'low'
  >('all');

  // Review form state
  const existingForSelection = useMemo(
    () =>
      reviews.find(
        (r) =>
          r.employee_id === selectedEmployeeId &&
          r.review_month === selectedMonth
      ),
    [reviews, selectedEmployeeId, selectedMonth]
  );

  const [outputQuality, setOutputQuality] = useState<number>(4);
  const [attendance, setAttendance] = useState<number>(4);
  const [teamwork, setTeamwork] = useState<number>(4);
  const [comment, setComment] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // HR Q&A state
  const [hrQuestion, setHrQuestion] = useState('');
  const [hrLoading, setHrLoading] = useState(false);
  const [hrError, setHrError] = useState<string | null>(null);
  const [hrMissingKey, setHrMissingKey] = useState(false);
  const [hrResult, setHrResult] = useState<HRQueryResult | null>(null);

  const selectEmployee = (empId: string, monthOverride?: string) => {
    const targetMonth = monthOverride ?? selectedMonth;
    setSelectedEmployeeId(empId);
    setSaveFeedback(null);
    const match = reviews.find(
      (r) => r.employee_id === empId && r.review_month === targetMonth
    );
    if (match) {
      setOutputQuality(match.output_quality);
      setAttendance(match.attendance);
      setTeamwork(match.teamwork);
      setComment(match.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
  };

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month);
    selectEmployee(selectedEmployeeId, month);
  };

  // Map reviews for the selected month
  const monthReviewsByEmp = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    reviews
      .filter((r) => r.review_month === selectedMonth)
      .forEach((r) => map.set(r.employee_id, r));
    return map;
  }, [reviews, selectedMonth]);

  // Compute latest score per employee (fallback to most recent month if not reviewed in selectedMonth)
  const latestReviewByEmp = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    const sorted = [...reviews].sort((a, b) =>
      b.review_month.localeCompare(a.review_month)
    );
    for (const rev of sorted) {
      if (!map.has(rev.employee_id)) {
        map.set(rev.employee_id, rev);
      }
    }
    return map;
  }, [reviews]);

  const monthStats = useMemo(() => {
    const reviewedCount = monthReviewsByEmp.size;
    const pendingCount = EMPLOYEES.length - reviewedCount;
    const monthScores = Array.from(monthReviewsByEmp.values()).map((r) => r.score);
    const avgScore =
      monthScores.length > 0
        ? monthScores.reduce((acc, s) => acc + s, 0) / monthScores.length
        : 0;
    const lowScorersCount = EMPLOYEES.filter((emp) => {
      const rev = monthReviewsByEmp.get(emp.id) ?? latestReviewByEmp.get(emp.id);
      return rev ? rev.score < 3.0 : false;
    }).length;

    return { reviewedCount, pendingCount, avgScore, lowScorersCount };
  }, [monthReviewsByEmp, latestReviewByEmp]);

  const filteredEmployees = useMemo(() => {
    return EMPLOYEES.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      const monthRev = monthReviewsByEmp.get(emp.id);
      const latestRev = monthRev ?? latestReviewByEmp.get(emp.id);

      if (statusFilter === 'pending') return !monthRev;
      if (statusFilter === 'reviewed') return Boolean(monthRev);
      if (statusFilter === 'low') return latestRev ? latestRev.score < 3.0 : false;
      return true;
    });
  }, [searchTerm, statusFilter, monthReviewsByEmp, latestReviewByEmp]);

  const selectedEmployee =
    EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? EMPLOYEES[0];

  const liveAverage = Number(
    ((outputQuality + attendance + teamwork) / 3).toFixed(2)
  );

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setSaveFeedback({
        type: 'error',
        text: 'Please add a written feedback comment before submitting.',
      });
      return;
    }

    setSaving(true);
    setSaveFeedback(null);
    try {
      const { review, source } = await upsertReview({
        employee_id: selectedEmployee.id,
        employee_name: selectedEmployee.name,
        reviewer_name: manager.name,
        review_month: selectedMonth,
        output_quality: outputQuality,
        attendance,
        teamwork,
        comment: comment.trim(),
      });
      onReviewSaved(review, source);
      setSaveFeedback({
        type: 'success',
        text: `Saved ${selectedEmployee.name}'s ${selectedMonth} check-in (${review.score.toFixed(
          2
        )}/5) to ${source === 'supabase' ? 'Supabase' : 'local demo store'}.`,
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save review.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAskHR = async (customQuestion?: string) => {
    const q = (customQuestion ?? hrQuestion).trim();
    if (!q) return;
    if (customQuestion) setHrQuestion(customQuestion);

    setHrLoading(true);
    setHrError(null);
    setHrMissingKey(false);
    try {
      const res = await askHRQuestion(q, EMPLOYEES, reviews, selectedMonth);
      setHrResult(res.result);
    } catch (err) {
      if (err instanceof Error && err.name === 'MissingGeminiKeyError') {
        setHrMissingKey(true);
      }
      setHrError(
        err instanceof Error ? err.message : 'Failed to query Gemini HR assistant.'
      );
    } finally {
      setHrLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Month Selector & KPI Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Manager Check-In Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Score your 20-person team monthly and ask plain-English HR questions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Review Cycle
          </label>
          <select
            value={selectedMonth}
            onChange={(e) => handleMonthChange(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Completed ({selectedMonth})</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.reviewedCount}{' '}
            <span className="text-sm font-normal text-slate-400">
              / {EMPLOYEES.length}
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{
                width: `${(monthStats.reviewedCount / EMPLOYEES.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending Check-Ins</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.pendingCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {monthStats.pendingCount === 0
              ? 'All employees reviewed!'
              : 'Employees awaiting review'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Cycle Average Score</span>
            <TrendingUp className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.avgScore > 0 ? monthStats.avgScore.toFixed(2) : '—'}{' '}
            <span className="text-sm font-normal text-slate-400">/ 5.0</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across Output, Attendance & Teamwork
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Low Scorers (&lt; 3.0)</span>
            <AlertCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-700">
            {monthStats.lowScorersCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Flagged for AI coaching actions
          </p>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: 20-Employee Roster + Check-In Form */}
        <div className="space-y-6 lg:col-span-7">
          {/* Team Roster */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  Team Roster (20 Employees)
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: `Pending (${monthStats.pendingCount})` },
                    { id: 'reviewed', label: `Done (${monthStats.reviewedCount})` },
                    { id: 'low', label: `Low (${monthStats.lowScorersCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      statusFilter === tab.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, department, or role..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto pr-1">
              {filteredEmployees.map((emp) => {
                const monthRev = monthReviewsByEmp.get(emp.id);
                const latestRev = monthRev ?? latestReviewByEmp.get(emp.id);
                const isSelected = emp.id === selectedEmployeeId;

                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => selectEmployee(emp.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      isSelected
                        ? 'bg-indigo-50/90 ring-1 ring-indigo-300'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${emp.avatarColor}`}
                      >
                        {emp.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {emp.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {emp.jobTitle} · {emp.department}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {monthRev ? (
                        <ScoreBadge score={monthRev.score} />
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                          <Clock className="h-3 w-3" />
                          Pending
                          {latestRev ? ` (Last: ${latestRev.score.toFixed(1)})` : ''}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {filteredEmployees.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">
                  No employees match your current filter.
                </p>
              )}
            </div>
          </div>

          {/* Monthly Check-In Form */}
          <form
            onSubmit={handleSubmitReview}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {existingForSelection ? 'Update Check-In' : 'New Monthly Check-In'} ·{' '}
                  <span className="text-indigo-600">{selectedEmployee.name}</span>
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedEmployee.jobTitle} ({selectedEmployee.department}) · Cycle{' '}
                  {selectedMonth}
                </p>
              </div>
              <ScoreBadge score={liveAverage} showLabel />
            </div>

            <div className="space-y-3">
              <ScoreSelector
                label="Output Quality"
                description="Accuracy, thoroughness, and timely delivery of work."
                value={outputQuality}
                onChange={setOutputQuality}
              />
              <ScoreSelector
                label="Attendance"
                description="Punctuality, standup presence, and reliable availability."
                value={attendance}
                onChange={setAttendance}
              />
              <ScoreSelector
                label="Teamwork"
                description="Communication, peer collaboration, and proactive unblocking."
                value={teamwork}
                onChange={setTeamwork}
              />
            </div>

            <div className="mt-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <MessageSquareText className="h-3.5 w-3.5 text-indigo-600" />
                Written Manager Feedback
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`Write specific observations and next steps for ${selectedEmployee.name}...`}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {saveFeedback && (
              <div
                className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  saveFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                    : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
                }`}
              >
                {saveFeedback.text}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Reviewer: <strong className="text-slate-700">{manager.name}</strong>
              </span>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    {existingForSelection ? 'Update Monthly Review' : 'Submit Monthly Review'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: AI HR Q&A + Selected Employee 3-Month Trend */}
        <div className="space-y-6 lg:col-span-5">
          {/* Plain-English HR Q&A */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Sparkles className="h-5 w-5 text-indigo-300" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Ask HR Insights (Plain English)
                </h2>
                <p className="text-xs text-slate-500">
                  Query all 20 employees and monthly check-ins using Gemini AI.
                </p>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {SAMPLE_HR_QUESTIONS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleAskHR(sample)}
                  disabled={hrLoading}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {sample}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskHR();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={hrQuestion}
                onChange={(e) => setHrQuestion(e.target.value)}
                placeholder="e.g., Who hasn't been reviewed this month?"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="submit"
                disabled={hrLoading || !hrQuestion.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {hrLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>

            {hrError && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <p className="font-medium">{hrError}</p>
                {hrMissingKey && (
                  <button
                    type="button"
                    onClick={onOpenSetup}
                    className="mt-2 rounded-lg bg-amber-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-800"
                  >
                    Configure Gemini API Key
                  </button>
                )}
              </div>
            )}

            {hrResult && (
              <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="text-sm leading-relaxed text-slate-800">
                  {hrResult.answer}
                </p>

                {hrResult.highlights.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-700">
                    {hrResult.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {hrResult.referencedEmployees.length > 0 && (
                  <div className="border-t border-slate-200 pt-2.5">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Jump to Employee
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {hrResult.referencedEmployees.map((name) => {
                        const match = EMPLOYEES.find(
                          (e) => e.name.toLowerCase() === name.toLowerCase()
                        );
                        if (!match) return null;
                        return (
                          <button
                            key={match.id}
                            type="button"
                            onClick={() => selectEmployee(match.id)}
                            className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50"
                          >
                            {match.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selected Employee AI 3-Month Trend & Coaching */}
          <TrendInsightsCard
            employee={selectedEmployee}
            reviews={reviews}
            onOpenSetup={onOpenSetup}
            rolePerspective="manager"
          />
        </div>
      </div>
    </div>
  );
};
