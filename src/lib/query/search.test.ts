import { describe, expect, it } from 'vitest';
import { ROUTE } from '@/routes';
import { readSearchQuery, searchHref } from './search';

describe('search from the URL', () => {
  it('reads direct links and server page params consistently', () => {
    const url = new URL('/?q=ภาษาไทย+%26+API&q=other', 'https://example.test');
    expect(readSearchQuery(url.searchParams)).toBe('ภาษาไทย & API');
    expect(readSearchQuery({ q: ['ภาษาไทย & API', 'other'] })).toBe('ภาษาไทย & API');
    expect(readSearchQuery({})).toBe('');
    expect(readSearchQuery({ q: '   ' })).toBe('');
  });

  it('encodes once, preserves filters, and resets pagination on a new search', () => {
    const before = new URLSearchParams('tag=a&tag=b&page=4&q=old');
    const href = searchHref(ROUTE.HOME, before, ' C++ & #1 ');
    const after = new URL(href, 'https://example.test');
    expect(after.pathname).toBe('/');
    expect(after.searchParams.getAll('tag')).toEqual(['a', 'b']);
    expect(after.searchParams.has('page')).toBe(false);
    expect(readSearchQuery(after.searchParams)).toBe('C++ & #1');
    expect(readSearchQuery(before)).toBe('old');
  });

  it('clears a search and preserves the current path', () => {
    expect(searchHref('/en', new URLSearchParams('q=test&page=2&sort=date'), ' ')).toBe('/en?sort=date');
    expect(searchHref(ROUTE.HOME, new URLSearchParams('q=test'), '')).toBe('/');
    expect(searchHref(ROUTE.HOME, new URLSearchParams('q=test&page=2'), 'test')).toBe('/?q=test&page=2');
  });

  it('reads the active URL after back and forward navigation', async () => {
    const original = location.href;
    const current = () => new URLSearchParams(location.search);
    const navigate = (delta: number) =>
      new Promise<void>((resolve) => {
        window.addEventListener('popstate', () => resolve(), { once: true });
        history.go(delta);
      });

    try {
      history.replaceState(null, '', '/?q=one');
      history.pushState(null, '', searchHref(location.pathname, current(), 'two'));
      expect(readSearchQuery(current())).toBe('two');
      await navigate(-1);
      expect(readSearchQuery(current())).toBe('one');
      await navigate(1);
      expect(readSearchQuery(current())).toBe('two');
    } finally {
      history.replaceState(null, '', original);
    }
  });
});
