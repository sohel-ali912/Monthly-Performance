import React, { useState } from 'react';
import { CheckCircle2, Database, Key, Sparkles, X } from 'lucide-react';
import { getSessionGeminiKey, setSessionGeminiKey } from '../services/aiService';
import { isSupabaseConfigured } from '../services/reviewsService';

interface SetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataSource: 'supabase' | 'local';
  supabaseWarning?: string;
}

export const SetupModal: React.FC<SetupModalProps> = ({
  isOpen,
  onClose,
  dataSource,
  supabaseWarning,
}) => {
  const [geminiKey, setGeminiKey] = useState(() => getSessionGeminiKey());
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const supabaseConnected = isSupabaseConfigured() && dataSource === 'supabase';

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionGeminiKey(geminiKey);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Environment & Integration Status
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Supabase Status */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Database className="h-4 w-4 text-emerald-600" />
                <span className="text-sm">Supabase Database</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  supabaseConnected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {supabaseConnected ? 'Connected (Live)' : 'Local Fallback Active'}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {supabaseConnected
                ? 'All monthly check-ins are persisted directly to your Supabase `reviews` table.'
                : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) in .env and run supabase/schema.sql in your Supabase SQL Editor to persist across devices.'}
            </p>
            {supabaseWarning && (
              <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 ring-1 ring-amber-200">
                {supabaseWarning}
              </p>
            )}
          </div>

          {/* Gemini Status + Session Override */}
          <form
            onSubmit={handleSaveKey}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <span className="text-sm">Google Gemini API</span>
              </div>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                gemini-3.5-flash-lite
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Uses <code className="rounded bg-white px-1 py-0.5">/api/ai</code>{' '}
              server-side when <code className="rounded bg-white px-1 py-0.5">GEMINI_API_KEY</code>{' '}
              is set. Optionally enter a free Google AI Studio key below for this browser
              session only:
            </p>

            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Key className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIzaSy... (optional session override)"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Save Key
              </button>
            </div>
            {savedNotice && (
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Session Gemini key updated.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
