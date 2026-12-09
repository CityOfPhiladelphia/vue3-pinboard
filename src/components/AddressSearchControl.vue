<script setup>

import { useMainStore } from '../stores/MainStore.js';
// import { useMapStore } from '../stores/MapStore.js';
// import { useGeocodeStore } from '../stores/GeocodeStore.js';
// import { useDataStore } from '../stores/DataStore.js';
import { useConfigStore } from '../stores/ConfigStore.js';
import { useRoute, useRouter } from 'vue-router';
import { computed, ref, watch } from 'vue';
import trackEvent from '../util/track-event.js';
import { useAddressSuggestions } from '../composables/useAddressSuggestions.js';
import * as bulmaToast from 'bulma-toast';

import { useI18n } from 'vue-i18n';
const { t } = useI18n();

const ConfigStore = useConfigStore();
const $config = ConfigStore.config;

const MainStore = useMainStore();
// const MapStore = useMapStore();

const router = useRouter();
const route = useRoute();

const props = defineProps({
  // searchPlaceholder: {
  //   type: String,
  //   default: 'Search by address',
  // },
  inputId: {
    type: String,
    default: 'address-search-input',
  },
});

// apps turn on address suggestions with searchBar.addressSuggestions: true
const suggestionsOn = $config.searchBar.addressSuggestions === true;
const { suggestions, dismissSuggestions, hideSuggestions } = useAddressSuggestions(
  () => MainStore.searchValue,
  { clientId: $config.gatewayClientId, enabled: suggestionsOn },
);

// the suggestion highlighted with the arrow keys, -1 for none
const activeIndex = ref(-1);
watch([suggestions, () => MainStore.searchValue], () => {
  activeIndex.value = -1;
});

const suggestionsId = computed(() => props.inputId + '-suggestions');
const suggestionId = (index) => props.inputId + '-suggestion-' + index;

const clearSearch = () => {
  if (import.meta.env.VITE_DEBUG) console.log('clearSearch is running');
  hideSuggestions();
  MainStore.searchValue = '';
}

const searchPlaceholder = computed(() => {
  const searchTypes = $config.searchBar.searchTypes;
  const searchTypesLength = searchTypes.length;
  if (import.meta.env.VITE_DEBUG) console.log('searchTypes:', searchTypes, 'searchTypes.length:', searchTypes.length);
  let value = 'Search by '
  for (let i=0; i<searchTypes.length; i++) {
    if (import.meta.env.VITE_DEBUG) console.log('i:', i, 'searchTypes[i]:', searchTypes[i]);
    value += searchTypes[i];
    if (searchTypes.length > 2 && i == searchTypesLength - 2) {
      value += ', or ';
    } else if (i == searchTypesLength - 1) {
      break
    } else if (searchTypes.length > 2) {
      value += ', ';
    } else {
      value += ' or ';
    }
  }
  return value;
});

const isMobile = computed(() => {
  return MainStore.windowDimensions.width < 768;
});

const holderWidth = computed(() => {
  if (isMobile.value) {
    return '100%';
  } else {
    return '70%';
  }
});

const yPosition = computed(() => {
  return '10px';
});

const refineList = computed(() => {
  return MainStore.refineList;
});

const checkboxText = computed(() => {
  let text = {};
  let refList = refineList.value;
  if (Array.isArray(refList)) {
    for (let ref of refList) text[ref.textLabel] = ref.textLabel;
  } else {
    for (let key of Object.keys(refList)) {
      for (let key2 of Object.keys(refList[key])) {
        if (key2 === 'radio' || key2 === 'checkbox') {
          for (let key3 of Object.keys(refList[key][key2])) {
            text[t(key+'.'+key3).toLowerCase()] = refList[key][key2][key3].unique_key;
          }
        }
      }
    }
  }
  return text;
});

