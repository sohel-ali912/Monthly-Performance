import { PerformanceReview, UserAccount } from '../types';

export const CURRENT_MONTH = '2026-12';

export const AVAILABLE_MONTHS = [
  { value: '2026-12', label: 'December 2026 (Current)' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-10', label: 'October 2026' },
  { value: '2026-09', label: 'September 2026' },
];

export const MANAGER_ACCOUNT: UserAccount = {
  id: 'mgr-01',
  name: 'Ananya Mehta',
  email: 'ananya.mehta@crystalgroup.in',
  role: 'manager',
  department: 'People & Delivery',
  jobTitle: 'Team Lead / Manager',
  avatarColor: 'bg-indigo-600',
  accessCode: 'manager123',
};

export const EMPLOYEES: UserAccount[] = [
  {
    id: 'emp-01',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'Frontend Developer',
    avatarColor: 'bg-sky-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-02',
    name: 'Priya Nair',
    email: 'priya.nair@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'Backend Engineer',
    avatarColor: 'bg-emerald-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-03',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'QA Analyst',
    avatarColor: 'bg-amber-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-04',
    name: 'Sneha Iyer',
    email: 'sneha.iyer@crystalgroup.in',
    role: 'employee',
    department: 'Product',
    jobTitle: 'Product Designer',
    avatarColor: 'bg-rose-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-05',
    name: 'Vikram Desai',
    email: 'vikram.desai@crystalgroup.in',
    role: 'employee',
    department: 'Operations',
    jobTitle: 'Operations Associate',
    avatarColor: 'bg-violet-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-06',
    name: 'Meera Krishnan',
    email: 'meera.krishnan@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'Full-Stack Developer',
    avatarColor: 'bg-teal-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-07',
    name: 'Kabir Malhotra',
    email: 'kabir.malhotra@crystalgroup.in',
    role: 'employee',
    department: 'Sales & Growth',
    jobTitle: 'Account Executive',
    avatarColor: 'bg-orange-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-08',
    name: 'Divya Menon',
    email: 'divya.menon@crystalgroup.in',
    role: 'employee',
    department: 'Customer Success',
    jobTitle: 'Support Specialist',
    avatarColor: 'bg-cyan-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-09',
    name: 'Arjun Verma',
    email: 'arjun.verma@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'DevOps Engineer',
    avatarColor: 'bg-blue-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-10',
    name: 'Neha Joshi',
    email: 'neha.joshi@crystalgroup.in',
    role: 'employee',
    department: 'Product',
    jobTitle: 'Associate Product Manager',
    avatarColor: 'bg-pink-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-11',
    name: 'Siddharth Rao',
    email: 'siddharth.rao@crystalgroup.in',
    role: 'employee',
    department: 'Finance',
    jobTitle: 'Financial Analyst',
    avatarColor: 'bg-slate-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-12',
    name: 'Kavya Reddy',
    email: 'kavya.reddy@crystalgroup.in',
    role: 'employee',
    department: 'Sales & Growth',
    jobTitle: 'Growth Marketer',
    avatarColor: 'bg-fuchsia-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-13',
    name: 'Aditya Bansal',
    email: 'aditya.bansal@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'Mobile Developer',
    avatarColor: 'bg-lime-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-14',
    name: 'Pooja Chatterjee',
    email: 'pooja.chatterjee@crystalgroup.in',
    role: 'employee',
    department: 'Customer Success',
    jobTitle: 'Onboarding Lead',
    avatarColor: 'bg-indigo-500',
    accessCode: 'emp123',
  },
  {
    id: 'emp-15',
    name: 'Nikhil Kapoor',
    email: 'nikhil.kapoor@crystalgroup.in',
    role: 'employee',
    department: 'Operations',
    jobTitle: 'Logistics Coordinator',
    avatarColor: 'bg-red-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-16',
    name: 'Riya Sengupta',
    email: 'riya.sengupta@crystalgroup.in',
    role: 'employee',
    department: 'Product',
    jobTitle: 'UX Researcher',
    avatarColor: 'bg-purple-600',
    accessCode: 'emp123',
  },
  {
    id: 'emp-17',
    name: 'Harshvardhan Patel',
    email: 'harsh.patel@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    jobTitle: 'Data Engineer',
    avatarColor: 'bg-emerald-700',
    accessCode: 'emp123',
  },
  {
    id: 'emp-18',
    name: 'Tanvi Saxena',
    email: 'tanvi.saxena@crystalgroup.in',
    role: 'employee',
    department: 'People & HR',
    jobTitle: 'HR Generalist',
    avatarColor: 'bg-rose-500',
    accessCode: 'emp123',
  },
  {
    id: 'emp-19',
    name: 'Karan Thakur',
    email: 'karan.thakur@crystalgroup.in',
    role: 'employee',
    department: 'Sales & Growth',
    jobTitle: 'Business Development Rep',
    avatarColor: 'bg-amber-700',
    accessCode: 'emp123',
  },
  {
    id: 'emp-20',
    name: 'Ishita Bose',
    email: 'ishita.bose@crystalgroup.in',
    role: 'employee',
    department: 'Finance',
    jobTitle: 'Accounts Executive',
    avatarColor: 'bg-cyan-700',
    accessCode: 'emp123',
  },
];

export const ALL_ACCOUNTS: UserAccount[] = [MANAGER_ACCOUNT, ...EMPLOYEES];

function calcScore(oq: number, att: number, tw: number): number {
  return Number(((oq + att + tw) / 3).toFixed(2));
}

function makeReview(
  id: string,
  empIndex: number,
  month: string,
  oq: number,
  att: number,
  tw: number,
  comment: string,
  day: number
): PerformanceReview {
  const emp = EMPLOYEES[empIndex];
  return {
    id,
    employee_id: emp.id,
    employee_name: emp.name,
    reviewer_name: MANAGER_ACCOUNT.name,
    review_month: month,
    output_quality: oq,
    attendance: att,
    teamwork: tw,
    score: calcScore(oq, att, tw),
    comment,
    created_at: `${month}-${String(day).padStart(2, '0')}T10:30:00.000Z`,
  };
}

// 3 full historical months (Sep, Oct, Nov 2026) for all 20 employees
// plus 12 reviews completed in Dec 2026 (leaving 8 employees unreviewed for current month).
export const INITIAL_REVIEWS: PerformanceReview[] = [
  // emp-01 Aarav Sharma (Strong & improving)
  makeReview('rev-01-09', 0, '2026-09', 4, 4, 4, 'Delivered dashboard components on schedule with clean unit test coverage.', 28),
  makeReview('rev-01-10', 0, '2026-10', 4, 5, 4, 'Zero missed standups and helped refactor shared table pagination hooks.', 29),
  makeReview('rev-01-11', 0, '2026-11', 5, 5, 5, 'Led the checkout UI revamp ahead of deadline and mentored two junior peers.', 27),
  makeReview('rev-01-12', 0, '2026-12', 5, 5, 5, 'Consistent high bar in code reviews and proactive bug triage before release.', 6),

  // emp-02 Priya Nair (Consistent high performer)
  makeReview('rev-02-09', 1, '2026-09', 5, 5, 4, 'Zero-downtime database migration completed smoothly.', 28),
  makeReview('rev-02-10', 1, '2026-10', 5, 4, 5, 'Strong API latency optimization; documented endpoints clearly for frontend.', 29),
  makeReview('rev-02-11', 1, '2026-11', 5, 5, 5, 'Outstanding reliability during peak traffic week and strong cross-team pairing.', 27),
  makeReview('rev-02-12', 1, '2026-12', 5, 5, 4, 'Maintained 99.98% API uptime; would love more participation in architecture demos.', 6),

  // emp-03 Rohan Kulkarni (Declining / low scorer needing support)
  makeReview('rev-03-09', 2, '2026-09', 4, 4, 4, 'Good regression test runs on sprint 14; caught two critical billing bugs.', 28),
  makeReview('rev-03-10', 2, '2026-10', 3, 3, 3, 'Missed two morning QA syncs and regression sign-off slipped by one day.', 29),
  makeReview('rev-03-11', 2, '2026-11', 2, 2, 3, 'Three escaped UI defects reached staging; repeated late check-ins without prior notice.', 28),
  makeReview('rev-03-12', 2, '2026-12', 2, 3, 2, 'Test cases remain incomplete before freeze and handoffs to developers lacked repro steps.', 7),

  // emp-04 Sneha Iyer (Steady high)
  makeReview('rev-04-09', 3, '2026-09', 4, 5, 5, 'Clean Figma specs and responsive design tokens delivered on time.', 28),
  makeReview('rev-04-10', 3, '2026-10', 5, 5, 4, 'Usability testing insights directly improved onboarding completion.', 29),
  makeReview('rev-04-11', 3, '2026-11', 5, 4, 5, 'Great partnership with product and engineering during mobile redesign.', 27),
  makeReview('rev-04-12', 3, '2026-12', 5, 5, 5, 'Elevated visual consistency across all customer-facing screens this month.', 7),

  // emp-05 Vikram Desai (Low attendance & output dip)
  makeReview('rev-05-09', 4, '2026-09', 3, 3, 4, 'Handled daily vendor reconciliations well, though weekly trackers were submitted late.', 28),
  makeReview('rev-05-10', 4, '2026-10', 3, 2, 3, 'Multiple unplanned absences slowed down warehouse dispatch approvals.', 29),
  makeReview('rev-05-11', 4, '2026-11', 2, 2, 3, 'Inventory audit had formatting errors and missed two shift handovers.', 28),
  makeReview('rev-05-12', 4, '2026-12', 3, 2, 3, 'Output accuracy improved slightly after checklist adoption, but punctuality needs urgent focus.', 7),

  // emp-06 Meera Krishnan (Improving trajectory)
  makeReview('rev-06-09', 5, '2026-09', 3, 4, 3, 'Solid feature delivery, though PRs needed several rounds of review feedback.', 28),
  makeReview('rev-06-10', 5, '2026-10', 4, 4, 4, 'Faster turnaround on review comments and cleaner TypeScript types.', 29),
  makeReview('rev-06-11', 5, '2026-11', 4, 5, 5, 'Owned the notifications service end-to-end and unblocked QA proactively.', 27),
  makeReview('rev-06-12', 5, '2026-12', 5, 5, 4, 'Shipped search indexing feature smoothly with zero production incidents.', 7),

  // emp-07 Kabir Malhotra (Steady mid-high)
  makeReview('rev-07-09', 6, '2026-09', 4, 4, 4, 'Hit 104% of monthly pipeline target with clean CRM hygiene.', 28),
  makeReview('rev-07-10', 6, '2026-10', 4, 4, 3, 'Strong client demos; needs tighter follow-up notes for customer success handoffs.', 29),
  makeReview('rev-07-11', 6, '2026-11', 4, 4, 4, 'Closed two mid-market accounts and improved handoff documentation.', 27),
  makeReview('rev-07-12', 6, '2026-12', 4, 5, 4, 'Consistent attendance and strong end-of-quarter closing discipline.', 8),

  // emp-08 Divya Menon (Top customer empathy)
  makeReview('rev-08-09', 7, '2026-09', 4, 5, 5, 'Maintained 96% CSAT across 140 support tickets.', 28),
  makeReview('rev-08-10', 7, '2026-10', 5, 5, 5, 'Created 8 self-serve help articles that reduced repeat tickets by 18%.', 29),
  makeReview('rev-08-11', 7, '2026-11', 5, 5, 5, 'Handled escalation queue calmly and trained new support hire.', 27),
  makeReview('rev-08-12', 7, '2026-12', 5, 4, 5, 'Fastest median first-response time on the team this month.', 8),

  // emp-09 Arjun Verma (Steady high, slight teamwork opportunity)
  makeReview('rev-09-09', 8, '2026-09', 5, 4, 3, 'Automated CI build caching, cutting pipeline time by 35%. Worked mostly solo.', 28),
  makeReview('rev-09-10', 8, '2026-10', 4, 5, 4, 'Shared Kubernetes runbooks with backend engineers and improved alert routing.', 29),
  makeReview('rev-09-11', 8, '2026-11', 5, 5, 4, 'Smooth Terraform state migration with zero downtime.', 27),
  makeReview('rev-09-12', 8, '2026-12', 4, 5, 4, 'Reliable on-call coverage and clear post-incident writeups.', 8),

  // emp-10 Neha Joshi (Improving)
  makeReview('rev-10-09', 9, '2026-09', 3, 4, 4, 'PRDs were detailed, though scope changes mid-sprint caused minor rework.', 28),
  makeReview('rev-10-10', 9, '2026-10', 4, 4, 4, 'Better backlog grooming and clear acceptance criteria ahead of sprint planning.', 29),
  makeReview('rev-10-11', 9, '2026-11', 4, 5, 5, 'Aligned design and engineering smoothly on the reporting v2 launch.', 27),
  makeReview('rev-10-12', 9, '2026-12', 5, 5, 5, 'Crisp sprint priorities and strong stakeholder communication.', 8),

  // emp-11 Siddharth Rao (Consistent)
  makeReview('rev-11-09', 10, '2026-09', 4, 5, 4, 'Month-end close completed 1 day early with clean variance commentary.', 28),
  makeReview('rev-11-10', 10, '2026-10', 4, 5, 4, 'Accurate cashflow forecast updates for leadership review.', 29),
  makeReview('rev-11-11', 10, '2026-11', 5, 5, 4, 'Automated recurring vendor invoice checks, saving 4 hours weekly.', 27),
  makeReview('rev-11-12', 10, '2026-12', 4, 5, 4, 'Zero audit discrepancies during Q4 pre-close.', 8),

  // emp-12 Kavya Reddy (Low teamwork & declining)
  makeReview('rev-12-09', 11, '2026-09', 4, 4, 3, 'Campaign creatives performed well, though asset briefs came in late for design.', 28),
  makeReview('rev-12-10', 11, '2026-10', 3, 4, 2, 'Launched ad variants without aligning messaging with sales leads.', 29),
  makeReview('rev-12-11', 11, '2026-11', 2, 3, 2, 'Missed campaign tracking UTM checks and pushed back on cross-team feedback.', 28),
  makeReview('rev-12-12', 11, '2026-12', 2, 3, 2, 'Conversion report was delayed by 3 days and lacked attribution breakdown.', 8),

  // emp-13..emp-20: Reviewed in Sep, Oct, Nov 2026, NOT YET REVIEWED in Dec 2026!
  // emp-13 Aditya Bansal
  makeReview('rev-13-09', 12, '2026-09', 4, 4, 4, 'Shipped iOS push notification fixes reliably.', 28),
  makeReview('rev-13-10', 12, '2026-10', 4, 4, 5, 'Great pairing with QA to resolve Android layout edge cases.', 29),
  makeReview('rev-13-11', 12, '2026-11', 4, 5, 4, 'Reduced app cold-start time by 22% in November release.', 27),

  // emp-14 Pooja Chatterjee
  makeReview('rev-14-09', 13, '2026-09', 5, 5, 5, 'Onboarded 6 enterprise clients smoothly with 100% activation.', 28),
  makeReview('rev-14-10', 13, '2026-10', 5, 4, 5, 'Built structured onboarding checklist used across the CS team.', 29),
  makeReview('rev-14-11', 13, '2026-11', 4, 5, 5, 'Strong client feedback and proactive risk escalation.', 27),

  // emp-15 Nikhil Kapoor (Low scorer in Nov)
  makeReview('rev-15-09', 14, '2026-09', 3, 3, 3, 'Met baseline dispatch schedules but missed SLA tracking updates twice.', 28),
  makeReview('rev-15-10', 14, '2026-10', 3, 2, 3, 'Frequent late arrivals affected morning courier coordination.', 29),
  makeReview('rev-15-11', 14, '2026-11', 2, 2, 2, 'Two shipment delays went uncommunicated to customer success until client escalated.', 28),

  // emp-16 Riya Sengupta
  makeReview('rev-16-09', 15, '2026-09', 4, 5, 4, 'Conducted 12 user interviews and synthesized clear pain points.', 28),
  makeReview('rev-16-10', 15, '2026-10', 5, 5, 4, 'Research readout directly shaped Q4 search improvements.', 29),
  makeReview('rev-16-11', 15, '2026-11', 4, 4, 5, 'Strong collaboration with designers during prototype testing.', 27),

  // emp-17 Harshvardhan Patel
  makeReview('rev-17-09', 16, '2026-09', 3, 4, 4, 'ETL jobs ran fine, though schema documentation lagged behind changes.', 28),
  makeReview('rev-17-10', 16, '2026-10', 4, 4, 4, 'Added automated data quality alerts for daily warehouse syncs.', 29),
  makeReview('rev-17-11', 16, '2026-11', 5, 4, 4, 'Resolved slow BI dashboard queries, cutting load time from 14s to 2s.', 27),

  // emp-18 Tanvi Saxena
  makeReview('rev-18-09', 17, '2026-09', 4, 5, 5, 'Organized quarterly engagement survey with 95% participation.', 28),
  makeReview('rev-18-10', 17, '2026-10', 4, 5, 5, 'Streamlined new-hire laptop & policy onboarding workflow.', 29),
  makeReview('rev-18-11', 17, '2026-11', 5, 5, 5, 'Excellent responsiveness on payroll queries and policy updates.', 27),

  // emp-19 Karan Thakur (Low output quality & improving attendance)
  makeReview('rev-19-09', 18, '2026-09', 2, 3, 3, 'Outreach volume was below target and CRM notes lacked qualification details.', 28),
  makeReview('rev-19-10', 18, '2026-10', 2, 4, 3, 'Attendance improved, but cold email personalization and call prep need coaching.', 29),
  makeReview('rev-19-11', 18, '2026-11', 3, 4, 3, 'Booked 6 qualified demos after call-script shadowing; keep building consistency.', 27),

  // emp-20 Ishita Bose
  makeReview('rev-20-09', 19, '2026-09', 4, 4, 4, 'Processed monthly reimbursements accurately and on time.', 28),
  makeReview('rev-20-10', 19, '2026-10', 4, 5, 4, 'Caught duplicate vendor billing before payout.', 29),
  makeReview('rev-20-11', 19, '2026-11', 4, 5, 5, 'Supported quarterly audit prep seamlessly alongside finance team.', 27),
];
