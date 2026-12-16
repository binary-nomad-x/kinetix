/** Generates a random integer between the given inclusive limits. */
export function generateRandomNumber(lower: number = 100_00_00, upper: number = 999_99_99): number {
  return Math.floor(Math.random() * (upper - lower + 1)) + lower;
}

/** Formats a date as "MMM d, yyyy", returning an empty string for invalid dates. */
export function formatDate(date: Date | string): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(dateObj.getTime())) {
    return '';
  }

  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Extracts a message from an unknown error with a fallback. */
export function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}
