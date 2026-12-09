import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { useAddressSuggestions } from './useAddressSuggestions.js';

const okResponse = (addresses) => ({
  ok: true,
  json: async () => ({ results: { addresses: addresses.map(address => ({ address })) } }),
});

// returns a promise plus the function that resolves it, so a test controls when a fetch finishes
const deferred = () => {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise, resolve };
};

const calledUrl = (call = 0) => new URL(fetch.mock.calls[call][0]);

describe('useAddressSuggestions', () => {
  let search;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('location', { hostname: 'example.test' });
    vi.stubGlobal('fetch', vi.fn(async () => okResponse([])));
    search = ref('');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('does not fetch for non-address text', async () => {
    const { suggestions } = useAddressSuggestions(search, { clientId: 'abc' });
    for (const text of ['12', 'food', '19107', '1234', '1234 ']) {
      search.value = text;
      await vi.advanceTimersByTimeAsync(250);
    }
    expect(fetch).not.toHaveBeenCalled();
    expect(suggestions.value).toEqual([]);
  });

  it('fetches after 250 ms for an address', async () => {
    fetch.mockResolvedValue(okResponse(['1234 MARKET ST', '1234 S MARKOE ST']));
    const { suggestions } = useAddressSuggestions(search, { clientId: 'abc' });
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(249);
    expect(fetch).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(1);
    const url = calledUrl();
    expect(url.origin + url.pathname).toBe('https://api-prod.phila.gov/ais-autocomplete/v1/autocomplete');
    expect(url.searchParams.get('q')).toBe('1234 mark');
    expect(url.searchParams.get('client_id')).toBe('abc');
    expect(url.searchParams.get('cache_origin')).toBe('example.test');
    expect(suggestions.value).toEqual(['1234 MARKET ST', '1234 S MARKOE ST']);
  });

  it('omits client_id when none is given', async () => {
    useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    expect(calledUrl().searchParams.has('client_id')).toBe(false);
  });

  it('numbered street triggers', async () => {
    useAddressSuggestions(search);
    search.value = '1500 2';
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('debounces typing', async () => {
    useAddressSuggestions(search);
    search.value = '1234 m';
    await vi.advanceTimersByTimeAsync(100);
    search.value = '1234 ma';
    await vi.advanceTimersByTimeAsync(100);
    search.value = '1234 mar';
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(calledUrl().searchParams.get('q')).toBe('1234 mar');
  });

  it('keeps only the latest response', async () => {
    const first = deferred();
    const second = deferred();
    fetch.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const { suggestions } = useAddressSuggestions(search);
    search.value = '1234 m';
    await vi.advanceTimersByTimeAsync(250);
    search.value = '1234 ma';
    await vi.advanceTimersByTimeAsync(250);
    second.resolve(okResponse(['B']));
    await vi.advanceTimersByTimeAsync(0);
    first.resolve(okResponse(['A']));
    await vi.advanceTimersByTimeAsync(0);
    expect(suggestions.value).toEqual(['B']);
  });

  it('ignores a response for text that has since changed', async () => {
    const pending = deferred();
    fetch.mockReturnValueOnce(pending.promise);
    const { suggestions } = useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    search.value = '5000 wal';
    await vi.advanceTimersByTimeAsync(100);
    pending.resolve(okResponse(['1234 MARKET ST']));
    await vi.advanceTimersByTimeAsync(0);
    expect(suggestions.value).toEqual([]);
  });

  it('shows at most 8', async () => {
    const addresses = Array.from({ length: 10 }, (_, i) => `${i} MARKET ST`);
    fetch.mockResolvedValue(okResponse(addresses));
    const { suggestions } = useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    expect(suggestions.value).toEqual(addresses.slice(0, 8));
  });

  it('no suggestions on error', async () => {
    fetch.mockRejectedValueOnce(new Error('network down'));
    fetch.mockResolvedValueOnce({ ok: false, status: 401 });
    const { suggestions } = useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    expect(suggestions.value).toEqual([]);
    search.value = '1234 marke';
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(suggestions.value).toEqual([]);
  });

  it('clearing the text clears the list at once', async () => {
    fetch.mockResolvedValue(okResponse(['1234 MARKET ST']));
    const { suggestions } = useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    expect(suggestions.value).toEqual(['1234 MARKET ST']);
    search.value = '';
    await vi.advanceTimersByTimeAsync(0);
    expect(suggestions.value).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('hide cancels pending debounce', async () => {
    const { hideSuggestions } = useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(100);
    hideSuggestions();
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('hide drops in-flight response', async () => {
    const pending = deferred();
    fetch.mockReturnValueOnce(pending.promise);
    const { suggestions, hideSuggestions } = useAddressSuggestions(search);
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    hideSuggestions();
    pending.resolve(okResponse(['1234 MARKET ST']));
    await vi.advanceTimersByTimeAsync(0);
    expect(suggestions.value).toEqual([]);
  });

  it('dismiss skips the next change', async () => {
    const { dismissSuggestions } = useAddressSuggestions(search);
    dismissSuggestions();
    search.value = '1234 MARKET ST';
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).not.toHaveBeenCalled();
    search.value = '1234 MARKET S';
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('disabled never fetches', async () => {
    useAddressSuggestions(search, { enabled: false });
    search.value = '1234 mark';
    await vi.advanceTimersByTimeAsync(250);
    expect(fetch).not.toHaveBeenCalled();
  });
});
