import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_REVIEWS } from '../data/seedData';
import { PerformanceReview, ReviewSubmission } from '../types';

const STORAGE_KEY = 'crystal_people_lite_reviews_v1';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

const hasValidEnv =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl?.includes('your-project-id') &&
  !supabaseAnonKey?.includes('your-supabase-anon-key');

let supabaseClient: SupabaseClient | null = null;

if (hasValidEnv && supabaseUrl && supabaseAnonKey) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
}

export function isSupabaseConfigured(): boolean {
  return supabaseClient !== null;
}

function readLocalReviews(): PerformanceReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REVIEWS));
      return [...INITIAL_REVIEWS];
    }
    const parsed = JSON.parse(raw) as PerformanceReview[];
    return Array.isArray(parsed) ? parsed : [...INITIAL_REVIEWS];
  } catch {
    return [...INITIAL_REVIEWS];
  }
}

function writeLocalReviews(reviews: PerformanceReview[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export async function fetchReviews(): Promise<{
  reviews: PerformanceReview[];
  source: 'supabase' | 'local';
  warning?: string;
}> {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('reviews')
      .select('*')
      .order('review_month', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      const normalized: PerformanceReview[] = data.map((row) => ({
        ...row,
        score: Number(row.score),
      }));
      return { reviews: normalized, source: 'supabase' };
    }

    return {
      reviews: readLocalReviews(),
      source: 'local',
      warning: error?.message ?? 'Could not query Supabase reviews table; showing local fallback.',
    };
  }

  return {
    reviews: readLocalReviews(),
    source: 'local',
  };
}

export async function upsertReview(
  submission: ReviewSubmission
): Promise<{ review: PerformanceReview; source: 'supabase' | 'local' }> {
  const score = Number(
    (
      (submission.output_quality + submission.attendance + submission.teamwork) /
      3
    ).toFixed(2)
  );

  const nowIso = new Date().toISOString();

  if (supabaseClient) {
    const payload = {
      employee_id: submission.employee_id,
      employee_name: submission.employee_name,
      reviewer_name: submission.reviewer_name,
      review_month: submission.review_month,
      output_quality: submission.output_quality,
      attendance: submission.attendance,
      teamwork: submission.teamwork,
      score,
      comment: submission.comment.trim(),
      created_at: nowIso,
    };

    const { data, error } = await supabaseClient
      .from('reviews')
      .upsert(payload, { onConflict: 'employee_id,review_month' })
      .select()
      .single();

    if (error) {
      throw new Error(`Supabase save failed: ${error.message}`);
    }

    return {
      review: {
        ...(data as PerformanceReview),
        score: Number((data as PerformanceReview).score),
      },
      source: 'supabase',
    };
  }

  const current = readLocalReviews();
  const existingIndex = current.findIndex(
    (r) =>
      r.employee_id === submission.employee_id &&
      r.review_month === submission.review_month
  );

  const savedReview: PerformanceReview = {
    id:
      existingIndex >= 0
        ? current[existingIndex].id
        : `rev-${submission.employee_id}-${submission.review_month}`,
    employee_id: submission.employee_id,
    employee_name: submission.employee_name,
    reviewer_name: submission.reviewer_name,
    review_month: submission.review_month,
    output_quality: submission.output_quality,
    attendance: submission.attendance,
    teamwork: submission.teamwork,
    score,
    comment: submission.comment.trim(),
    created_at: nowIso,
  };

  if (existingIndex >= 0) {
    current[existingIndex] = savedReview;
  } else {
    current.unshift(savedReview);
  }

  writeLocalReviews(current);
  return { review: savedReview, source: 'local' };
}
