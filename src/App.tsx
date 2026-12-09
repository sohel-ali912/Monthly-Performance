import { useEffect, useState } from 'react';
import {
  Database,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { LoginView } from './components/LoginView';
import { ManagerDashboard } from './components/ManagerDashboard';
import { SetupModal } from './components/SetupModal';
import { fetchReviews } from './services/reviewsService';
import { PerformanceReview, UserAccount } from './types';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');
  const [supabaseWarning, setSupabaseWarning] = useState<string | undefined>();
  const [setupOpen, setSetupOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetchReviews();
      if (!active) return;
      setReviews(res.reviews);
      setDataSource(res.source);
      setSupabaseWarning(res.warning);
      setLoadingReviews(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleReviewSaved = (
    saved: PerformanceReview,
    source: 'supabase' | 'local'
  ) => {
    setDataSource(source);
    setReviews((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.employee_id === saved.employee_id &&
          r.review_month === saved.review_month
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
  };

  if (!currentUser) {
    return (
      <>
        <LoginView onLogin={setCurrentUser} />
        <SetupModal
          isOpen={setupOpen}
          onClose={() => setSetupOpen(false)}
          dataSource={dataSource}
          supabaseWarning={supabaseWarning}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Crystal People <span className="text-indigo-600">(Lite)</span>
              </p>
              <p className="text-[11px] text-slate-500">
                Monthly Performance Check-Ins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Database status pill */}
            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition sm:inline-flex ${
                dataSource === 'supabase'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100'
              }`}
              title="Click to inspect Supabase & Gemini configuration"
            >
              <Database className="h-3.5 w-3.5" />
              {dataSource === 'supabase' ? 'Supabase Connected' : 'Local Demo Store'}
            </button>

            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Settings className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">DB & AI Setup</span>
            </button>

            <div className="hidden h-5 w-px bg-slate-200 sm:block" />

            {/* Current User Badge */}
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs">
              {currentUser.role === 'manager' ? (
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
              ) : (
                <User className="h-3.5 w-3.5 text-emerald-600" />
              )}
              <span className="font-semibold text-slate-800">
                {currentUser.name}
              </span>
              <span className="hidden text-slate-500 md:inline">
                ({currentUser.role})
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCurrentUser(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Switch Role</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {loadingReviews ? (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
          Loading monthly performance check-ins...
        </div>
      ) : currentUser.role === 'manager' ? (
        <ManagerDashboard
          manager={currentUser}
          reviews={reviews}
          onReviewSaved={handleReviewSaved}
          onOpenSetup={() => setSetupOpen(true)}
        />
      ) : (
        <EmployeeDashboard
          employee={currentUser}
          reviews={reviews}
          onOpenSetup={() => setSetupOpen(true)}
        />
      )}

      <SetupModal
        isOpen={setupOpen}
        onClose={() => setSetupOpen(false)}
        dataSource={dataSource}
        supabaseWarning={supabaseWarning}
      />
    </div>
  );
}

export default App;
