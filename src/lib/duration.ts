export type DurationUnit = 'MINUTES' | 'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS';

export function durationToMinutes(value: number, unit: DurationUnit): number {
  switch (unit) {
    case 'HOURS':
      return value * 60;
    case 'DAYS':
      return value * 60 * 24;
    case 'WEEKS':
      return value * 60 * 24 * 7;
    case 'MONTHS':
      return value * 60 * 24 * 30;
    case 'MINUTES':
    default:
      return value;
  }
}

export function minutesToBestUnit(totalMinutes: number | null | undefined): { value: number; unit: DurationUnit } {
  if (!totalMinutes || totalMinutes <= 0) return { value: 30, unit: 'MINUTES' };

  if (totalMinutes % (60 * 24 * 30) === 0) {
    return { value: totalMinutes / (60 * 24 * 30), unit: 'MONTHS' };
  }
  if (totalMinutes % (60 * 24 * 7) === 0) {
    return { value: totalMinutes / (60 * 24 * 7), unit: 'WEEKS' };
  }
  if (totalMinutes % (60 * 24) === 0) {
    return { value: totalMinutes / (60 * 24), unit: 'DAYS' };
  }
  if (totalMinutes % 60 === 0) {
    return { value: totalMinutes / 60, unit: 'HOURS' };
  }
  return { value: totalMinutes, unit: 'MINUTES' };
}

export function formatDuration(totalMinutes: number | null | undefined): string {
  if (!totalMinutes || totalMinutes <= 0) return 'Self-paced';

  if (totalMinutes < 60) return `${totalMinutes} Mins`;
  if (totalMinutes % (60 * 24 * 30) === 0) {
    const m = totalMinutes / (60 * 24 * 30);
    return `${m} ${m === 1 ? 'Month' : 'Months'}`;
  }
  if (totalMinutes % (60 * 24 * 7) === 0) {
    const w = totalMinutes / (60 * 24 * 7);
    return `${w} ${w === 1 ? 'Week' : 'Weeks'}`;
  }
  if (totalMinutes % (60 * 24) === 0) {
    const d = totalMinutes / (60 * 24);
    return `${d} ${d === 1 ? 'Day' : 'Days'}`;
  }
  if (totalMinutes % 60 === 0) {
    const h = totalMinutes / 60;
    return `${h} ${h === 1 ? 'Hour' : 'Hours'}`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const remainingMins = totalMinutes % 60;
  return `${hours}h ${remainingMins}m`;
}
