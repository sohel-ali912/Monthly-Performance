-- Crystal People (Lite) — Supabase Schema & Seed Data
-- Run this script in your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

-- 1. Employees Roster (20 employees)
create table if not exists public.employees (
  id text primary key,
  name text not null,
  email text not null unique,
  department text not null,
  job_title text not null,
  created_at timestamptz not null default now()
);

-- 2. Monthly Performance Reviews (One row per monthly review)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null references public.employees(id) on delete cascade,
  employee_name text not null,
  reviewer_name text not null,
  review_month text not null, -- Format: YYYY-MM, e.g., '2026-12'
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  score numeric(3,2) not null,
  comment text not null,
  created_at timestamptz not null default now(),
  constraint unique_employee_month unique (employee_id, review_month)
);

-- Enable Row Level Security with prototype-friendly policies (hardcoded login mode)
grant usage on schema public to anon, authenticated;
grant select on table public.employees to anon, authenticated;
grant select, insert, update on table public.reviews to anon, authenticated;

alter table public.employees enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Allow public read employees" on public.employees;
create policy "Allow public read employees"
  on public.employees for select
  using (true);

drop policy if exists "Allow public read reviews" on public.reviews;
create policy "Allow public read reviews"
  on public.reviews for select
  using (true);

drop policy if exists "Allow public insert reviews" on public.reviews;
create policy "Allow public insert reviews"
  on public.reviews for insert
  with check (true);

drop policy if exists "Allow public update reviews" on public.reviews;
create policy "Allow public update reviews"
  on public.reviews for update
  using (true)
  with check (true);

-- Seed the 20 employees
insert into public.employees (id, name, email, department, job_title) values
  ('emp-01', 'Aarav Sharma', 'aarav.sharma@crystalgroup.in', 'Engineering', 'Frontend Developer'),
  ('emp-02', 'Priya Nair', 'priya.nair@crystalgroup.in', 'Engineering', 'Backend Engineer'),
  ('emp-03', 'Rohan Kulkarni', 'rohan.kulkarni@crystalgroup.in', 'Engineering', 'QA Analyst'),
  ('emp-04', 'Sneha Iyer', 'sneha.iyer@crystalgroup.in', 'Product', 'Product Designer'),
  ('emp-05', 'Vikram Desai', 'vikram.desai@crystalgroup.in', 'Operations', 'Operations Associate'),
  ('emp-06', 'Meera Krishnan', 'meera.krishnan@crystalgroup.in', 'Engineering', 'Full-Stack Developer'),
  ('emp-07', 'Kabir Malhotra', 'kabir.malhotra@crystalgroup.in', 'Sales & Growth', 'Account Executive'),
  ('emp-08', 'Divya Menon', 'divya.menon@crystalgroup.in', 'Customer Success', 'Support Specialist'),
  ('emp-09', 'Arjun Verma', 'arjun.verma@crystalgroup.in', 'Engineering', 'DevOps Engineer'),
  ('emp-10', 'Neha Joshi', 'neha.joshi@crystalgroup.in', 'Product', 'Associate Product Manager'),
  ('emp-11', 'Siddharth Rao', 'siddharth.rao@crystalgroup.in', 'Finance', 'Financial Analyst'),
  ('emp-12', 'Kavya Reddy', 'kavya.reddy@crystalgroup.in', 'Sales & Growth', 'Growth Marketer'),
  ('emp-13', 'Aditya Bansal', 'aditya.bansal@crystalgroup.in', 'Engineering', 'Mobile Developer'),
  ('emp-14', 'Pooja Chatterjee', 'pooja.chatterjee@crystalgroup.in', 'Customer Success', 'Onboarding Lead'),
  ('emp-15', 'Nikhil Kapoor', 'nikhil.kapoor@crystalgroup.in', 'Operations', 'Logistics Coordinator'),
  ('emp-16', 'Riya Sengupta', 'riya.sengupta@crystalgroup.in', 'Product', 'UX Researcher'),
  ('emp-17', 'Harshvardhan Patel', 'harsh.patel@crystalgroup.in', 'Engineering', 'Data Engineer'),
  ('emp-18', 'Tanvi Saxena', 'tanvi.saxena@crystalgroup.in', 'People & HR', 'HR Generalist'),
  ('emp-19', 'Karan Thakur', 'karan.thakur@crystalgroup.in', 'Sales & Growth', 'Business Development Rep'),
  ('emp-20', 'Ishita Bose', 'ishita.bose@crystalgroup.in', 'Finance', 'Accounts Executive')
