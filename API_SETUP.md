# CoinGecko Demo API setup

1. Create a free Demo key at [CoinGecko API](https://www.coingecko.com/en/api).
2. Open `src/config/coingecko.ts` and set `apiKey` to your Demo API key.

```ts
export const COINGECKO_CONFIG = {
  baseUrl: 'https://api.coingecko.com/api/v3',
  apiKey: 'YOUR_DEMO_API_KEY_HERE',
  defaultVsCurrency: 'usd',
};
```

The app sends the key as `x-cg-demo-api-key` (header + query). Without a key you may hit strict public rate limits during testing.

CoinGecko requires attribution for the Demo plan — the Home screen includes “Market data by CoinGecko”.