const handleSubmit = (val) => {
  if (import.meta.env.VITE_DEBUG) console.log('handleSubmit is running, val:', val);
  hideSuggestions();
  val = val.trim();
  if (!val) return;
  let query;
  let searchType;
  let valAsFloat = parseFloat(val.substring(0));
  let valToString = valAsFloat.toString();
  let checkVals = val === valToString;
  if (import.meta.env.VITE_DEBUG) console.log('handleSubmit 1, val.substring(0):', val.substring(0), 'valAsFloat:', valAsFloat, 'checkVals:', checkVals, '$config.searchBar.searchTypes:', $config.searchBar.searchTypes);

  let startQuery = { ...route.query };

  if (isNaN(valAsFloat)) {
    if (!$config.searchBar.searchTypes.includes('keyword')) {
      if (import.meta.env.VITE_DEBUG) console.log('cannot search keywords');
      bulmaToast.toast({
        message: 'Please search an address',
        type: 'is-warning',
        duration: 4000,
        closeOnClick: true,
      });
      return;
    } else {
      if (import.meta.env.VITE_DEBUG) console.log('in handleSubmit, checking checkboxText');
      // let match = checkboxText.value.filter((value) => value.toLowerCase() === val.toLowerCase());
      for (let key of Object.keys(checkboxText.value)) {
        // if (import.meta.env.VITE_DEBUG) console.log('key:', key);
        if (key.toLowerCase() == val.toLowerCase()) {
          if (import.meta.env.VITE_DEBUG) console.log('in handleSubmit, checking checkboxText - its there');
          // alert('There is already a checkbox or radio button for that search term');
          MainStore.selectedServices.push(checkboxText.value[key]);
          if (MainStore.shouldShowGreeting && !isMobile.value) {
            MainStore.refineOpen = true;
          }
          return;
        }
      }
      val.split(/\b/).filter(Boolean).forEach((keyword) => {
        MainStore.selectedKeywords.add(keyword.trim());
      })
      query = { ...startQuery, ...{ 'keyword': [...MainStore.selectedKeywords].toString() }};
      searchType = 'keyword';
    }
  } else if (checkVals) {
    if (import.meta.env.VITE_DEBUG) console.log('its a zipcode');
    if ($config.allowZipcodeSearch) {
      query = { 'zipcode': val };
      searchType = 'zipcode';
    }
  } else {
    if (import.meta.env.VITE_DEBUG) console.log('its an address');
    query = { 'address': val };
    searchType = 'address';
  }
  if (import.meta.env.VITE_DEBUG) console.log('handleSubmit is running, valAsFloat:', valAsFloat, 'startQuery:', startQuery, 'route.query:', route.query, 'query:', query, 'val:', val, 'val.substring(0, 1):', val.substring(0, 1));
  router.push({ query: { ...startQuery, ...query }});
  if (searchType) {
    // search_term is always sent, because Tag Manager otherwise keeps the previous search's term
    // only keyword searches record what was typed; addresses and zipcodes are never sent
    trackEvent('search', {
      search_type: searchType,
      search_term: searchType === 'keyword' ? val : undefined,
    });
  }
};

const pickSuggestion = (address) => {
  dismissSuggestions();
  MainStore.searchValue = address;
  handleSubmit(address);
};

const onKeydown = (event) => {
  const lastIndex = suggestions.value.length - 1;
  if (event.key === 'ArrowDown' && lastIndex >= 0) {
    event.preventDefault();
    activeIndex.value = Math.min(activeIndex.value + 1, lastIndex);
  } else if (event.key === 'ArrowUp' && lastIndex >= 0) {
    event.preventDefault();
    activeIndex.value = Math.max(activeIndex.value - 1, -1);
  } else if (event.key === 'Enter') {
    if (activeIndex.value >= 0) {
      pickSuggestion(suggestions.value[activeIndex.value]);
    } else {
      handleSubmit(MainStore.searchValue);
    }
  } else if (event.key === 'Escape') {
    hideSuggestions();
  }
};

// closes the list when focus moves outside the search bar
const onFocusout = (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    hideSuggestions();
  }
};

const holder = computed(() => {
  let value = '';
  if (isMobile.value) {
    value = 'address-search-holder';
  } else {
    value = 'holder holder-map';
  }
  return value;
});