on conflict (id) do nothing;

-- Seed 3 months of history (Sep-Nov 2026) + 12 completed reviews for Dec 2026
insert into public.reviews (employee_id, employee_name, reviewer_name, review_month, output_quality, attendance, teamwork, score, comment, created_at) values
  ('emp-01', 'Aarav Sharma', 'Ananya Mehta', '2026-09', 4, 4, 4, 4.00, 'Delivered dashboard components on schedule with clean unit test coverage.', '2026-09-28T10:30:00Z'),
  ('emp-01', 'Aarav Sharma', 'Ananya Mehta', '2026-10', 4, 5, 4, 4.33, 'Zero missed standups and helped refactor shared table pagination hooks.', '2026-10-29T10:30:00Z'),
  ('emp-01', 'Aarav Sharma', 'Ananya Mehta', '2026-11', 5, 5, 5, 5.00, 'Led the checkout UI revamp ahead of deadline and mentored two junior peers.', '2026-11-27T10:30:00Z'),
  ('emp-01', 'Aarav Sharma', 'Ananya Mehta', '2026-12', 5, 5, 5, 5.00, 'Consistent high bar in code reviews and proactive bug triage before release.', '2026-12-06T10:30:00Z'),

  ('emp-02', 'Priya Nair', 'Ananya Mehta', '2026-09', 5, 5, 4, 4.67, 'Zero-downtime database migration completed smoothly.', '2026-09-28T10:30:00Z'),
  ('emp-02', 'Priya Nair', 'Ananya Mehta', '2026-10', 5, 4, 5, 4.67, 'Strong API latency optimization; documented endpoints clearly for frontend.', '2026-10-29T10:30:00Z'),
  ('emp-02', 'Priya Nair', 'Ananya Mehta', '2026-11', 5, 5, 5, 5.00, 'Outstanding reliability during peak traffic week and strong cross-team pairing.', '2026-11-27T10:30:00Z'),
  ('emp-02', 'Priya Nair', 'Ananya Mehta', '2026-12', 5, 5, 4, 4.67, 'Maintained 99.98% API uptime; would love more participation in architecture demos.', '2026-12-06T10:30:00Z'),

  ('emp-03', 'Rohan Kulkarni', 'Ananya Mehta', '2026-09', 4, 4, 4, 4.00, 'Good regression test runs on sprint 14; caught two critical billing bugs.', '2026-09-28T10:30:00Z'),
  ('emp-03', 'Rohan Kulkarni', 'Ananya Mehta', '2026-10', 3, 3, 3, 3.00, 'Missed two morning QA syncs and regression sign-off slipped by one day.', '2026-10-29T10:30:00Z'),
  ('emp-03', 'Rohan Kulkarni', 'Ananya Mehta', '2026-11', 2, 2, 3, 2.33, 'Three escaped UI defects reached staging; repeated late check-ins without prior notice.', '2026-11-28T10:30:00Z'),
  ('emp-03', 'Rohan Kulkarni', 'Ananya Mehta', '2026-12', 2, 3, 2, 2.33, 'Test cases remain incomplete before freeze and handoffs to developers lacked repro steps.', '2026-12-07T10:30:00Z'),

  ('emp-04', 'Sneha Iyer', 'Ananya Mehta', '2026-09', 4, 5, 5, 4.67, 'Clean Figma specs and responsive design tokens delivered on time.', '2026-09-28T10:30:00Z'),
  ('emp-04', 'Sneha Iyer', 'Ananya Mehta', '2026-10', 5, 5, 4, 4.67, 'Usability testing insights directly improved onboarding completion.', '2026-10-29T10:30:00Z'),
  ('emp-04', 'Sneha Iyer', 'Ananya Mehta', '2026-11', 5, 4, 5, 4.67, 'Great partnership with product and engineering during mobile redesign.', '2026-11-27T10:30:00Z'),
  ('emp-04', 'Sneha Iyer', 'Ananya Mehta', '2026-12', 5, 5, 5, 5.00, 'Elevated visual consistency across all customer-facing screens this month.', '2026-12-07T10:30:00Z'),

  ('emp-05', 'Vikram Desai', 'Ananya Mehta', '2026-09', 3, 3, 4, 3.33, 'Handled daily vendor reconciliations well, though weekly trackers were submitted late.', '2026-09-28T10:30:00Z'),
  ('emp-05', 'Vikram Desai', 'Ananya Mehta', '2026-10', 3, 2, 3, 2.67, 'Multiple unplanned absences slowed down warehouse dispatch approvals.', '2026-10-29T10:30:00Z'),
  ('emp-05', 'Vikram Desai', 'Ananya Mehta', '2026-11', 2, 2, 3, 2.33, 'Inventory audit had formatting errors and missed two shift handovers.', '2026-11-28T10:30:00Z'),
  ('emp-05', 'Vikram Desai', 'Ananya Mehta', '2026-12', 3, 2, 3, 2.67, 'Output accuracy improved slightly after checklist adoption, but punctuality needs urgent focus.', '2026-12-07T10:30:00Z'),

  ('emp-06', 'Meera Krishnan', 'Ananya Mehta', '2026-09', 3, 4, 3, 3.33, 'Solid feature delivery, though PRs needed several rounds of review feedback.', '2026-09-28T10:30:00Z'),
  ('emp-06', 'Meera Krishnan', 'Ananya Mehta', '2026-10', 4, 4, 4, 4.00, 'Faster turnaround on review comments and cleaner TypeScript types.', '2026-10-29T10:30:00Z'),
  ('emp-06', 'Meera Krishnan', 'Ananya Mehta', '2026-11', 4, 5, 5, 4.67, 'Owned the notifications service end-to-end and unblocked QA proactively.', '2026-11-27T10:30:00Z'),
  ('emp-06', 'Meera Krishnan', 'Ananya Mehta', '2026-12', 5, 5, 4, 4.67, 'Shipped search indexing feature smoothly with zero production incidents.', '2026-12-07T10:30:00Z'),

  ('emp-07', 'Kabir Malhotra', 'Ananya Mehta', '2026-09', 4, 4, 4, 4.00, 'Hit 104% of monthly pipeline target with clean CRM hygiene.', '2026-09-28T10:30:00Z'),
  ('emp-07', 'Kabir Malhotra', 'Ananya Mehta', '2026-10', 4, 4, 3, 3.67, 'Strong client demos; needs tighter follow-up notes for customer success handoffs.', '2026-10-29T10:30:00Z'),
  ('emp-07', 'Kabir Malhotra', 'Ananya Mehta', '2026-11', 4, 4, 4, 4.00, 'Closed two mid-market accounts and improved handoff documentation.', '2026-11-27T10:30:00Z'),
  ('emp-07', 'Kabir Malhotra', 'Ananya Mehta', '2026-12', 4, 5, 4, 4.33, 'Consistent attendance and strong end-of-quarter closing discipline.', '2026-12-08T10:30:00Z'),

  ('emp-08', 'Divya Menon', 'Ananya Mehta', '2026-09', 4, 5, 5, 4.67, 'Maintained 96% CSAT across 140 support tickets.', '2026-09-28T10:30:00Z'),
  ('emp-08', 'Divya Menon', 'Ananya Mehta', '2026-10', 5, 5, 5, 5.00, 'Created 8 self-serve help articles that reduced repeat tickets by 18%.', '2026-10-29T10:30:00Z'),
  ('emp-08', 'Divya Menon', 'Ananya Mehta', '2026-11', 5, 5, 5, 5.00, 'Handled escalation queue calmly and trained new support hire.', '2026-11-27T10:30:00Z'),
  ('emp-08', 'Divya Menon', 'Ananya Mehta', '2026-12', 5, 4, 5, 4.67, 'Fastest median first-response time on the team this month.', '2026-12-08T10:30:00Z'),

  ('emp-09', 'Arjun Verma', 'Ananya Mehta', '2026-09', 5, 4, 3, 4.00, 'Automated CI build caching, cutting pipeline time by 35%. Worked mostly solo.', '2026-09-28T10:30:00Z'),
  ('emp-09', 'Arjun Verma', 'Ananya Mehta', '2026-10', 4, 5, 4, 4.33, 'Shared Kubernetes runbooks with backend engineers and improved alert routing.', '2026-10-29T10:30:00Z'),
  ('emp-09', 'Arjun Verma', 'Ananya Mehta', '2026-11', 5, 5, 4, 4.67, 'Smooth Terraform state migration with zero downtime.', '2026-11-27T10:30:00Z'),
  ('emp-09', 'Arjun Verma', 'Ananya Mehta', '2026-12', 4, 5, 4, 4.33, 'Reliable on-call coverage and clear post-incident writeups.', '2026-12-08T10:30:00Z'),

  ('emp-10', 'Neha Joshi', 'Ananya Mehta', '2026-09', 3, 4, 4, 3.67, 'PRDs were detailed, though scope changes mid-sprint caused minor rework.', '2026-09-28T10:30:00Z'),
  ('emp-10', 'Neha Joshi', 'Ananya Mehta', '2026-10', 4, 4, 4, 4.00, 'Better backlog grooming and clear acceptance criteria ahead of sprint planning.', '2026-10-29T10:30:00Z'),
  ('emp-10', 'Neha Joshi', 'Ananya Mehta', '2026-11', 4, 5, 5, 4.67, 'Aligned design and engineering smoothly on the reporting v2 launch.', '2026-11-27T10:30:00Z'),
  ('emp-10', 'Neha Joshi', 'Ananya Mehta', '2026-12', 5, 5, 5, 5.00, 'Crisp sprint priorities and strong stakeholder communication.', '2026-12-08T10:30:00Z'),

  ('emp-11', 'Siddharth Rao', 'Ananya Mehta', '2026-09', 4, 5, 4, 4.33, 'Month-end close completed 1 day early with clean variance commentary.', '2026-09-28T10:30:00Z'),
  ('emp-11', 'Siddharth Rao', 'Ananya Mehta', '2026-10', 4, 5, 4, 4.33, 'Accurate cashflow forecast updates for leadership review.', '2026-10-29T10:30:00Z'),
  ('emp-11', 'Siddharth Rao', 'Ananya Mehta', '2026-11', 5, 5, 4, 4.67, 'Automated recurring vendor invoice checks, saving 4 hours weekly.', '2026-11-27T10:30:00Z'),
  ('emp-11', 'Siddharth Rao', 'Ananya Mehta', '2026-12', 4, 5, 4, 4.33, 'Zero audit discrepancies during Q4 pre-close.', '2026-12-08T10:30:00Z'),

  ('emp-12', 'Kavya Reddy', 'Ananya Mehta', '2026-09', 4, 4, 3, 3.67, 'Campaign creatives performed well, though asset briefs came in late for design.', '2026-09-28T10:30:00Z'),
  ('emp-12', 'Kavya Reddy', 'Ananya Mehta', '2026-10', 3, 4, 2, 3.00, 'Launched ad variants without aligning messaging with sales leads.', '2026-10-29T10:30:00Z'),
  ('emp-12', 'Kavya Reddy', 'Ananya Mehta', '2026-11', 2, 3, 2, 2.33, 'Missed campaign tracking UTM checks and pushed back on cross-team feedback.', '2026-11-28T10:30:00Z'),
  ('emp-12', 'Kavya Reddy', 'Ananya Mehta', '2026-12', 2, 3, 2, 2.33, 'Conversion report was delayed by 3 days and lacked attribution breakdown.', '2026-12-08T10:30:00Z'),

  ('emp-13', 'Aditya Bansal', 'Ananya Mehta', '2026-09', 4, 4, 4, 4.00, 'Shipped iOS push notification fixes reliably.', '2026-09-28T10:30:00Z'),
  ('emp-13', 'Aditya Bansal', 'Ananya Mehta', '2026-10', 4, 4, 5, 4.33, 'Great pairing with QA to resolve Android layout edge cases.', '2026-10-29T10:30:00Z'),
  ('emp-13', 'Aditya Bansal', 'Ananya Mehta', '2026-11', 4, 5, 4, 4.33, 'Reduced app cold-start time by 22% in November release.', '2026-11-27T10:30:00Z'),

  ('emp-14', 'Pooja Chatterjee', 'Ananya Mehta', '2026-09', 5, 5, 5, 5.00, 'Onboarded 6 enterprise clients smoothly with 100% activation.', '2026-09-28T10:30:00Z'),
  ('emp-14', 'Pooja Chatterjee', 'Ananya Mehta', '2026-10', 5, 4, 5, 4.67, 'Built structured onboarding checklist used across the CS team.', '2026-10-29T10:30:00Z'),
  ('emp-14', 'Pooja Chatterjee', 'Ananya Mehta', '2026-11', 4, 5, 5, 4.67, 'Strong client feedback and proactive risk escalation.', '2026-11-27T10:30:00Z'),

  ('emp-15', 'Nikhil Kapoor', 'Ananya Mehta', '2026-09', 3, 3, 3, 3.00, 'Met baseline dispatch schedules but missed SLA tracking updates twice.', '2026-09-28T10:30:00Z'),
  ('emp-15', 'Nikhil Kapoor', 'Ananya Mehta', '2026-10', 3, 2, 3, 2.67, 'Frequent late arrivals affected morning courier coordination.', '2026-10-29T10:30:00Z'),
  ('emp-15', 'Nikhil Kapoor', 'Ananya Mehta', '2026-11', 2, 2, 2, 2.00, 'Two shipment delays went uncommunicated to customer success until client escalated.', '2026-11-28T10:30:00Z'),

  ('emp-16', 'Riya Sengupta', 'Ananya Mehta', '2026-09', 4, 5, 4, 4.33, 'Conducted 12 user interviews and synthesized clear pain points.', '2026-09-28T10:30:00Z'),
  ('emp-16', 'Riya Sengupta', 'Ananya Mehta', '2026-10', 5, 5, 4, 4.67, 'Research readout directly shaped Q4 search improvements.', '2026-10-29T10:30:00Z'),
  ('emp-16', 'Riya Sengupta', 'Ananya Mehta', '2026-11', 4, 4, 5, 4.33, 'Strong collaboration with designers during prototype testing.', '2026-11-27T10:30:00Z'),

  ('emp-17', 'Harshvardhan Patel', 'Ananya Mehta', '2026-09', 3, 4, 4, 3.67, 'ETL jobs ran fine, though schema documentation lagged behind changes.', '2026-09-28T10:30:00Z'),
  ('emp-17', 'Harshvardhan Patel', 'Ananya Mehta', '2026-10', 4, 4, 4, 4.00, 'Added automated data quality alerts for daily warehouse syncs.', '2026-10-29T10:30:00Z'),
  ('emp-17', 'Harshvardhan Patel', 'Ananya Mehta', '2026-11', 5, 4, 4, 4.33, 'Resolved slow BI dashboard queries, cutting load time from 14s to 2s.', '2026-11-27T10:30:00Z'),

  ('emp-18', 'Tanvi Saxena', 'Ananya Mehta', '2026-09', 4, 5, 5, 4.67, 'Organized quarterly engagement survey with 95% participation.', '2026-09-28T10:30:00Z'),
  ('emp-18', 'Tanvi Saxena', 'Ananya Mehta', '2026-10', 4, 5, 5, 4.67, 'Streamlined new-hire laptop & policy onboarding workflow.', '2026-10-29T10:30:00Z'),
  ('emp-18', 'Tanvi Saxena', 'Ananya Mehta', '2026-11', 5, 5, 5, 5.00, 'Excellent responsiveness on payroll queries and policy updates.', '2026-11-27T10:30:00Z'),

  ('emp-19', 'Karan Thakur', 'Ananya Mehta', '2026-09', 2, 3, 3, 2.67, 'Outreach volume was below target and CRM notes lacked qualification details.', '2026-09-28T10:30:00Z'),
  ('emp-19', 'Karan Thakur', 'Ananya Mehta', '2026-10', 2, 4, 3, 3.00, 'Attendance improved, but cold email personalization and call prep need coaching.', '2026-10-29T10:30:00Z'),
  ('emp-19', 'Karan Thakur', 'Ananya Mehta', '2026-11', 3, 4, 3, 3.33, 'Booked 6 qualified demos after call-script shadowing; keep building consistency.', '2026-11-27T10:30:00Z'),

  ('emp-20', 'Ishita Bose', 'Ananya Mehta', '2026-09', 4, 4, 4, 4.00, 'Processed monthly reimbursements accurately and on time.', '2026-09-28T10:30:00Z'),
  ('emp-20', 'Ishita Bose', 'Ananya Mehta', '2026-10', 4, 5, 4, 4.33, 'Caught duplicate vendor billing before payout.', '2026-10-29T10:30:00Z'),
  ('emp-20', 'Ishita Bose', 'Ananya Mehta', '2026-11', 4, 5, 5, 4.67, 'Supported quarterly audit prep seamlessly alongside finance team.', '2026-11-27T10:30:00Z')
on conflict (employee_id, review_month) do nothing;
