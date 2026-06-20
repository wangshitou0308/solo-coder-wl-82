import {
  format,
  differenceInDays,
  addDays as dfAddDays,
  isBefore as dfIsBefore,
  isAfter as dfIsAfter,
  startOfDay,
} from 'date-fns';

export function formatDate(dateStr: string, formatStr: string = 'yyyy-MM-dd'): string {
  const date = new Date(dateStr);
  return format(date, formatStr);
}

export function daysBetween(date1: string, date2: string): number {
  const d1 = startOfDay(new Date(date1));
  const d2 = startOfDay(new Date(date2));
  return differenceInDays(d2, d1);
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  const result = dfAddDays(date, days);
  return format(result, 'yyyy-MM-dd');
}

export function isBefore(date1: string, date2: string): boolean {
  const d1 = startOfDay(new Date(date1));
  const d2 = startOfDay(new Date(date2));
  return dfIsBefore(d1, d2);
}

export function isAfter(date1: string, date2: string): boolean {
  const d1 = startOfDay(new Date(date1));
  const d2 = startOfDay(new Date(date2));
  return dfIsAfter(d1, d2);
}

export function getToday(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function daysFromNow(dateStr: string): number {
  const today = startOfDay(new Date());
  const target = startOfDay(new Date(dateStr));
  return differenceInDays(target, today);
}
