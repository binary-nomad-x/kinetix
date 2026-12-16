/** Converts a title into a URL-safe slug. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** True when two slugs collide case-insensitively. */
export function slugsEqual(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}
