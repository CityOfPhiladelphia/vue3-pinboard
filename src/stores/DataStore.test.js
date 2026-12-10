import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import axios from 'axios';
import { useDataStore } from './DataStore.js';
import { useConfigStore } from './ConfigStore.js';

vi.mock('axios');

const zipcodes = {
  type: 'FeatureCollection',
  features: [{ type: 'Feature', properties: { code: '19107' }, geometry: null }],
};

describe('fillZipcodes', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(axios.get).mockReset();
  });

  it('loads zip codes from the gateway with the app client id', async () => {
    useConfigStore().setConfig({ gatewayClientId: 'abc' });
    vi.mocked(axios.get).mockResolvedValue({ status: 200, data: { data: zipcodes } });

    await useDataStore().fillZipcodes();

    expect(axios.get).toHaveBeenCalledWith(
      'https://api-prod.phila.gov/databridge-api/v1/get',
      { params: { table: 'zipcodes_poly', client_id: 'abc' } },
    );
    expect(useDataStore().zipcodes).toEqual(zipcodes);
  });

  it('omits client_id when the app has none', async () => {
    useConfigStore().setConfig({});
    vi.mocked(axios.get).mockResolvedValue({ status: 200, data: { data: zipcodes } });

    await useDataStore().fillZipcodes();

    expect(axios.get.mock.calls[0][1].params).toEqual({ table: 'zipcodes_poly' });
  });
});
