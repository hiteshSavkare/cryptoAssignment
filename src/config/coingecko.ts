/**
 * CoinGecko Demo API configuration.
 * Add your Demo API key from https://www.coingecko.com/en/api
 */
export const COINGECKO_CONFIG = {
  baseUrl: 'https://api.coingecko.com/api/v3',
  /** Paste your CoinGecko Demo API key here (or wire env later). */
  apiKey: '',
  defaultVsCurrency: 'usd',
  /**
   * When true, every CoinGecko call returns src/api/mockResponses.ts
   * and the network is not used. Flip this to exercise the UI offline.
   */
  isMock: true,
};