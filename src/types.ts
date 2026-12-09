export type UserRole = 'manager' | 'employee';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  jobTitle: string;
  avatarColor: string;
  accessCode: string;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  employee_name: string;
  reviewer_name: string;
  review_month: string; // YYYY-MM format, e.g., "2026-12"
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  score: number; // average of the 3 dimensions (1.00 - 5.00)
  comment: string;
  created_at: string; // ISO timestamp
}

export interface ReviewSubmission {
  employee_id: string;
  employee_name: string;
  reviewer_name: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
}

export interface TrendSummaryResult {
  summary: string;
  trajectory: 'improving' | 'steady' | 'declining' | 'needs-attention';
  strengths: string[];
  focusAreas: string[];
  improvementActions: string[];
  isLowScorerAlert: boolean;
}

export interface HRQueryResult {
  answer: string;
  highlights: string[];
  referencedEmployees: string[];
}
