import { ref, toValue, watch } from 'vue';

const AUTOCOMPLETE_URL = 'https://api-prod.phila.gov/ais-autocomplete/v1/autocomplete';
// a house number, a space, then the start of a street name, e.g. "1234 m" or "1500 2"
const ADDRESS_START = /^\d{1,5}(?:-\d{1,5})?[A-Za-z]{0,3} \w+/;
const DEBOUNCE_MS = 250;
const MAX_SUGGESTIONS = 8;

// Returns a list of AIS address suggestions that follows the search text, and functions to close it
export function useAddressSuggestions(search, { clientId, enabled = true } = {}) {
  const suggestions = ref([]);
  let timer = null;
  // counts requests, so a response is only shown if nothing newer was asked for or closed since
  let latestRequest = 0;
  let skipNextChange = false;

  const hideSuggestions = () => {
    clearTimeout(timer);
    latestRequest++;
    suggestions.value = [];
  };

  const dismissSuggestions = () => {
    hideSuggestions();
    skipNextChange = true;
  };

  const fetchSuggestions = async (text) => {
    const request = ++latestRequest;
    const params = new URLSearchParams({ q: text });
    if (clientId) {
      params.set('client_id', clientId);
    }
    // keeps cached responses separate per site
    params.set('cache_origin', location.hostname);
    let addresses = [];
    try {
      const response = await fetch(`${AUTOCOMPLETE_URL}?${params}`);
      if (response.ok) {
        const data = await response.json();
        addresses = data.results.addresses.map(item => item.address).slice(0, MAX_SUGGESTIONS);
      }
    } catch (error) {
      if (import.meta.env.VITE_DEBUG) console.log('useAddressSuggestions fetch failed:', error);
    }
    if (request === latestRequest) {
      suggestions.value = addresses;
    }
  };

  if (enabled) {
    watch(() => toValue(search), (text) => {
      if (skipNextChange) {
        skipNextChange = false;
        return;
      }
      if (!text || !ADDRESS_START.test(text)) {
        hideSuggestions();
        return;
      }
      clearTimeout(timer);
      // a response still on its way is for older text, so it is not shown
      latestRequest++;
      timer = setTimeout(() => fetchSuggestions(text), DEBOUNCE_MS);
    });
  }

  return { suggestions, dismissSuggestions, hideSuggestions };
}
