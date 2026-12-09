# Address Suggestions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Opt-in AIS address suggestions under the vue3-pinboard search bar, released as 2.10.0 and turned on in mail-in-vote-finder.

**Architecture:** A composable (`useAddressSuggestions`) watches the search text and fetches from the gateway's AIS autocomplete; `AddressSearchControl.vue` renders the list as a WAI-ARIA combobox and sends a picked address through the existing `handleSubmit`. Apps opt in with `searchBar.addressSuggestions: true`.

**Tech Stack:** Vue 3.5 `<script setup>`, Pinia, Vite 7, vitest (new dev dependency, composable tests only), Bulma styles.

**Spec:** `docs/superpowers/specs/2026-12-09-address-suggestions-design.md`

## Global Constraints

- Repo: `vue3-pinboard`, branch `feature/address-suggestions` (from `origin/main` at `cfd83c5`, version 2.9.0). vue3-pinboard is in fixes-only mode: no restructuring beyond what this plan names.
- Off by default. With `searchBar.addressSuggestions` not `true`, the component must render and behave exactly as today and make no autocomplete requests.
- Endpoint: `https://api-prod.phila.gov/ais-autocomplete/v1/autocomplete`, params `q`, `client_id` (only when `$config.gatewayClientId` is set), `cache_origin` = `location.hostname` (same as `GeocodeStore.fillAisData`).
- Suggestions are `results.addresses[].address`, at most 8.
- Trigger regex (pinboard-3's): `/^\d{1,5}(?:-\d{1,5})?[A-Za-z]{0,3} \w+/`.
- Debounce 250 ms.
- Any fetch error or non-OK status → no suggestions, nothing thrown or logged outside `VITE_DEBUG`.
- Never commit gateway client ids.
- Match surrounding style: 2-space indent, semicolons, single quotes, `if (import.meta.env.VITE_DEBUG) console.log(...)` for debug output.
- Andy hand-tests before any commit. "Commit" steps below mean: stop, show the diff summary and proposed message, and let Andy commit.

## Review Focus

1. **The browser's own autofill dropdown** (input has `autocomplete="on"`) would cover our list → set `autocomplete="off"` when suggestions are on (Task 2, Step 2; checked in Task 2, Step 4).
2. **The list reopening after a submit or pick** because a debounce timer or an in-flight request finishes late → `hideSuggestions`/`dismissSuggestions` cancel both (Task 1 tests `hide cancels pending debounce` and `hide drops in-flight response`).
3. **Clicking an option loses to the input's blur**, closing the list before the click lands → options use `@mousedown.prevent` (Task 2, Step 2; checked in Task 2, Step 4).
4. **Numbered streets** ("1500 2nd St") must still get suggestions → Task 1 test `numbered street triggers`.
5. **Android keyboards:** Vue's `v-model` skips updates while a word is being composed, so suggestions would wait until the word is finished → bind with `:value` + `@input` (Task 2, Step 2; checked by hand on an Android phone in Task 2, Step 4).

---

### Task 1: `useAddressSuggestions` composable, with vitest

**Files:**
- Modify: `package.json` (add `vitest@^3.2.4` to devDependencies, script `"test": "vitest run"`), `package-lock.json`
- Create: `src/composables/useAddressSuggestions.js`
- Test: `src/composables/useAddressSuggestions.test.js`

**Interfaces:**
- Produces: `export function useAddressSuggestions(search, { clientId, enabled = true } = {})`
  - `search`: a Ref<string> (or getter) holding the input text
  - returns `{ suggestions, dismissSuggestions, hideSuggestions }`
  - `suggestions`: Ref<string[]>
  - `hideSuggestions()`: clears the list, cancels any pending debounce, and drops any in-flight response
  - `dismissSuggestions()`: does what `hideSuggestions` does, and also skips the fetch for the next change to `search` (used when a pick writes the address into the input)

- [ ] **Step 1: Add vitest**

Run: `npm install -D vitest@^3.2.4`, then add `"test": "vitest run"` to `scripts`.
Expected: `npm test` runs and reports "No test files found".

- [ ] **Step 2: Write the failing tests** in `src/composables/useAddressSuggestions.test.js`

Setup per test: `vi.useFakeTimers()`, `vi.stubGlobal('location', { hostname: 'example.test' })`, `vi.stubGlobal('fetch', vi.fn())`. Helper `okResponse(addresses)` resolves to `{ ok: true, json: async () => ({ results: { addresses: addresses.map(a => ({ address: a })) } }) }`. Drive changes with `search.value = '…'`, then `await vi.advanceTimersByTimeAsync(250)`.

- `does not fetch for non-address text`: for each of `'12'`, `'food'`, `'19107'`, `'1234'`, `'1234 '`: `fetch` not called; `suggestions.value` is `[]`.
- `fetches after 250 ms for an address`: `'1234 mark'` → not called at 249 ms; called once at 250 ms. Parse the URL: origin+path is `https://api-prod.phila.gov/ais-autocomplete/v1/autocomplete`, `q` = `'1234 mark'`, `client_id` = `'abc'`, `cache_origin` = `'example.test'`. With response `['1234 MARKET ST', '1234 S MARKOE ST']`, `suggestions.value` equals that array.
- `omits client_id when none is given`: same call with no `clientId` → no `client_id` param.
- `numbered street triggers`: `'1500 2'` → fetch called once.
- `debounces typing`: set `'1234 m'`, `'1234 ma'`, `'1234 mar'` 100 ms apart, then advance 250 ms → one fetch, `q` = `'1234 mar'`.
- `keeps only the latest response`: `'1234 m'` → advance 250 ms (fetch A pending); `'1234 ma'` → advance 250 ms (fetch B pending). Resolve B with `['B']`, then A with `['A']` → `suggestions.value` is `['B']`.
- `shows at most 8`: a response with 10 addresses → length 8, the first 8 in order.
- `no suggestions on error`: fetch rejects → `[]`; fetch resolves `{ ok: false, status: 401 }` → `[]`. Neither throws.
- `clearing the text clears the list at once`: after suggestions are shown, `search.value = ''` → `[]` with no timer advance, and no fetch.
- `hide cancels pending debounce`: `'1234 mark'`, advance 100 ms, `hideSuggestions()`, advance 250 ms → fetch not called.
- `hide drops in-flight response`: `'1234 mark'`, advance 250 ms (fetch pending), `hideSuggestions()`, then resolve → `suggestions.value` is `[]`.
- `dismiss skips the next change`: `dismissSuggestions()`, then `search.value = '1234 MARKET ST'`, advance 250 ms → fetch not called. The change after that fetches normally.
- `disabled never fetches`: `enabled: false`, `'1234 mark'`, advance 250 ms → fetch not called.

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL, unable to import `./useAddressSuggestions.js`.

- [ ] **Step 4: Implement `useAddressSuggestions` in `src/composables/useAddressSuggestions.js`**

`watch` on `() => toValue(search)`. Empty or non-matching text: hide at once. Matching text: restart a 250 ms `setTimeout`. Give each fetch a request counter; apply a response only if its counter is still the latest, and have `hideSuggestions` bump the counter. Build params with `URLSearchParams` in the same order as `GeocodeStore.fillAisData`. Add a one-line comment above the function saying what it returns (start with a verb).

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: all 13 tests PASS.

- [ ] **Step 6: Lint**

Run: `npm run lint`
Expected: no errors in the two new files.

- [ ] **Step 7: Commit (Andy)**

Files: `package.json`, `package-lock.json`, `src/composables/useAddressSuggestions.js`, `src/composables/useAddressSuggestions.test.js`.
Message: `adds useAddressSuggestions, which fetches AIS address suggestions as the user types`

---

### Task 2: Suggestion list in `AddressSearchControl.vue`

**Files:**
- Modify: `src/components/AddressSearchControl.vue`

**Interfaces:**
- Consumes: `useAddressSuggestions` from Task 1.
- Config read: `$config.searchBar.addressSuggestions === true`, `$config.gatewayClientId`.

- [ ] **Step 1: Wire up the composable**

`const suggestionsOn = $config.searchBar.addressSuggestions === true;` then call `useAddressSuggestions(() => MainStore.searchValue, { clientId: $config.gatewayClientId, enabled: suggestionsOn })`. Add `activeIndex` (`ref(-1)`), reset to `-1` whenever `suggestions` changes.

- [ ] **Step 2: Template and handlers**

- Input: replace `v-model` with `:value="MainStore.searchValue"` and `@input="MainStore.searchValue = $event.target.value"` (Review Focus 5). Replace `@keydown.enter` with `@keydown="onKeydown"`. Set `:autocomplete="suggestionsOn ? 'off' : 'on'"`.
- Combobox ARIA on the input, only when `suggestionsOn`: `role="combobox"`, `aria-autocomplete="list"`, `:aria-expanded`, `:aria-controls="inputId + '-suggestions'"`, and `:aria-activedescendant` set to the active option's id (or no attribute when `activeIndex` is `-1`). Give the existing `<label>` `:id="inputId + '-label'"`.
- List: a `<ul role="listbox">` inside the input's `.control` div, rendered when `suggestions.length`, with `:id="inputId + '-suggestions'"` and `:aria-labelledby="inputId + '-label'"`. Each `<li role="option">` has `:id="inputId + '-suggestion-' + i"`, `:aria-selected="i === activeIndex"`, `@mousedown.prevent` (Review Focus 3), and `@click="pickSuggestion(address)"`.
- `onKeydown(event)`: ArrowDown/ArrowUp move `activeIndex` within `-1 … suggestions.length - 1`, no wrap, `preventDefault`. Enter picks the active suggestion if `activeIndex >= 0`, otherwise runs `handleSubmit(MainStore.searchValue)`. Escape calls `hideSuggestions()`.
- `pickSuggestion(address)`: `dismissSuggestions()`, set `MainStore.searchValue = address`, then `handleSubmit(address)`.
- `handleSubmit` calls `hideSuggestions()` first. `clearSearch` calls it too.
- `@focusout` on the holder div: if `event.relatedTarget` is outside the holder, call `hideSuggestions()`.
- Styles (scoped): the list sits absolutely under the input, the input's full width, white background, the input's `2px solid #0f4d90` border, `z-index: 3`, no bullets. The active and hovered option uses `#2176d2` background with white text. The list scrolls if needed.

- [ ] **Step 3: Build and lint**

Run: `npm run build` then `npm run lint`.
Expected: the build succeeds; no lint errors in `AddressSearchControl.vue`.

- [ ] **Step 4: Hand test in mail-in-vote-finder (Andy)**

In vue3-pinboard, `npm pack` creates `phila-pinboard-2.9.0.tgz`. In mail-in-vote-finder, on a throwaway branch: `npm install ..\vue3-pinboard\phila-pinboard-2.9.0.tgz`, then add `addressSuggestions: true` to `searchBar` in `src/main.js`. Andy runs the dev server and checks:
- Typing `1234 mark` shows `1234 MARKET ST` within about half a second, and the browser's own autofill list doesn't show.
- Clicking a suggestion runs the search (map and list update, URL has `?address=1234 MARKET ST`), and the list stays closed.
- Arrow keys highlight options, Enter picks the highlighted one, Enter with none highlighted searches the typed text, Escape closes the list.
- Clicking the map or tabbing away closes the list.
- `1500 2` shows suggestions.
- Mobile width (under 768 px) shows the list under the mobile search bar.
- On an Android phone (or Chrome device mode as a fallback), suggestions appear while typing the street name, not only after a space.
- With `addressSuggestions` removed from the config, the bar looks and behaves as before, and the Network tab shows no autocomplete requests.

Expected: all pass. Afterwards: `git checkout -- package.json package-lock.json src/main.js` in mail-in-vote-finder.

- [ ] **Step 5: Commit (Andy)**

Message: `shows AIS address suggestions under the search bar when searchBar.addressSuggestions is on`

---

### Task 3: Fix the crash on non-address text in address-only apps

`handleSubmit` calls `this.$warning(...)`. `<script setup>` has no `this`, so in an app without keyword search, submitting text like `market st` throws and nothing happens.

**Files:**
- Modify: `src/components/AddressSearchControl.vue:116-119`

- [ ] **Step 1: Replace the call**

Use `bulmaToast.toast({ message: 'Please search an address', type: 'is-warning', duration: 4000 })`, importing `* as bulmaToast from 'bulma-toast'` the way `PrintShareSection.vue` does. Keep the same English text.

- [ ] **Step 2: Hand test (Andy)**

In mail-in-vote-finder (packed as in Task 2, Step 4): submitting `market st` shows a warning toast "Please search an address", and the console shows no error.

- [ ] **Step 3: Commit (Andy)**

Message: `fixes the warning when an address-only app gets text that isn't an address`

---

### Task 4: Document, PR, release 2.10.0

- [ ] **Step 1: Wiki**

In `..\vue3-pinboard.wiki`, find the page that documents `searchBar` options and add `addressSuggestions` (boolean, default `false`): "Shows address suggestions as the user types an address. Uses the app's `gatewayClientId`." Andy commits the wiki separately.

- [ ] **Step 2: Push and open the PR (after Andy's OK)**

Push with `git push -u origin feature/address-suggestions`. Open a PR to `main` titled `Address suggestions in the search bar (opt-in)`. The body lists the config option, the `$warning` fix, and the hand-test checklist from Task 2, Step 4.

- [ ] **Step 3: Release (Andy, after merge)**

On updated `main`: `npm version minor` (→ 2.10.0), then `git push`, then `git push --tags`. Confirm with `npm view @phila/pinboard version` → `2.10.0`.

---

### Task 5: Stage mail-in-vote-finder

**Files:**
- Modify: `mail-in-vote-finder/package.json`, `package-lock.json`, `src/main.js`

- [ ] **Step 1: Branch**

In mail-in-vote-finder: `git fetch origin`, then `git switch --no-track -c address-suggestions origin/main`.

- [ ] **Step 2: Upgrade and turn on**

Run `npm install @phila/pinboard@2.10.0 --save-exact`. Add `addressSuggestions: true,` to `searchBar` in `src/main.js`, after `searchDistance: 3,`.

- [ ] **Step 3: Build**

Run: `npm run build:development`
Expected: succeeds. `dist/assets/*.js` contains `ais-autocomplete/v1/autocomplete`.

- [ ] **Step 4: Hand test (Andy)** with the Task 2, Step 4 list, against the published 2.10.0.

- [ ] **Step 5: Commit, push, PR to `main` (after Andy's OK)**

Message: `upgrades @phila/pinboard to 2.10.0 and turns on address suggestions`. The production PR waits until the new AWS credentials are in the repo secrets.
