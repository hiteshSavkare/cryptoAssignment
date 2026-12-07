/**
 * Static CoinGecko payloads used when COINGECKO_CONFIG.isMock is true.
 * Shapes match the raw JSON each endpoint returns (global is still wrapped in `data`).
 */
import { ApiError } from '../types/coingecko';
import type {
  CoinDetail,
  CoinMarket,
  CoinSearchResult,
  GlobalMarketData,
  MarketChart,
  MarketChartPoint,
} from '../types/coingecko';

type Query = Record<string, string | number | boolean> | undefined;

const icon = (path: string) =>
  `https://coin-images.coingecko.com/coins/images/${path}`;

/** Relative price path. Scaled by each coin's price so every chart sits near that coin. */
export const mockChartFactors = [
  0.92, 0.94, 0.91, 0.96, 0.98, 0.95, 0.99, 1.01, 1.04, 1.02, 0.97, 1, 1.03,
  1.06, 1.05, 1.08,
];

const CHART_END_MS = Date.UTC(2026, 11, 2);

type Seed = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  price: number;
  marketCap: number;
  change: number;
  volume: number;
  maxSupply?: number;
};

const SEEDS: Seed[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: icon('1/small/bitcoin.png'),
    price: 60000,
    marketCap: 1_200_000_000_000,
    change: -1.4,
    volume: 30_000_000_000,
    maxSupply: 21_000_000,
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: icon('279/small/ethereum.png'),
    price: 3000,
    marketCap: 360_000_000_000,
    change: 2.4,
    volume: 15_000_000_000,
  },
  {
    id: 'tether',
    symbol: 'usdt',
    name: 'Tether',
    image: icon('325/small/Tether.png'),
    price: 1,
    marketCap: 140_000_000_000,
    change: 0.01,
    volume: 50_000_000_000,
  },
  {
    id: 'binancecoin',
    symbol: 'bnb',
    name: 'BNB',
    image: icon('825/small/bnb-icon2_2x.png'),
    price: 600,
    marketCap: 90_000_000_000,
    change: 1.1,
    volume: 2_000_000_000,
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: icon('4128/small/solana.png'),
    price: 140,
    marketCap: 70_000_000_000,
    change: -4.8,
    volume: 3_000_000_000,
  },
  {
    id: 'ripple',
    symbol: 'xrp',
    name: 'XRP',
    image: icon('44/small/xrp-symbol-white-128.png'),
    price: 0.55,
    marketCap: 50_000_000_000,
    change: -2.2,
    volume: 2_500_000_000,
  },
  {
    id: 'usd-coin',
    symbol: 'usdc',
    name: 'USDC',
    image: icon('6319/small/usdc.png'),
    price: 1,
    marketCap: 40_000_000_000,
    change: -0.02,
    volume: 8_000_000_000,
  },
  {
    id: 'cardano',
    symbol: 'ada',
    name: 'Cardano',
    image: icon('975/small/cardano.png'),
    price: 0.45,
    marketCap: 16_000_000_000,
    change: 6.1,
    volume: 400_000_000,
  },
  {
    id: 'dogecoin',
    symbol: 'doge',
    name: 'Dogecoin',
    image: icon('5/small/dogecoin.png'),
    price: 0.15,
    marketCap: 14_000_000_000,
    change: -6.5,
    volume: 800_000_000,
  },
  {
    id: 'tron',
    symbol: 'trx',
    name: 'TRON',
    image: icon('1094/small/tron-logo.png'),
    price: 0.16,
    marketCap: 13_000_000_000,
    change: 0.8,
    volume: 500_000_000,
  },
  {
    id: 'avalanche-2',
    symbol: 'avax',
    name: 'Avalanche',
    image: icon('12559/small/Avalanche_Circle_RedWhite_Trans.png'),
    price: 25,
    marketCap: 10_000_000_000,
    change: -8.2,
    volume: 350_000_000,
  },
  {
    id: 'chainlink',
    symbol: 'link',
    name: 'Chainlink',
    image: icon('877/small/chainlink-new-logo.png'),
    price: 15,
    marketCap: 9_000_000_000,
    change: 12.4,
    volume: 600_000_000,
  },
  {
    id: 'polkadot',
    symbol: 'dot',
    name: 'Polkadot',
    image: icon('12171/small/polkadot.png'),
    price: 4.2,
    marketCap: 6_000_000_000,
    change: -11.6,
    volume: 200_000_000,
  },
  {
    id: 'litecoin',
    symbol: 'ltc',
    name: 'Litecoin',
    image: icon('2/small/litecoin.png'),
    price: 80,
    marketCap: 5_000_000_000,
    change: -3.1,
    volume: 300_000_000,
  },
  {
    id: 'uniswap',
    symbol: 'uni',
    name: 'Uniswap',
    image: icon('12504/small/uniswap-logo.png'),
    price: 7.5,
    marketCap: 4_500_000_000,
    change: -9.1,
    volume: 150_000_000,
  },
];

export const mockGlobalResponse: { data: GlobalMarketData } = {
  data: {
    total_market_cap: { usd: 2_100_000_000_000 },
    total_volume: { usd: 65_000_000_000 },
    market_cap_percentage: { btc: 57.7 },
    market_cap_change_percentage_24h_usd: -2.06,
    updated_at: 1_796_169_600,
  },
};