</script>

<template>
  <div
    id="address-search-holder"
    :class="holder"
    :style="{ top: yPosition, width: holderWidth }"
    @focusout="onFocusout"
  >
    <div
      class="field has-addons"
      :style="{ width: '100%' }"
    >
      <div
        class="control has-icons-right"
        :style="{ width: '100%' }"
      >
        <label
          :id="inputId + '-label'"
          :for="inputId"
          class="search-label"
        >{{ $t(searchPlaceholder) }}</label>
        <!-- :value and @input instead of v-model, so suggestions follow each keystroke on Android keyboards -->
        <input
          :id="inputId"
          :value="MainStore.searchValue"
          class="input address-input"
          type="text"
          :placeholder="t(searchPlaceholder)"
          :autocomplete="suggestionsOn ? 'off' : 'on'"
          :role="suggestionsOn ? 'combobox' : undefined"
          :aria-autocomplete="suggestionsOn ? 'list' : undefined"
          :aria-expanded="suggestionsOn ? suggestions.length > 0 : undefined"
          :aria-controls="suggestionsOn ? suggestionsId : undefined"
          :aria-activedescendant="activeIndex >= 0 ? suggestionId(activeIndex) : undefined"
          @input="MainStore.searchValue = $event.target.value"
          @keydown="onKeydown"
        >
        <ul
          v-if="suggestions.length"
          :id="suggestionsId"
          class="address-suggestions"
          role="listbox"
          :aria-labelledby="inputId + '-label'"
        >
          <li
            v-for="(address, index) in suggestions"
            :id="suggestionId(index)"
            :key="address"
            role="option"
            class="address-suggestion"
            :class="{ 'is-active': index === activeIndex }"
            :aria-selected="index === activeIndex"
            @mousedown.prevent
            @click="pickSuggestion(address)"
          >
            {{ address }}
          </li>
        </ul>
      </div>
      <div class="control">
        <button
          v-if="MainStore.searchValue != ''"
          class="button is-info address-clear-button"
          title="Clear Address Button"
          @click="clearSearch"
        >
          <font-awesome-icon
            :icon="['fas', 'times']"
            size="xl"
          />
        </button>
      </div>
      <div class="control">
        <button
          class="button is-info address-search-button"
          type="submit"
          title="Address Search Button"
          @click="handleSubmit(MainStore.searchValue)"
        >
          <font-awesome-icon
            :icon="['fas', 'search']"
            size="xl"
          />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>

.search-label {
  /* display: none !important */
  position: absolute;
  top: -9999px;
  left: -9999px;
}

.holder {
  position: absolute;
  display: flex;
  flex-direction: row;
}

.holder-map {
  left: 10px;
}

.holder-topics {
  right: 10px;
}

.address-input {
  border-radius: 0px !important;
  border-style: solid;
  border-width: 2px;
  border-color: #0f4d90;
  background-color: white;
  border-radius: 3px;
  z-index: 2;
}

.address-input:hover {
  border-color: #2176d2;
}

.address-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 15rem;
  overflow-y: auto;
  background-color: white;
  border: 1px solid #ccc;
  border-top: none;
  border-radius: 0 0 4px 4px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  z-index: 3;
}

.address-suggestion {
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
  color: #000;
  cursor: pointer;
}

.address-suggestion:hover,
.address-suggestion.is-active {
  background-color: #f5f5f5;
}

.address-clear-button {
  background-color: #0f4d90 !important;
  height: 2.5em !important;
  z-index: 2;
  border-right: solid 3px white !important;
}

.address-clear-button:hover {
  background-color: #2176d2 !important;
}

.address-search-button {
  background-color: #0f4d90 !important;
  height: 2.5em !important;
  padding-left: 10px !important;
  padding-right: 10px !important;
  border-top-right-radius: 0px !important;
  border-bottom-right-radius: 0px !important;
  z-index: 2;
}

.address-search-button:hover {
  background-color: #2176d2 !important;
}

</style>
