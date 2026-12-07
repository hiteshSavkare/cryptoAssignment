/**
 * Low-level HTTP client for CoinGecko v3.
 * Checks connectivity before requests and maps HTTP status codes to user-facing ApiError kinds.
 */
import NetInfo from '@react-native-community/netinfo';
import { COINGECKO_CONFIG } from '../config/coingecko';
import { ApiError } from '../types/coingecko';
import { resolveMockResponse } from './mockResponses';

/** Builds a full URL; Demo API keys are sent as a query param (CoinGecko also accepts them via header). */
function buildUrl(path: string, query?: Record<string, string | number | boolean>): string {
  const url = new URL(`${COINGECKO_CONFIG.baseUrl}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
  }
  if (COINGECKO_CONFIG.apiKey) {
    url.searchParams.set('x_cg_demo_api_key', COINGECKO_CONFIG.apiKey);
  }
  return url.toString();
}

/** NetInfo can report `isInternetReachable` as null on some platforms; only block when explicitly false. */
async function ensureOnline(): Promise<void> {
  const state = await NetInfo.fetch();
  if (state.isConnected === false || state.isInternetReachable === false) {
    throw new ApiError(
      'No internet connection. Check your network and try again.',
      'offline',
    );
  }
}

function classifyHttpError(status: number): ApiError {
  if (status === 429) {
    return new ApiError(
      'Rate limit reached. Please wait a moment and try again.',
      'rate_limit',
      status,
    );
  }
  if (status >= 500) {
    return new ApiError(
      'CoinGecko is temporarily unavailable. Try again later.',
      'server',
      status,
    );
  }
  return new ApiError(
    'Something went wrong while loading market data.',
    'unknown',
    status,
  );
}

/** GET JSON from CoinGecko; throws ApiError when offline or on non-2xx responses. */
export async function coingeckoGet<T>(
  path: string,
  query?: Record<string, string | number | boolean>,
): Promise<T> {
  if (COINGECKO_CONFIG.isMock) {
    return resolveMockResponse(path, query) as T;
  }

  await ensureOnline();

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (COINGECKO_CONFIG.apiKey) {
    headers['x-cg-demo-api-key'] = COINGECKO_CONFIG.apiKey;
  }

  const response = await fetch(buildUrl(path, query), { headers });

  if (!response.ok) {
    throw classifyHttpError(response.status);
  }

  return response.json() as Promise<T>;
}