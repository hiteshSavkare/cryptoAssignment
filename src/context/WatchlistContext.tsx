/**
 * Saved coins for quick tracking. Metadata is stored locally; prices are refreshed on the Saved tab.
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
import { STORAGE_KEYS } from '../utils/storageKeys';
import type { WatchlistCoin } from '../types/coingecko';

type WatchlistContextValue = {
  watchlist: WatchlistCoin[];
  loaded: boolean;
  isInWatchlist: (coinId: string) => boolean;
  addToWatchlist: (coin: WatchlistCoin) => Promise<void>;
  removeFromWatchlist: (coinId: string) => Promise<void>;
  toggleWatchlist: (coin: WatchlistCoin) => Promise<void>;
};

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<WatchlistCoin[]>([]);
  /** See PortfolioContext — gates UI until hydration from AsyncStorage completes. */
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEYS.watchlist);
        if (raw) {
          setWatchlist(JSON.parse(raw) as WatchlistCoin[]);
        }
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback(async (next: WatchlistCoin[]) => {
    setWatchlist(next);
    await AsyncStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(next));
  }, []);

  const isInWatchlist = useCallback(
    (coinId: string) => watchlist.some(savedCoin => savedCoin.id === coinId),
    [watchlist],
  );

  const addToWatchlist = useCallback(
    async (coin: WatchlistCoin) => {
      if (watchlist.some(savedCoin => savedCoin.id === coin.id)) {
        return;
      }
      await persist([...watchlist, coin]);
    },
    [persist, watchlist],
  );

  const removeFromWatchlist = useCallback(
    async (coinId: string) => {
      await persist(watchlist.filter(savedCoin => savedCoin.id !== coinId));
    },
    [persist, watchlist],
  );

  const toggleWatchlist = useCallback(
    async (coin: WatchlistCoin) => {
      if (isInWatchlist(coin.id)) {
        await removeFromWatchlist(coin.id);
      } else {
        await addToWatchlist(coin);
      }
    },
    [addToWatchlist, isInWatchlist, removeFromWatchlist],
  );

  const value = useMemo(
    () => ({
      watchlist,
      loaded,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
    }),
    [
      watchlist,
      loaded,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
    ],
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within WatchlistProvider');
  }
  return ctx;
}
