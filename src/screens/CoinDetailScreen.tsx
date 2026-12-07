/** Single-coin view: stats, historical chart, watchlist toggle, and portfolio quantity. */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  chartDaysForRange,
  fetchCoinDetail,
  fetchCoinMarketChart,
  highLowFromChart,
} from '../api/coingecko';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { PriceChart } from '../components/PriceChart';
import { SegmentTabs } from '../components/SegmentTabs';
import { usePortfolio } from '../context/PortfolioContext';
import { useWatchlist } from '../context/WatchlistContext';
import type { RootStackParamList } from '../navigation/types';
import { getTheme } from '../theme/colors';
import { ApiError } from '../types/coingecko';
import type { CoinDetail, MarketChartPoint } from '../types/coingecko';
import {
  formatPercent,
  formatSupply,
  formatUsd,
  percentColor,
} from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'CoinDetail'>;

type ChartRange = '1W' | '1M' | '3M' | '1Y';

const CHART_RANGES: { key: ChartRange; label: string }[] = [
  { key: '1W', label: '1W' },
  { key: '1M', label: '1M' },
  { key: '3M', label: '3M' },
  { key: '1Y', label: '1Y' },
];

export function CoinDetailScreen({ route, navigation }: Props) {
  const { coinId } = route.params;
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { upsertHolding, getQuantity, removeHolding } = usePortfolio();

  const [detail, setDetail] = useState<CoinDetail | null>(null);
  const [prices, setPrices] = useState<MarketChartPoint[]>([]);
  const [weekPrices, setWeekPrices] = useState<MarketChartPoint[]>([]);
  const [range, setRange] = useState<ChartRange>('1M');
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<ApiError['kind'] | null>(null);
  const [qtyInput, setQtyInput] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCoinDetail(coinId);
      setDetail(data);
      navigation.setOptions({ title: data.name });
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setErrorKind(e.kind);
      } else {
        setError('Failed to load coin.');
        setErrorKind('unknown');
      }
    } finally {
      setLoading(false);
    }
  }, [coinId, navigation]);

  const loadChart = useCallback(async () => {
    setChartLoading(true);
    try {
      const chart = await fetchCoinMarketChart(
        coinId,
        chartDaysForRange(range),
      );
      setPrices(chart.prices);
    } catch {
      setPrices([]);
    } finally {
      setChartLoading(false);
    }
  }, [coinId, range]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    loadChart();
  }, [loadChart]);

  // Fixed 7-day series for high/low stats (independent of the chart range selector).
  useEffect(() => {
    (async () => {
      try {
        const chart = await fetchCoinMarketChart(coinId, 7);
        setWeekPrices(chart.prices);
      } catch {
        setWeekPrices([]);
      }
    })();
  }, [coinId]);

  useEffect(() => {
    if (detail) {
      const storedQuantity = getQuantity(detail.id);
      setQtyInput(storedQuantity > 0 ? String(storedQuantity) : '');
    }
  }, [detail, getQuantity]);

  const weekHighLow = useMemo(() => highLowFromChart(weekPrices), [weekPrices]);

  const onWatchlist = detail ? isInWatchlist(detail.id) : false;

  const handleWatchlist = async () => {
    if (!detail) {
      return;
    }
    await toggleWatchlist({
      id: detail.id,
      name: detail.name,
      symbol: detail.symbol,
      image: detail.image.small,
    });
  };

  const savePortfolio = async () => {
    if (!detail) {
      return;
    }
    const qty = parseFloat(qtyInput);
    if (!qtyInput.trim() || Number.isNaN(qty) || qty <= 0) {
      Alert.alert('Invalid quantity', 'Enter a positive number of coins.');
      return;
    }
    await upsertHolding({
      id: detail.id,
      name: detail.name,
      symbol: detail.symbol,
      image: detail.image.small,
      quantity: qty,
    });
    Alert.alert('Saved', 'Portfolio holding updated.');
  };

  const removeFromPortfolio = async () => {
    if (!detail) {
      return;
    }
    await removeHolding(detail.id);
    setQtyInput('');
  };

  if (loading && !detail) {
    return <LoadingView color={theme.accent} />;
  }

  if (error && !detail) {
    return (
      <ErrorView
        message={error}
        kind={errorKind}
        onRetry={loadDetail}
        textColor={theme.text}
      />
    );
  }

  if (!detail) {
    return null;
  }

  const md = detail.market_data;
  const price = md.current_price.usd ?? 0;
  const change24 = md.price_change_percentage_24h ?? 0;
  const positive = change24 >= 0;

  const changeColor = percentColor(
    change24,
    theme.positive,
    theme.negative,
    theme.textMuted,
  );
  const cap = md.market_cap.usd ?? 0;
  const vol = md.total_volume.usd ?? 0;
  const volCapPct = cap > 0 ? (vol / cap) * 100 : 0;

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.rankLine, { color: theme.textMuted }]}>
        {detail.symbol.toUpperCase()}
        {detail.market_cap_rank != null
          ? ` · Rank #${detail.market_cap_rank}`
          : ''}
      </Text>

      <Text style={[styles.priceLabel, { color: theme.textMuted }]}>
        Current price
      </Text>
      <View style={styles.priceRow}>
        <Text style={[styles.price, { color: theme.text }]}>
          {formatUsd(price)}
        </Text>
        <View
          style={[
            styles.changePill,
            {
              backgroundColor: positive
                ? `${theme.positive}22`
                : `${theme.negative}22`,
            },
          ]}
        >
          <Text style={[styles.changePillText, { color: changeColor }]}>
            {positive ? '▲' : '▼'} {formatPercent(change24)}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.chartCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {chartLoading ? (
          <LoadingView message="Loading chart…" color={theme.accent} />
        ) : (
          <PriceChart
            prices={prices}
            positive={positive}
            labelColor={theme.textMuted}
            lineColor={positive ? theme.positive : theme.negative}
          />
        )}
        <SegmentTabs
          options={CHART_RANGES}
          value={range}
          onChange={setRange}
          theme={theme}
        />
      </View>

      <View style={styles.grid}>
        <StatTile
          label="Market cap"
          value={formatUsd(md.market_cap.usd, true)}
          theme={theme}
        />
        <StatTile
          label="24h volume"
          value={formatUsd(md.total_volume.usd, true)}
          theme={theme}
        />
        <StatTile
          label="Circulating supply"
          value={formatSupply(md.circulating_supply)}
          theme={theme}
        />
        <StatTile
          label="Volume / cap"
          value={`${volCapPct.toFixed(2)}%`}
          theme={theme}
        />
      </View>

      <View
        style={[
          styles.listCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <StatRow
          label="7d high"
          value={formatUsd(weekHighLow.high)}
          theme={theme}
        />
        <StatRow
          label="7d low"
          value={formatUsd(weekHighLow.low)}
          theme={theme}
        />
        <StatRow
          label="24h high"
          value={formatUsd(md.high_24h.usd)}
          theme={theme}
        />
        <StatRow
          label="24h low"
          value={formatUsd(md.low_24h.usd)}
          theme={theme}
          last
        />
      </View>

      <Pressable
        style={[styles.watchBtn, { backgroundColor: theme.accent }]}
        onPress={handleWatchlist}
      >
        <Text style={[styles.watchBtnText, { color: theme.accentInk }]}>
          {onWatchlist ? 'Saved to watchlist' : 'Add to watchlist'}
        </Text>
      </Pressable>

      <View
        style={[
          styles.listCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.portfolioTitle, { color: theme.text }]}>
          Portfolio quantity
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              borderColor: theme.border,
              color: theme.text,
              backgroundColor: theme.background,
            },
          ]}
          value={qtyInput}
          onChangeText={setQtyInput}
          keyboardType="decimal-pad"
          placeholder="Amount you hold"
          placeholderTextColor={theme.textMuted}
        />
        <View style={styles.rowBtns}>
          <Pressable
            style={[styles.btnSecondary, { borderColor: theme.text }]}
            onPress={savePortfolio}
          >
            <Text style={[styles.btnSecondaryText, { color: theme.text }]}>
              Save to portfolio
            </Text>
          </Pressable>
          <Pressable onPress={removeFromPortfolio}>
            <Text style={{ color: theme.negative }}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function StatTile({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ReturnType<typeof getTheme>;
}) {
  return (
    <View
      style={[
        styles.statTile,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.statTileLabel, { color: theme.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.statTileValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

function StatRow({
  label,
  value,
  theme,
  last,
}: {
  label: string;
  value: string;
  theme: ReturnType<typeof getTheme>;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.statRow,
        !last && { borderBottomWidth: 1, borderBottomColor: theme.border },
      ]}
    >
      <Text style={[styles.statLabel, { color: theme.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 32, paddingTop: 8, gap: 14 },
  rankLine: { fontSize: 12, fontWeight: '600' },
  priceLabel: { fontSize: 13, fontWeight: '600', marginTop: 8 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  price: { fontSize: 36, fontWeight: '800', flex: 1, letterSpacing: -1 },
  changePill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  changePillText: { fontSize: 14, fontWeight: '700' },
  chartCard: {
    borderRadius: 28,
    borderWidth: 1,
    paddingTop: 8,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statTile: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statTileLabel: { fontSize: 12, fontWeight: '600' },
  statTileValue: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  listCard: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  statLabel: { fontSize: 14, fontWeight: '600' },
  statValue: { fontSize: 14, fontWeight: '700' },
  watchBtn: {
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchBtnText: { fontSize: 16, fontWeight: '800' },
  portfolioTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  rowBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 8,
  },
  btnSecondary: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  btnSecondaryText: { fontWeight: '700' },
});
