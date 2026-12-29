export const SEARCH_KEY = 'q';

type PageParams = Readonly<Record<string, string | string[] | undefined>>;
type QueryParams = Pick<URLSearchParams, 'get' | 'toString'>;

// Next page searchParams and useSearchParams() both use the first q in the URL.
export function readSearchQuery(params: PageParams | QueryParams): string {
  const value =
    typeof params.get === 'function'
      ? params.get(SEARCH_KEY)
      : SEARCH_KEY in params
        ? params[SEARCH_KEY]
        : undefined;
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

// Return a new URL. Data fetching must wait for the router to publish it.
export function searchHref(pathname: string, current: QueryParams, input: string): string {
  const next = new URLSearchParams(current.toString());
  const query = input.trim();
  if (query !== readSearchQuery(current)) next.delete('page');
  if (query) next.set(SEARCH_KEY, query);
  else next.delete(SEARCH_KEY);
  const search = next.toString();
  return search ? `${pathname}?${search}` : pathname;
}