export const mockMarketsResponse: CoinMarket[] = SEEDS.map((coin, index) => ({
  id: coin.id,
  symbol: coin.symbol,
  name: coin.name,
  image: coin.image,
  current_price: coin.price,
  market_cap: coin.marketCap,
  market_cap_rank: index + 1,
  price_change_percentage_24h: coin.change,
  total_volume: coin.volume,
}));

const maxSupplyById = new Map(
  SEEDS.filter(coin => coin.maxSupply != null).map(coin => [
    coin.id,
    coin.maxSupply as number,
  ]),
);

function positiveNumber(
  value: string | number | boolean | undefined,
  fallback: number,
): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function sortMarkets(coins: CoinMarket[], order: string): CoinMarket[] {
  const rows = coins.map(coin => ({ ...coin }));
  if (order === 'price_desc') {
    rows.sort(
      (left, right) => (right.current_price ?? 0) - (left.current_price ?? 0),
    );
  } else if (order === 'price_change_percentage_24h_desc') {
    rows.sort(
      (left, right) =>
        (right.price_change_percentage_24h ?? 0) -
        (left.price_change_percentage_24h ?? 0),
    );
  } else {
    rows.sort(
      (left, right) =>
        (left.market_cap_rank ?? 0) - (right.market_cap_rank ?? 0),
    );
  }
  return rows;
}

function marketsResponse(query: Query): CoinMarket[] {
  let rows = mockMarketsResponse;
  const ids = query?.ids;
  if (typeof ids === 'string' && ids.length > 0) {
    const wanted = new Set(ids.split(',').filter(Boolean));
    rows = rows.filter(coin => wanted.has(coin.id));
  }
  const ordered = sortMarkets(rows, String(query?.order ?? 'market_cap_desc'));
  const perPage = positiveNumber(query?.per_page, ordered.length);
  const page = positiveNumber(query?.page, 1);
  const start = (page - 1) * perPage;
  return ordered.slice(start, start + perPage);
}

function searchResponse(query: Query): { coins: CoinSearchResult[] } {
  const searchText = String(query?.query ?? '')
    .trim()
    .toLowerCase();
  if (!searchText) {
    return { coins: [] };
  }
  const coins = mockMarketsResponse
    .filter(
      coin =>
        coin.id.includes(searchText) ||
        coin.name.toLowerCase().includes(searchText) ||
        coin.symbol.toLowerCase().includes(searchText),
    )
    .map(coin => ({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      market_cap_rank: coin.market_cap_rank,
      thumb: coin.image,
    }));
  return { coins };
}

function detailResponse(coinId: string): CoinDetail {
  const coin = mockMarketsResponse.find(row => row.id === coinId);
  if (!coin || coin.current_price == null) {
    throw new ApiError(
      'Something went wrong while loading market data.',
      'unknown',
      404,
    );
  }
  const price = coin.current_price;
  return {
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    market_cap_rank: coin.market_cap_rank,
    image: { large: coin.image, small: coin.image },
    market_data: {
      current_price: { usd: price },
      market_cap: { usd: coin.market_cap ?? 0 },
      total_volume: { usd: coin.total_volume ?? 0 },
      price_change_percentage_24h: coin.price_change_percentage_24h ?? 0,
      circulating_supply: price > 0 ? (coin.market_cap ?? 0) / price : 0,
      max_supply: maxSupplyById.get(coin.id) ?? null,
      high_24h: { usd: price * 1.03 },
      low_24h: { usd: price * 0.97 },
    },
  };
}

function chartResponse(coinId: string, query: Query): MarketChart {
  const coin = mockMarketsResponse.find(row => row.id === coinId);
  if (!coin) {
    throw new ApiError(
      'Something went wrong while loading market data.',
      'unknown',
      404,
    );
  }
  const base = coin.current_price ?? 0;
  const days = positiveNumber(query?.days, 7);
  const span = days * 24 * 60 * 60 * 1000;
  const last = mockChartFactors.length - 1;
  const prices: MarketChartPoint[] = mockChartFactors.map((factor, index) => {
    const timestamp = CHART_END_MS - span + (span * index) / last;
    return [Math.round(timestamp), base * factor];
  });
  return { prices };
}

/** Picks the mock payload for a CoinGecko path. Throws ApiError for unknown coins or paths. */
export function resolveMockResponse(path: string, query?: Query): unknown {
  if (path === '/global') {
    return mockGlobalResponse;
  }
  if (path === '/coins/markets') {
    return marketsResponse(query);
  }
  if (path === '/search') {
    return searchResponse(query);
  }

  const chart = path.match(/^\/coins\/([^/]+)\/market_chart$/);
  if (chart) {
    return chartResponse(decodeURIComponent(chart[1]), query);
  }

  const detail = path.match(/^\/coins\/([^/]+)$/);
  if (detail) {
    return detailResponse(decodeURIComponent(detail[1]));
  }

  throw new ApiError(
    'Something went wrong while loading market data.',
    'unknown',
    404,
  );
}
