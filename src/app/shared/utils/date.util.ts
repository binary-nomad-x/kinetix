/** Formats an ISO date string as "MMM d, yyyy" (shared with utils.formatDate). */
export function formatIsoDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Year-month bucket (e.g. "2025-04") used by archive facets. */
export function monthBucket(iso: string): string {
  return iso.slice(0, 7);
}

/** True when both ISO timestamps fall in the same year-month. */
export function sameMonth(a: string, b: string): boolean {
  return monthBucket(a) === monthBucket(b);
}
