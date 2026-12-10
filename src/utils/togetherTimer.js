/**
 * Calculates live elapsed time since the relationship start date ("How long I've been falling for you").
 * Uses Temporal when natively available, with a safe Date fallback.
 */
export function getTogetherDuration(startDateStr) {
  if (!startDateStr) return { days: 0, hours: 0, minutes: 0 };

  if (typeof Temporal !== 'undefined') {
    try {
      const tz = Temporal.Now.timeZoneId();
      const now = Temporal.Now.zonedDateTimeISO(tz);
      const start = Temporal.PlainDate.from(startDateStr)
        .toPlainDateTime('00:00:00')
        .toZonedDateTime(tz);
      if (Temporal.ZonedDateTime.compare(now, start) <= 0) {
        return { days: 0, hours: 0, minutes: 0 };
      }
      const dur = now.since(start, { largestUnit: 'day', smallestUnit: 'minute' });
      return { days: dur.days, hours: dur.hours, minutes: dur.minutes };
    } catch {
      // Fallback below
    }
  }

  const [y, m, d] = startDateStr.split('-').map(Number);
  const startMs = new Date(y || 2024, (m || 1) - 1, d || 1, 0, 0, 0).getTime();
  const diffMs = Math.max(0, Date.now() - startMs);
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const minutes = totalMins % 60;
  return { days, hours, minutes };
}
