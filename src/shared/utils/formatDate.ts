import {
  format,
  formatDistanceToNow,
  isToday,
  isYesterday,
  isThisWeek,
  isThisYear,
  parseISO,
} from 'date-fns';

export function formatEntryDate(dateString: string): string {
  const date = parseISO(dateString);

  if (isToday(date)) {
    return 'Today';
  }

  if (isYesterday(date)) {
    return 'Yesterday';
  }

  if (isThisWeek(date)) {
    return format(date, 'EEEE'); // "Monday", "Tuesday", etc.
  }

  if (isThisYear(date)) {
    return format(date, 'MMMM d'); // "January 5"
  }

  return format(date, 'MMMM d, yyyy'); // "January 5, 2024"
}

export function formatFullDate(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'EEEE, MMMM d, yyyy'); // "Monday, January 5, 2024"
}

export function formatShortDate(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'MMM d'); // "Jan 5"
}

export function formatTime(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'h:mm a'); // "3:30 PM"
}

export function formatRelativeTime(dateString: string): string {
  const date = parseISO(dateString);
  return formatDistanceToNow(date, { addSuffix: true }); // "2 hours ago"
}

export function formatDateForInput(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatMonthYear(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'MMMM yyyy'); // "January 2024"
}

export function getDateRangeLabel(startDate: string, endDate: string): string {
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  if (format(start, 'yyyy-MM') === format(end, 'yyyy-MM')) {
    return format(start, 'MMMM yyyy');
  }

  if (format(start, 'yyyy') === format(end, 'yyyy')) {
    return `${format(start, 'MMM')} - ${format(end, 'MMM yyyy')}`;
  }

  return `${format(start, 'MMM yyyy')} - ${format(end, 'MMM yyyy')}`;
}
