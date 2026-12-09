# Address suggestions in the search bar

## Why

The mail-in-vote finder team asked for address suggestions as people type. That finder's search bar only takes addresses, and it is the first app to turn this on. Other finders mix addresses, keywords, and zip codes in one bar; the design works there too, because suggestions only start for text that `handleSubmit` already searches as an address (see the first call below).

## Goals

- When an app turns it on, typing an address in `AddressSearchControl.vue` shows a list of matching addresses from AIS.
- Picking a suggestion runs the same address search that pressing Enter runs today.
- Works with mouse, touch, and keyboard (arrow keys, Enter, Escape), and is announced to screen readers.

## Non-goals

- Keyword or zip code suggestions.
- Changing anything that happens after a search is submitted.
- Turning suggestions on in any app other than mail-in-vote.

## Anti-goals

- Apps that don't opt in must behave and look exactly as they do now, with no extra requests.
- No request on every keystroke for input that isn't an address yet.

## Approaches

- **A. Suggestion list under the existing input (picked).** A small composable fetches suggestions; the component shows a dropdown styled like the current input. Fits the old component with the least change.
- B. Replace the input with phila-ui-4's `Search` component, which has suggestions built in. It looks different from every other vue3-pinboard app and is a structural change in a package that only gets fixes.
- C. A native `<datalist>`. Little code, but unstyleable, inconsistent across browsers, and picking an option doesn't submit.

## Design

- **Opt-in:** `searchBar.addressSuggestions: true` in the app's `$config`. Off by default.
- **Source:** the gateway's AIS autocomplete, `https://api-prod.phila.gov/ais-autocomplete/v1/autocomplete?q=<text>`, with the app's `gatewayClientId` as `client_id` (same as `GeocodeStore.fillAisData`). Suggestions are `results.addresses[].address`.
- **Composable:** `src/composables/useAddressSuggestions.js`, following map-core's `useAisAddressSuggestions` (watch the text, fetch, dismiss after a pick so the pick doesn't refetch).
- **Picking:** sets `MainStore.searchValue` to the address and calls the existing `handleSubmit`.

## Calls Claude made (check these)

- Fetch only once the text looks like the start of an address: a house number, a space, and then a letter or digit (the same test pinboard-3 uses; the digit keeps numbered streets like "1500 2nd St" working). Keywords ("food") and zip codes ("19107") never match it, so the bar can be shared with keyword and zip code search. Everything it matches, `handleSubmit` already treats as an address. A keyword that starts with a number ("24 hour") may show address suggestions, but Enter already searches it as an address today.
- Wait about 250 ms after the last keystroke before fetching, and ignore responses for text that has since changed.
- Show at most 8 suggestions.
- Close the list on Escape, on a pick, on submit, and when focus leaves the search bar.
- Errors just show no suggestions.
- Ships as pinboard 2.10.0 (new feature). Mail-in-vote gets the bump plus the config line on its own branch; its production deploy waits on the new AWS credentials.

## Left to the builder

Exact markup and CSS of the list, and the ARIA attributes (follow the WAI-ARIA combobox pattern).
