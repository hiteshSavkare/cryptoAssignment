/**
 * CoinGecko API surface used by the app: markets, search, detail, charts, and small market helpers.
 */
import { coingeckoGet } from './coingeckoClient';
import { COINGECKO_CONFIG } from '../config/coingecko';
import type {
  CoinDetail,
  CoinMarket,
  CoinSearchResult,
  ExploreSortKey,
  GlobalMarketData,
  MarketChart,
} from '../types/coingecko';

const vs = COINGECKO_CONFIG.defaultVsCurrency;

export async function fetchGlobalMarket(): Promise<GlobalMarketData> {
  const json = await coingeckoGet<{ data: GlobalMarketData }>('/global');
  return json.data;
}

/** Maps in-app sort keys to CoinGecko `order` query values (all descending). */
const MARKET_ORDER: Record<ExploreSortKey, string> = {
  market_cap: 'market_cap_desc',
  price: 'price_desc',
  change_24h: 'price_change_percentage_24h_desc',
};

export async function fetchCoinMarkets(
  page = 1,
  perPage = 50,
  order: ExploreSortKey = 'market_cap',
): Promise<CoinMarket[]> {
  return coingeckoGet<CoinMarket[]>('/coins/markets', {
    vs_currency: vs,
    order: MARKET_ORDER[order],
    per_page: perPage,
    page,
    sparkline: false,
    price_change_percentage: '24h',
  });
}

/** Rehydrates saved watchlist/portfolio ids with live prices via the markets endpoint. */
export async function fetchCoinsByIds(ids: string[]): Promise<CoinMarket[]> {
  if (ids.length === 0) {
    return [];
  }
  return coingeckoGet<CoinMarket[]>('/coins/markets', {
    vs_currency: vs,
    ids: ids.join(','),
    order: 'market_cap_desc',
    per_page: Math.min(ids.length, 250),
    page: 1,
    sparkline: false,
    price_change_percentage: '24h',
  });
}

export async function searchCoins(query: string): Promise<CoinSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }
  const json = await coingeckoGet<{ coins: CoinSearchResult[] }>('/search', {
    query: trimmed,
  });
  return json.coins;
}

/** Detail request omits tickers/community/dev data to keep payload small. */
export async function fetchCoinDetail(coinId: string): Promise<CoinDetail> {
  return coingeckoGet<CoinDetail>(`/coins/${coinId}`, {
    localization: false,
    tickers: false,
    market_data: true,
    community_data: false,
    developer_data: false,
    sparkline: false,
  });
}

export async function fetchCoinMarketChart(
  coinId: string,
  days: number,
): Promise<MarketChart> {
  return coingeckoGet<MarketChart>(`/coins/${coinId}/market_chart`, {
    vs_currency: vs,
    days,
  });
}

/**
 * Picks top gainers and losers by 24h % from a market list.
 * Losers are the worst performers at the bottom of the sorted list, shown highest loss first.
 */
export function splitGainersLosers(coins: CoinMarket[], count = 5) {
  const withChange = coins.filter(
    coin =>
      coin.price_change_percentage_24h != null && coin.current_price != null,
  );
  const sorted = [...withChange].sort(
    (left, right) =>
      (right.price_change_percentage_24h ?? 0) -
      (left.price_change_percentage_24h ?? 0),
  );
  return {
    gainers: sorted.slice(0, count),
    losers: sorted.slice(-count).reverse(),
  };
}

/** CoinGecko `days` parameter for market_chart (see their docs for granularity rules). */
export function chartDaysForRange(range: '1W' | '1M' | '3M' | '1Y'): number {
  switch (range) {
    case '1W':
      return 7;
    case '1M':
      return 30;
    case '3M':
      return 90;
    case '1Y':
      return 365;
    default:
      return 7;
  }
}

export function highLowFromChart(prices: [number, number][]): {
  high: number;
  low: number;
} {
  if (prices.length === 0) {
    return { high: 0, low: 0 };
  }
  const values = prices.map(([, price]) => price);
  return { high: Math.max(...values), low: Math.min(...values) };
}
