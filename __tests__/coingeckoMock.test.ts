import NetInfo from '@react-native-community/netinfo';
import {
  fetchCoinDetail,
  fetchCoinMarketChart,
  fetchCoinMarkets,
  fetchCoinsByIds,
  fetchGlobalMarket,
  searchCoins,
} from '../src/api/coingecko';
import { coingeckoGet } from '../src/api/coingeckoClient';
import {
  mockChartFactors,
  mockGlobalResponse,
  mockMarketsResponse,
} from '../src/api/mockResponses';
import { COINGECKO_CONFIG } from '../src/config/coingecko';
import { ApiError } from '../src/types/coingecko';

jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(async () => ({
    isConnected: true,
    isInternetReachable: true,
  })),
}));

const runtime = globalThis as unknown as { fetch: jest.Mock };

describe('isMock', () => {
  const original = COINGECKO_CONFIG.isMock;

  beforeEach(() => {
    COINGECKO_CONFIG.isMock = true;
    runtime.fetch = jest.fn();
  });

  afterEach(() => {
    COINGECKO_CONFIG.isMock = original;
  });

  test('serves mock payloads and does not touch the network', async () => {
    const globalMarket = await fetchGlobalMarket();
    expect(globalMarket).toEqual(mockGlobalResponse.data);

    const markets = await fetchCoinMarkets(1, 50, 'market_cap');
    expect(markets.map(coin => coin.id)).toEqual(
      mockMarketsResponse.map(coin => coin.id),
    );

    const byPrice = await fetchCoinMarkets(1, 5, 'price');
    expect(byPrice[0].id).toBe('bitcoin');

    const byChange = await fetchCoinMarkets(1, 5, 'change_24h');
    expect(byChange[0].id).toBe('chainlink');
    expect(byChange[0].price_change_percentage_24h).toBe(12.4);

    const page = await fetchCoinMarkets(2, 10, 'market_cap');
    expect(page.map(coin => coin.id)).toEqual(
      mockMarketsResponse.slice(10).map(coin => coin.id),
    );

    const saved = await fetchCoinsByIds(['solana', 'bitcoin']);
    expect(saved.map(coin => coin.id)).toEqual(['bitcoin', 'solana']);

    const found = await searchCoins('sol');
    expect(found.map(coin => coin.id)).toEqual(['solana']);

    const detail = await fetchCoinDetail('bitcoin');
    expect(detail.market_data.current_price.usd).toBe(60000);
    expect(detail.market_data.high_24h.usd).toBe(60000 * 1.03);
    expect(detail.market_data.max_supply).toBe(21_000_000);

    const chart = await fetchCoinMarketChart('ethereum', 7);
    expect(chart.prices).toHaveLength(mockChartFactors.length);
    expect(chart.prices[chart.prices.length - 1][1]).toBe(3000 * 1.08);

    expect(runtime.fetch).not.toHaveBeenCalled();
    expect(NetInfo.fetch).not.toHaveBeenCalled();
  });

  test('unknown mock coin rejects', async () => {
    await expect(fetchCoinDetail('not-a-coin')).rejects.toBeInstanceOf(ApiError);
  });

  test('isMock false calls the API', async () => {
    COINGECKO_CONFIG.isMock = false;
    runtime.fetch.mockResolvedValue({
      ok: true,
      json: async () => mockGlobalResponse,
    });

    const data = await coingeckoGet<{ data: typeof mockGlobalResponse.data }>(
      '/global',
    );

    expect(data).toEqual(mockGlobalResponse);
    expect(NetInfo.fetch).toHaveBeenCalled();
    expect(runtime.fetch).toHaveBeenCalledTimes(1);
    expect(String(runtime.fetch.mock.calls[0][0])).toContain('/global');
  });
});
