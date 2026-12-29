export const APP_NAME = 'Campus360';

export const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'internship', label: 'Internship' },
  { value: 'job', label: 'Job' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'scholarship', label: 'Scholarship' },
  { value: 'competition', label: 'Competition' },
  { value: 'research', label: 'Research' },
  { value: 'other', label: 'Other' },
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  internship: 'bg-emerald-100 text-emerald-700',
  hackathon: 'bg-amber-100 text-amber-700',
  workshop: 'bg-purple-100 text-purple-700',
  job: 'bg-blue-100 text-blue-700',
  scholarship: 'bg-rose-100 text-rose-700',
  competition: 'bg-indigo-100 text-indigo-700',
  research: 'bg-cyan-100 text-cyan-700',
  other: 'bg-gray-100 text-gray-700',
};

export const VERIFICATION_STATUS_COLORS: Record<string, string> = {
  self_reported: 'bg-gray-100 text-gray-600',
  pending: 'bg-yellow-100 text-yellow-700',
  verified: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};

export const APPLICATION_STATUS_COLORS: Record<string, string> = {
  applied: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-600',
};

export const PROJECT_STATUS_COLORS: Record<string, string> = {
  open: 'bg-emerald-100 text-emerald-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed: 'bg-blue-100 text-blue-700',
};

export const PROFICIENCY_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
] as const;

export const PROFICIENCY_COLORS: Record<string, string> = {
  beginner: 'bg-gray-100 text-gray-600',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-emerald-100 text-emerald-700',
  expert: 'bg-amber-100 text-amber-700',
};

export const ROLE_COLORS: Record<string, string> = {
  student: 'bg-emerald-100 text-emerald-700',
  faculty: 'bg-purple-100 text-purple-700',
  admin: 'bg-amber-100 text-amber-700',
};

export const ACCOUNT_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  inactive: 'bg-gray-100 text-gray-600',
  suspended: 'bg-red-100 text-red-700',
};

export const PAGE_SIZE = 12;
