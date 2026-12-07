/** TypeScript shapes for CoinGecko responses and app-local models. */

export type CoinMarket = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number | null;
  market_cap: number | null;
  market_cap_rank: number | null;
  price_change_percentage_24h: number | null;
  total_volume: number | null;
  sparkline_in_7d?: { price: number[] };
};

export type GlobalMarketData = {
  total_market_cap: Record<string, number>;
  total_volume: Record<string, number>;
  market_cap_percentage: Record<string, number>;
  market_cap_change_percentage_24h_usd: number;
  updated_at: number;
};

export type CoinSearchResult = {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank: number | null;
  thumb: string;
};

export type CoinDetail = {
  id: string;
  symbol: string;
  name: string;
  market_cap_rank?: number | null;
  image: { large: string; small: string };
  market_data: {
    current_price: Record<string, number>;
    market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    price_change_percentage_24h: number;
    price_change_percentage_7d_in_currency?: Record<string, number>;
    circulating_supply: number;
    max_supply: number | null;
    high_24h: Record<string, number>;
    low_24h: Record<string, number>;
  };
};

export type MarketChartPoint = [number, number];

export type MarketChart = {
  prices: MarketChartPoint[];
};

export type ExploreSortKey = 'market_cap' | 'price' | 'change_24h';

export type WatchlistCoin = {
  id: string;
  name: string;
  symbol: string;
  image: string;
};

export type PortfolioHolding = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  quantity: number;
};

export type ApiErrorKind = 'offline' | 'rate_limit' | 'server' | 'unknown';

/** Typed fetch failure so screens can show offline vs rate-limit messaging. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly kind: ApiErrorKind,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}