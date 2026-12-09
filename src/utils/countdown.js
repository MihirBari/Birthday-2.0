/**
 * Birthday countdown helper following Modern Web Guidance:
 * Uses native Temporal API when available, with a safe Date fallback
 * for browsers where Temporal has not shipped yet.
 */
export function getCountdownState(dateStr, timeStr = '00:00:00') {
  if (typeof Temporal !== 'undefined') {
    try {
      const tz = Temporal.Now.timeZoneId();
      const now = Temporal.Now.zonedDateTimeISO(tz);
      const target = Temporal.PlainDate.from(dateStr)
        .toPlainDateTime(timeStr)
        .toZonedDateTime(tz);

      if (Temporal.ZonedDateTime.compare(now, target) >= 0) {
        return {
          isBirthdayReached: true,
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          formattedSummary: 'It is finally your birthday!',
        };
      }

      const duration = now.until(target, {
        largestUnit: 'day',
        smallestUnit: 'second',
      });

      const formattedSummary =
        typeof Intl !== 'undefined' && 'DurationFormat' in Intl
          ? new Intl.DurationFormat('en-US', { style: 'short' }).format(duration)
          : `${duration.days}d ${duration.hours}h ${duration.minutes}m ${duration.seconds}s`;

      return {
        isBirthdayReached: false,
        days: duration.days,
        hours: duration.hours,
        minutes: duration.minutes,
        seconds: duration.seconds,
        formattedSummary,
      };
    } catch {
      // Fall through to Date fallback if target string is malformed
    }
  }

  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm, ss] = timeStr.split(':').map(Number);
  const targetMs = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, ss || 0).getTime();
  const diffMs = targetMs - Date.now();

  if (diffMs <= 0 || Number.isNaN(diffMs)) {
    return {
      isBirthdayReached: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedSummary: 'It is finally your birthday!',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isBirthdayReached: false,
    days,
    hours,
    minutes,
    seconds,
    formattedSummary: `${days}d ${hours}h ${minutes}m ${seconds}s`,
  };
}
