type Version = { revision: number; updated_at: string; purpose: string };

// Input is newest first. Calendar buckets follow the teacher's China school week.
export function expiredVersions<T extends Version>(versions: T[], now = Date.now()): T[] {
  const dayMs = 86400000;
  const localDay = (time: number) => Math.floor((time + 8 * 3600000) / dayMs);
  const week = (day: number) => Math.floor((day + 3) / 7);
  function month(day: number) {
    const date = new Date(day * dayMs);
    return date.getUTCFullYear() * 12 + date.getUTCMonth();
  }
  const today = localDay(now);
  const kept = new Set<string>();
  let checkpoints = 0;
  return versions.filter((item, index) => {
    const day = localDay(Date.parse(item.updated_at));
    const buckets = [];
    if (today - day < 7) buckets.push('day-' + day);
    if (week(today) - week(day) < 4) buckets.push('week-' + week(day));
    if (month(today) - month(day) < 12) buckets.push('month-' + month(day));
    const representative = buckets.some(key => !kept.has(key));
    buckets.forEach(key => kept.add(key));
    const checkpoint = item.purpose === 'checkpoint' && ++checkpoints <= 30;
    return index >= 20 && !representative && !checkpoint && item.purpose !== 'archive';
  });
}
