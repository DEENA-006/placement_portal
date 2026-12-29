import { formatDistanceToNow, format, isPast, differenceInDays } from 'date-fns';

export function formatDate(date: string | undefined): string {
  if (!date) return 'N/A';
  return format(new Date(date), 'MMM d, yyyy');
}

export function formatDateTime(date: string | undefined): string {
  if (!date) return 'N/A';
  return format(new Date(date), 'MMM d, yyyy h:mm a');
}

export function timeAgo(date: string): string {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function deadlineText(deadline: string): { text: string; urgent: boolean } {
  if (!deadline) return { text: 'Rolling', urgent: false };
  const d = new Date(deadline);
  if (isPast(d)) return { text: 'Expired', urgent: true };
  const days = differenceInDays(d, new Date());
  if (days <= 3) return { text: `${days}d left`, urgent: true };
  if (days <= 7) return { text: `${days}d left`, urgent: false };
  return { text: formatDate(deadline), urgent: false };
}

export function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return parts
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';
}

export function capitalize(s: string): string {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
}

export function classNames(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
