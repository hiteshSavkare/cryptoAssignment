/** Dashboard: global market pulse, movers, filters, and top coins. */
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchCoinMarkets,
  fetchGlobalMarket,
  splitGainersLosers,
} from '../api/coingecko';
import { CoinListItem } from '../components/CoinListItem';
import { ErrorView } from '../components/ErrorView';
import { FilterChips } from '../components/FilterChips';
import { LoadingView } from '../components/LoadingView';
import { ThemeFallback, ThemeToggle } from '../components/ThemeToggle';
import { MarketHeroCard } from '../components/MarketHeroCard';
import { MoverSummaryCard } from '../components/MoverSummaryCard';
import { useAsyncResource } from '../hooks/useAsyncResource';
import type { RootStackParamList } from '../navigation/types';
import { getTheme } from '../theme/colors';
import { timeGreeting } from '../utils/greeting';
import type { CoinMarket } from '../types/coingecko';

type HomeFilter = 'all' | 'gainers' | 'losers';

const FILTER_OPTIONS: { key: HomeFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'gainers', label: 'Gainers' },
  { key: 'losers', label: 'Losers' },
];

type HomeData = {
  globalCap: number;
  globalChange: number;
  globalVolume: number;
  btcDominance: number;
  markets: CoinMarket[];
};

async function loadHome(): Promise<HomeData> {
  const [global, markets] = await Promise.all([
    fetchGlobalMarket(),
    fetchCoinMarkets(1, 50, 'market_cap'),
  ]);
  return {
    globalCap: global.total_market_cap.usd ?? 0,
    globalChange: global.market_cap_change_percentage_24h_usd ?? 0,
    globalVolume: global.total_volume.usd ?? 0,
    btcDominance: global.market_cap_percentage?.btc ?? 0,
    markets,
  };
}

export function HomeScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filter, setFilter] = useState<HomeFilter>('all');

  const loader = useCallback(() => loadHome(), []);
  const { data, loading, error, errorKind, reload } = useAsyncResource(
    loader,
    [],
  );

  const movers = useMemo(
    () => (data ? splitGainersLosers(data.markets, 1) : null),
    [data],
  );

  const filteredMarkets = useMemo(() => {
    if (!data) {
      return [];
    }
    let rows = data.markets;
    if (filter === 'gainers') {
      rows = rows.filter(coin => (coin.price_change_percentage_24h ?? 0) > 0);
    } else if (filter === 'losers') {
      rows = rows.filter(coin => (coin.price_change_percentage_24h ?? 0) < 0);
    }
    return rows.slice(0, 20);
  }, [data, filter]);

  const openCoin = (coinId: string) => {
    navigation.navigate('CoinDetail', { coinId });
  };

  if (loading && !data) {
    return (
      <ThemeFallback>
        <LoadingView color={theme.accent} />
      </ThemeFallback>
    );
  }

  if (error && !data) {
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

  if (!data) {
    return null;
  }

  const listHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.titleRow}>
        <View style={styles.titleIdentity}>
          <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
            <Text style={[styles.avatarText, { color: theme.accentInk }]}>
              ₿
            </Text>
          </View>
          <View>
            <Text style={[styles.greeting, { color: theme.textMuted }]}>
              {timeGreeting()}
            </Text>
            <Text style={[styles.headline, { color: theme.text }]}>
              Market pulse
            </Text>
          </View>
        </View>
        <ThemeToggle />
      </View>

      <MarketHeroCard
        marketCap={data.globalCap}
        change24h={data.globalChange}
        volume24h={data.globalVolume}
        btcDominance={data.btcDominance}
        theme={theme}
      />

      {movers && movers.gainers[0] && movers.losers[0] ? (
        <View style={styles.moversRow}>
          <MoverSummaryCard
            title="Top gainer"
            coin={movers.gainers[0]}
            theme={theme}
            onPress={openCoin}
          />
          <MoverSummaryCard
            title="Top loser"
            coin={movers.losers[0]}
            theme={theme}
            onPress={openCoin}
          />
        </View>
      ) : null}

      <View style={styles.chipsBleed}>
        <FilterChips
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
          theme={theme}
        />
      </View>

      <View style={styles.marketsTitleRow}>
        <Text style={[styles.marketsTitle, { color: theme.text }]}>
          Markets
        </Text>
        <Text style={[styles.marketsMeta, { color: theme.textMuted }]}>
          Live · USD
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: insets.bottom + 100,
      }}
      data={filteredMarkets}
      keyExtractor={item => item.id}
      ListHeaderComponent={listHeader}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={reload} />
      }
      renderItem={({ item }) => (
        <CoinListItem coin={item} onPress={openCoin} theme={theme} />
      )}
      ListFooterComponent={
        <Text style={[styles.attribution, { color: theme.textMuted }]}>
          Market data by CoinGecko
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  headerBlock: { gap: 16, marginBottom: 8 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleIdentity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800' },
  greeting: { fontSize: 13, fontWeight: '500' },
  headline: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  moversRow: { flexDirection: 'row', gap: 12 },
  chipsBleed: { marginHorizontal: -20 },
  marketsTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  marketsTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  marketsMeta: { fontSize: 12 },
  attribution: {
    textAlign: 'center',
    fontSize: 12,
    marginVertical: 16,
  },
});
