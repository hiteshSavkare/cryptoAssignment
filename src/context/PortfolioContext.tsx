/**
 * Local portfolio holdings (coin id + quantity). Persisted to AsyncStorage after each change.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { PortfolioHolding } from '../types/coingecko';
import { STORAGE_KEYS } from '../utils/storageKeys';

type PortfolioContextValue = {
  holdings: PortfolioHolding[];
  loaded: boolean;
  upsertHolding: (holding: PortfolioHolding) => Promise<void>;
  removeHolding: (coinId: string) => Promise<void>;
  getQuantity: (coinId: string) => number;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  /** False until AsyncStorage read finishes (avoids flashing empty state on cold start). */
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEYS.portfolio);
        if (raw) {
          setHoldings(JSON.parse(raw) as PortfolioHolding[]);
        }
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback(async (next: PortfolioHolding[]) => {
    setHoldings(next);
    await AsyncStorage.setItem(STORAGE_KEYS.portfolio, JSON.stringify(next));
  }, []);

  const upsertHolding = useCallback(
    async (holding: PortfolioHolding) => {
      const matchedIndex = holdings.findIndex(
        existing => existing.id === holding.id,
      );
      const next =
        matchedIndex >= 0
          ? holdings.map(existing =>
              existing.id === holding.id ? holding : existing,
            )
          : [...holdings, holding];
      await persist(next);
    },
    [holdings, persist],
  );

  const removeHolding = useCallback(
    async (coinId: string) => {
      await persist(holdings.filter(existing => existing.id !== coinId));
    },
    [holdings, persist],
  );

  const getQuantity = useCallback(
    (coinId: string) =>
      holdings.find(existing => existing.id === coinId)?.quantity ?? 0,
    [holdings],
  );

  const value = useMemo(
    () => ({
      holdings,
      loaded,
      upsertHolding,
      removeHolding,
      getQuantity,
    }),
    [holdings, loaded, upsertHolding, removeHolding, getQuantity],
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
