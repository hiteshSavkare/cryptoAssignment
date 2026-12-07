/**
 * Browse and search coins. Sort applies to the paginated market list;
 * search uses CoinGecko search then fetches market rows for matched ids.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchCoinMarkets,
  fetchCoinsByIds,
  searchCoins,
} from '../api/coingecko';
import { CoinListItem } from '../components/CoinListItem';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { ThemeFallback, ThemeToggle } from '../components/ThemeToggle';
import { SegmentTabs } from '../components/SegmentTabs';
import { ApiError } from '../types/coingecko';
import type { CoinMarket, ExploreSortKey } from '../types/coingecko';
import type { RootStackParamList } from '../navigation/types';
import { getTheme } from '../theme/colors';
import { formatUsd } from '../utils/format';

const SORT_OPTIONS: { key: ExploreSortKey; label: string }[] = [
  { key: 'market_cap', label: 'Market cap' },
  { key: 'price', label: 'Price' },
  { key: 'change_24h', label: '24h %' },
];

export function ExploreScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [sort, setSort] = useState<ExploreSortKey>('market_cap');
  const [query, setQuery] = useState('');
  const [markets, setMarkets] = useState<CoinMarket[]>([]);
  const [searchResults, setSearchResults] = useState<CoinMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<ApiError['kind'] | null>(null);

  const loadMarkets = useCallback(async (sortKey: ExploreSortKey) => {
    setError(null);
    setErrorKind(null);
    try {
      const result = await fetchCoinMarkets(1, 100, sortKey);
      setMarkets(result);
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setErrorKind(e.kind);
      } else {
        setError('Failed to load coins.');
        setErrorKind('unknown');
      }
    }
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await loadMarkets(sort);
    setRefreshing(false);
  }, [loadMarkets, sort]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadMarkets(sort);
      setLoading(false);
    })();
  }, [loadMarkets, sort]);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setSearchResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      try {
        const found = await searchCoins(trimmedQuery);
        const ids = found.slice(0, 25).map(coin => coin.id);
        if (ids.length === 0) {
          setSearchResults([]);
          return;
        }
        const priced = await fetchCoinsByIds(ids);
        setSearchResults(priced);
      } catch {
        setSearchResults([]);
      }
    }, 400);
    return () => clearTimeout(handle);
  }, [query]);

  const displayData = useMemo(
    () => (query.trim() ? searchResults : markets),
    [query, searchResults, markets],
  );

  const openCoin = (coinId: string) => {
    navigation.navigate('CoinDetail', { coinId });
  };

  if (!loading && markets.length === 0) {
    return (
      <ThemeFallback>
        <LoadingView color={theme.accent} />
      </ThemeFallback>
    );
  }

  const listHeader = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: theme.text }]}>Explore</Text>
        <ThemeToggle />
      </View>

      <View
        style={[
          styles.searchWrap,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={{ color: theme.textMuted, fontSize: 16 }}>⌕</Text>
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search coins, e.g. sol or chain"
          placeholderTextColor={theme.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      {!query.trim() ? (
        <SegmentTabs
          options={SORT_OPTIONS}
          value={sort}
          onChange={setSort}
          theme={theme}
          sectionLabel="Sort by"
        />
      ) : null}

      <View style={styles.countRow}>
        <Text style={[styles.countTitle, { color: theme.text }]}>
          {query.trim()
            ? `${displayData.length} results`
            : `${displayData.length} coins`}
        </Text>
        <Text style={[styles.countMeta, { color: theme.textMuted }]}>
          Live · USD
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      {error && !query.trim() ? (
        <ThemeFallback>
          <ErrorView
            message={error}
            kind={errorKind}
            onRetry={refresh}
            textColor={theme.text}
          />
        </ThemeFallback>
      ) : (
        <FlatList
          data={displayData}
          keyExtractor={item => item.id}
          ListHeaderComponent={listHeader}
          contentContainerStyle={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 100,
          }}
          refreshControl={
            !query.trim() ? (
              <RefreshControl refreshing={refreshing} onRefresh={refresh} />
            ) : undefined
          }
          ListEmptyComponent={
            <View style={[styles.emptyBox, { borderColor: theme.border }]}>
              <Text style={[styles.empty, { color: theme.textMuted }]}>
                {query.trim()
                  ? 'No coins match that search. Try a symbol like ETH.'
                  : 'No coins found.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <CoinListItem
              coin={item}
              onPress={openCoin}
              theme={theme}
              subtitle={`Cap ${formatUsd(
                item.market_cap,
                true,
              )} · Vol ${formatUsd(item.total_volume, true)}`}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { gap: 14, marginBottom: 8 },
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    padding: 0,
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  countTitle: { fontSize: 20, fontWeight: '800' },
  countMeta: { fontSize: 12 },
  emptyBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 22,
    padding: 28,
    marginTop: 8,
  },
  empty: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
});
