import { PaginationMeta, PaginatedResponse, QueryParams } from '@core/api';

/** Query keys that control paging/sorting rather than column equality filters. */
const RESERVED_KEYS = new Set(['page', 'per_page', 'search', 'q', 'sort', 'order']);

/** Converts nested values (arrays/objects) into a searchable string. */
function searchableText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(searchableText).join(' ');
  if (typeof value === 'object') return Object.values(value as Record<string, unknown>).map(searchableText).join(' ');
  return '';
}

/** Compares two cell values in a stable, type-aware way. */
function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b));
}

/**
 * Applies the same query semantics as the planned REST API to an in-memory
 * collection: equality filters, text search, sorting and pagination.
 */
export function applyQuery<T extends object>(items: T[], params: QueryParams = {}): T[] {
  let result = [...items];
  const search = (params.search ?? params.q)?.trim().toLowerCase();
  if (search) {
    result = result.filter((item) =>
      searchableText(item).toLowerCase().includes(search),
    );
  }

  for (const [key, rawValue] of Object.entries(params)) {
    if (RESERVED_KEYS.has(key)) continue;
    if (rawValue === undefined || rawValue === null || rawValue === '') continue;
    const expected = typeof rawValue === 'boolean' ? String(rawValue) : String(rawValue);
    result = result.filter((item) => {
      const actual = (item as Record<string, unknown>)[key];
      return String(actual ?? '') === expected;
    });
  }

  if (params.sort) {
    const sortKey = params.sort;
    const factor = params.order === 'asc' ? 1 : -1;
    result.sort(
      (a, b) =>
        compareValues(
          (a as Record<string, unknown>)[sortKey],
          (b as Record<string, unknown>)[sortKey],
        ) * factor,
    );
  }

  return result;
}

/** Wraps a full result set in a Laravel-style pagination envelope. */
export function paginateItems<T>(items: T[], params: QueryParams = {}): PaginatedResponse<T> {
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const hasPaging = params.page !== undefined || params.per_page !== undefined;
  const perPage = hasPaging
    ? Math.max(1, Number(params.per_page ?? 9) || 9)
    : Math.max(1, items.length || 1);
  const total = items.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  const data = items.slice(start, start + perPage);
  const meta: PaginationMeta = {
    current_page: page,
    per_page: perPage,
    total,
    last_page: lastPage,
    from: total === 0 ? 0 : Math.min(start + 1, total),
    to: Math.min(start + data.length, total),
  };
  return { data, meta };
}

/** Runs a query and returns a paginated envelope. */
export function queryCollection<T extends object>(
  items: T[],
  params: QueryParams = {},
): PaginatedResponse<T> {
  return paginateItems(applyQuery(items, params), params);
}
