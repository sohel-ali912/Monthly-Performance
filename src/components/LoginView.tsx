import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { ALL_ACCOUNTS, EMPLOYEES, MANAGER_ACCOUNT } from '../data/seedData';
import { UserAccount } from '../types';

interface LoginViewProps {
  onLogin: (account: UserAccount) => void;
}

const FEATURED_EMPLOYEE_IDS = ['emp-01', 'emp-03', 'emp-06', 'emp-13'];

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState(MANAGER_ACCOUNT.email);
  const [accessCode, setAccessCode] = useState(MANAGER_ACCOUNT.accessCode);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('emp-01');
  const [error, setError] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const matched = ALL_ACCOUNTS.find(
      (acc) =>
        acc.email.toLowerCase() === email.trim().toLowerCase() &&
        acc.accessCode === accessCode.trim()
    );
    if (!matched) {
      setError(
        'Invalid credentials. Use the quick-login options or default codes (manager123 / emp123).'
      );
      return;
    }
    onLogin(matched);
  };

  const selectedEmployee =
    EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? EMPLOYEES[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        {/* Brand Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
            <Sparkles className="h-3.5 w-3.5" />
            Crystal Group · Monthly Performance Check-Ins
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Crystal People <span className="text-indigo-600">(Lite)</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            Lightweight monthly check-ins for a 20-person team — structured 1–5 scoring,
            clean employee timelines, and Gemini-powered HR insights.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Quick Role Switcher (Prototype Friendly) */}
          <div className="space-y-5 lg:col-span-7">
            {/* Manager Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        Manager Workspace
                      </h2>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        Admin / Reviewer
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {MANAGER_ACCOUNT.name} · {MANAGER_ACCOUNT.jobTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Score all 20 employees (Output Quality, Attendance, Teamwork), view
                      team completion, and ask plain-English HR questions.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onLogin(MANAGER_ACCOUNT)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <UserCheck className="h-4 w-4" />
                  Sign in as Manager
                </button>
              </div>
            </div>

            {/* Employee Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Employee Timeline View
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Sign in as any of the 20 Crystal Group team members to inspect personal
                    monthly score history, feedback, and AI 3-month trend coaching.
                  </p>
                </div>
              </div>

              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Choose Team Member (20 Employees)
              </label>
              <div className="mt-1.5 flex flex-col gap-3 sm:flex-row flex-wrap">
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.jobTitle} ({emp.department})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onLogin(selectedEmployee)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <Briefcase className="h-4 w-4" />
                  Sign in as Employee
                </button>
              </div>

              {/* Helpful sample personas */}
              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <p className="mb-2 text-xs font-medium text-slate-500">
                  Suggested demo profiles to explore different AI trends:
                </p>
                <div className="flex flex-wrap gap-2">
                  {FEATURED_EMPLOYEE_IDS.map((id) => {
                    const emp = EMPLOYEES.find((e) => e.id === id);
                    if (!emp) return null;
                    const tag =
                      id === 'emp-01'
                        ? 'Top Performer'
                        : id === 'emp-03'
                        ? 'Low Scorer / Coaching'
                        : id === 'emp-06'
                        ? 'Improving Trend'
                        : 'Pending Dec Review';
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onLogin(emp)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
                        <span>{emp.name}</span>
                        <span className="text-[11px] text-slate-400">({tag})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Standard Credential Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleFormSubmit}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Credential Sign-In
                  </h2>
                </div>
                <p className="mb-5 text-xs text-slate-500">
                  Hardcoded prototype credentials are enabled. Use any employee email
                  with code <code className="rounded bg-slate-100 px-1 py-0.5">emp123</code>{' '}
                  or manager code{' '}
                  <code className="rounded bg-slate-100 px-1 py-0.5">manager123</code>.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Work Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@crystalgroup.in"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Access Code
                    </label>
                    <input
                      type="password"
                      required
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="Enter access code"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                {error && (
                  <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Sign In with Email
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
