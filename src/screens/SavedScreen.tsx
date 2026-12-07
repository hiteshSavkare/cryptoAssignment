/**
 * Watchlist and portfolio tabs. Portfolio totals assume USD prices from CoinGecko;
 * "today" P/L is estimated from each coin's 24h % change.
 */
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchCoinsByIds } from '../api/coingecko';
import { AllocationChart } from '../components/AllocationChart';
import { CoinListItem } from '../components/CoinListItem';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { ThemeFallback, ThemeToggle } from '../components/ThemeToggle';
import { SegmentTabs } from '../components/SegmentTabs';
import { usePortfolio } from '../context/PortfolioContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useAsyncResource } from '../hooks/useAsyncResource';
import type { RootStackParamList } from '../navigation/types';
import { getTheme } from '../theme/colors';
import type { CoinMarket } from '../types/coingecko';
import { formatPercent, formatUsd } from '../utils/format';

type SavedTab = 'watchlist' | 'portfolio';

export function SavedScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { watchlist } = useWatchlist();
  const { holdings } = usePortfolio();
  const [tab, setTab] = useState<SavedTab>('watchlist');

  // Only the active tab's coins are priced. Switching tabs swaps this id list.
  const ids = useMemo(() => {
    if (tab === 'watchlist') {
      return watchlist.map(watchlistCoin => watchlistCoin.id);
    }
    return holdings.map(holding => holding.id);
  }, [tab, watchlist, holdings]);

  // An empty tab stays local: no CoinGecko call, and the empty state can render.
  const loader = useCallback(async () => {
    if (ids.length === 0) {
      return [] as CoinMarket[];
    }
    return fetchCoinsByIds(ids);
  }, [ids]);

  // Join the ids so a new array with the same coins does not refetch.
  // Tab is included because watchlist and portfolio can share an id set.
  const {
    data: markets,
    loading,
    error,
    errorKind,
    reload,
  } = useAsyncResource(loader, [ids.join(','), tab]);

  // id -> live market row. Holdings and the watchlist look up price in O(1).
  const marketMap = useMemo(
    () => new Map((markets ?? []).map(market => [market.id, market])),
    [markets],
  );

  // Total is quantity × USD price. Yesterday's price is backed out of the 24h %:
  // current = prev × (1 + pct/100), so prev = current / (1 + pct/100).
  const portfolioSummary = useMemo(() => {
    if (!markets || markets.length === 0) {
      return { total: 0, todayChangeUsd: 0, todayChangePct: 0 };
    }
    let total = 0;
    let yesterdayTotal = 0;
    holdings.forEach(holding => {
      const market = marketMap.get(holding.id);
      if (!market?.current_price) {
        return;
      }
      const value = holding.quantity * market.current_price;
      total += value;
      const changePercent = market.price_change_percentage_24h ?? 0;
      const prevPrice = market.current_price / (1 + changePercent / 100);
      yesterdayTotal += holding.quantity * prevPrice;
    });
    const todayChangeUsd = total - yesterdayTotal;
    const todayChangePct =
      yesterdayTotal > 0 ? (todayChangeUsd / yesterdayTotal) * 100 : 0;
    return { total, todayChangeUsd, todayChangePct };
  }, [holdings, marketMap, markets]);

  // Each holding's share of the current total, largest first. Zero-value rows are dropped.
  const distribution = useMemo(() => {
    if (!markets || portfolioSummary.total <= 0) {
      return [];
    }
    return holdings
      .map(holding => {
        const market = marketMap.get(holding.id);
        const value = market?.current_price
          ? holding.quantity * market.current_price
          : 0;
        return {
          id: holding.id,
          symbol: holding.symbol,
          pct: (value / portfolioSummary.total) * 100,
        };
      })
      .filter(share => share.pct > 0)
      .sort((left, right) => right.pct - left.pct);
  }, [holdings, marketMap, markets, portfolioSummary.total]);

  const openCoin = (coinId: string) => {
    navigation.navigate('CoinDetail', { coinId });
  };

  const emptyMessage =
    tab === 'watchlist'
      ? 'Your watchlist is empty. Star a coin from Explore to track it here.'
      : 'No portfolio holdings yet. Set quantities on a coin’s detail screen.';

  // Keep saved order, not CoinGecko's order. Coins missing from the response are dropped.
  const listData: CoinMarket[] =
    tab === 'watchlist'
      ? watchlist
          .map(watchlistCoin => marketMap.get(watchlistCoin.id))
          .filter((market): market is CoinMarket => market != null)
      : holdings
          .map(holding => marketMap.get(holding.id))
          .filter((market): market is CoinMarket => market != null);

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: theme.text }]}>Saved</Text>
        <ThemeToggle />
      </View>
      <SegmentTabs
        options={[
          { key: 'watchlist', label: 'Watchlist' },
          { key: 'portfolio', label: 'Portfolio' },
        ]}
        value={tab}
        onChange={setTab}
        theme={theme}
        variant="bar"
      />

      {tab === 'portfolio' && ids.length > 0 ? (
        <View
          style={[
            styles.balanceHero,
            { backgroundColor: theme.hero, borderColor: theme.heroLine },
          ]}
        >
          <Text style={[styles.balanceLabel, { color: theme.heroMuted }]}>
            Total balance
          </Text>
          <Text style={styles.balanceValue}>
            {formatUsd(portfolioSummary.total)}
          </Text>
          <View style={styles.todayRow}>
            <View style={[styles.todayPill, { backgroundColor: theme.accent }]}>
              <Text style={[styles.todayPillText, { color: theme.accentInk }]}>
                {formatPercent(portfolioSummary.todayChangePct)} ·{' '}
                {formatUsd(portfolioSummary.todayChangeUsd)}
              </Text>
            </View>
            <Text style={{ color: theme.heroMuted, fontSize: 13 }}>today</Text>
          </View>
        </View>
      ) : null}

      {tab === 'portfolio' && distribution.length > 0 ? (
        <View
          style={[
            styles.balanceHero,
            { backgroundColor: theme.hero, borderColor: theme.heroLine },
          ]}
        >
          <AllocationChart slices={distribution} />
        </View>
      ) : null}

      {ids.length > 0 ? (
        <View style={styles.sectionTitleRow}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {tab === 'portfolio' ? 'Holdings' : `${listData.length} saved`}
          </Text>
          <Text style={[styles.sectionMeta, { color: theme.textMuted }]}>
            Live · USD
          </Text>
        </View>
      ) : null}
    </View>
  );

  // Nothing saved on this tab. Skip the spinner; the loader would only return [].
  if (ids.length === 0) {
    return (
      <View
        style={[
          styles.flex,
          {
            backgroundColor: theme.background,
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 100,
          },
        ]}
      >
        {header}
        <View style={[styles.emptyBox, { borderColor: theme.border }]}>
          <Text style={[styles.empty, { color: theme.textMuted }]}>
            {emptyMessage}
          </Text>
        </View>
      </View>
    );
  }

  // Full-screen loader only on the first fetch. Pull-to-refresh keeps the list visible.
  if (loading && !markets?.length) {
    return (
      <ThemeFallback>
        <LoadingView color={theme.accent} />
      </ThemeFallback>
    );
  }

  if (error && !markets?.length) {
    return (
      <ThemeFallback>
        <ErrorView
          message={error}
          kind={errorKind}
          onRetry={reload}
          textColor={theme.text}
        />
      </ThemeFallback>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: theme.background }}
      data={listData}
      keyExtractor={item => item.id}
      ListHeaderComponent={header}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: insets.bottom + 100,
      }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={reload} />
      }
      ListEmptyComponent={
        loading ? undefined : (
          <Text style={[styles.empty, { color: theme.textMuted }]}>
            Prices could not be loaded. Pull to refresh.
          </Text>
        )
      }
      renderItem={({ item }) => {
        const holding = holdings.find(saved => saved.id === item.id);
        // Portfolio rows show how many coins are held; watchlist rows show the ticker.
        const subtitle =
          tab === 'portfolio' && holding
            ? `${holding.quantity} ${holding.symbol.toUpperCase()}`
            : item.symbol.toUpperCase();
        return (
          <CoinListItem
            coin={item}
            onPress={openCoin}
            theme={theme}
            subtitle={subtitle}
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { gap: 12, marginBottom: 8 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  balanceHero: {
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    gap: 6,
  },
  balanceLabel: { fontSize: 13, fontWeight: '500' },
  balanceValue: {
    color: '#F2F4F8',
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
  },
  todayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  todayPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  todayPillText: { fontSize: 13, fontWeight: '700' },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  sectionMeta: { fontSize: 12 },
  emptyBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 22,
    padding: 28,
    marginTop: 16,
  },
  empty: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
});
