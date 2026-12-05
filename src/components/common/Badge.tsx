import React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'navy' | 'success' | 'warning' | 'danger' | 'info';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-[#475467] border-[#E2E7EE]',
  brand: 'bg-[#EFF6FC] text-[#075A96] border-[#DCEBF8]',
  navy: 'bg-[#14264B]/10 text-[#14264B] border-[#14264B]/20',
  success: 'bg-[#E8F5EF] text-[#16865B] border-[#BBE5D3]',
  warning: 'bg-[#FEF6E6] text-[#B7791F] border-[#F8DFAA]',
  danger: 'bg-[#FDECEC] text-[#D64545] border-[#F6C2C2]',
  info: 'bg-[#EFF6FC] text-[#075A96] border-[#DCEBF8]',
};

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  // Verification & Accounts
  Verified: 'success',
  Active: 'success',
  Pending: 'warning',
  'Pending Approval': 'warning',
  'Not Submitted': 'neutral',
  'Changes Requested': 'warning',
  Rejected: 'danger',
  Inactive: 'neutral',
  Draft: 'neutral',
  Closed: 'neutral',
  Published: 'success',
  Approved: 'success',

  // Applications & Recruitment
  Applied: 'brand',
  'Under Review': 'info',
  'Resume Screening': 'info',
  Assessment: 'warning',
  'Technical Interview': 'brand',
  'HR Interview': 'navy',
  Shortlisted: 'success',
  Selected: 'success',
  'Offer Released': 'success',
  Withdrawn: 'neutral',

  // Interviews & Offers
  Scheduled: 'brand',
  Completed: 'success',
  Cancelled: 'danger',
  Cleared: 'success',
  'Needs Review': 'warning',
  Released: 'brand',
  Accepted: 'success',

  // Eligibility
  ELIGIBLE: 'success',
  Eligible: 'success',
  NOT_ELIGIBLE: 'danger',
  'Not Eligible': 'danger',
  VERIFICATION_REQUIRED: 'warning',
  'Verification Required': 'warning',
  PASS: 'success',
  FAIL: 'danger',

  // Roles
  STUDENT: 'brand',
  FACULTY: 'info',
  RECRUITER: 'navy',
  TPO: 'success',
  SUPER_ADMIN: 'warning',
};

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  status?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, tone, status, className = '' }) => {
  const resolvedTone: BadgeTone = tone ?? (status ? STATUS_TONE_MAP[status] ?? 'neutral' : 'neutral');
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap ${TONE_CLASSES[resolvedTone]} ${className}`}
    >
      {children}
    </span>
  );
};
