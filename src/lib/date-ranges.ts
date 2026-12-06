export interface DateRanges {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  lastWeekEnd: Date;
}

/**
 * Computes consistent date boundaries in local server time.
 * Week starts on Monday 00:00:00.000.
 */
export function getDateRanges(referenceDate: Date = new Date()): DateRanges {
  const now = new Date(referenceDate);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // JS getDay(): 0 = Sun, 1 = Mon, ..., 6 = Sat
  const dayOfWeek = todayStart.getDay();
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - diffToMonday);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const lastWeekEnd = new Date(thisWeekStart);

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    lastWeekEnd,
  };
}
