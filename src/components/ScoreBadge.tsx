import React from 'react';

export function getScoreStyles(score: number): {
  badge: string;
  bar: string;
  label: string;
} {
  if (score >= 4.2) {
    return {
      badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
      bar: 'bg-emerald-500',
      label: 'Exceeding',
    };
  }
  if (score >= 3.3) {
    return {
      badge: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
      bar: 'bg-sky-500',
      label: 'Solid',
    };
  }
  if (score >= 2.8) {
    return {
      badge: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
      bar: 'bg-amber-500',
      label: 'Watch',
    };
  }
  return {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    bar: 'bg-rose-500',
    label: 'Needs Support',
  };
}

export const ScoreBadge: React.FC<{ score: number; showLabel?: boolean }> = ({
  score,
  showLabel = false,
}) => {
  const styles = getScoreStyles(score);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles.badge}`}
    >
      <span>{score.toFixed(2)} / 5</span>
      {showLabel && <span className="opacity-80">· {styles.label}</span>}
    </span>
  );
};

interface ScoreSelectorProps {
  label: string;
  description: string;
  value: number;
  onChange: (val: number) => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: 'Unsatisfactory',
  2: 'Needs Improvement',
  3: 'Meets Expectations',
  4: 'Strong',
  5: 'Exceptional',
};

export const ScoreSelector: React.FC<ScoreSelectorProps> = ({
  label,
  description,
  value,
  onChange,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <span className="text-xs font-medium text-indigo-700">
          {value}/5 · {SCORE_LABELS[value]}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600/20'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
};
