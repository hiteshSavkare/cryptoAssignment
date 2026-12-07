/** Dark hero card: global cap, 24h change, volume, BTC dominance. */
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { AppTheme } from '../theme/colors';
import { formatPercent, formatUsd } from '../utils/format';

type Props = {
  marketCap: number;
  change24h: number;
  volume24h: number;
  btcDominance: number;
  theme: AppTheme;
};

function buildTrendPath(
  positive: boolean,
  width: number,
  height: number,
): string {
  const points: { x: number; y: number }[] = [];
  let level = 50;
  for (let index = 0; index < 40; index++) {
    const drift = positive ? 1.1 : -0.9;
    level += drift + Math.sin(index * 0.7) * 4 + Math.cos(index * 1.2) * 2.5;
    points.push({ x: index, y: level });
  }
  const minY = Math.min(...points.map(point => point.y));
  const maxY = Math.max(...points.map(point => point.y));
  const pad = 6;
  const mapped = points.map((point, index) => {
    const x = (index / (points.length - 1)) * width;
    const y =
      pad + (1 - (point.y - minY) / (maxY - minY || 1)) * (height - 2 * pad);
    return { x, y };
  });
  const line = mapped
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
    )
    .join(' ');
  return `${line} L${width} ${height} L0 ${height} Z`;
}

export function MarketHeroCard({
  marketCap,
  change24h,
  volume24h,
  btcDominance,
  theme,
}: Props) {
  const positive = change24h >= 0;
  const areaPath = useMemo(() => buildTrendPath(positive, 310, 96), [positive]);
  const linePath = areaPath.replace(/ L310 96 L0 96 Z$/, '');

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.hero,
          borderColor: theme.heroLine,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.flex}>
          <Text style={[styles.label, { color: theme.heroMuted }]}>
            Global market cap
          </Text>
          <Text style={styles.capValue}>{formatUsd(marketCap, true)}</Text>
        </View>
        <View style={[styles.changePill, { backgroundColor: theme.accent }]}>
          <Text style={[styles.changePillText, { color: theme.accentInk }]}>
            {formatPercent(change24h)}
          </Text>
        </View>
      </View>

      <Svg
        width="100%"
        height={96}
        viewBox="0 0 310 96"
        preserveAspectRatio="none"
      >
        <Path d={areaPath} fill={theme.accent} fillOpacity={0.14} />
        <Path
          d={linePath}
          fill="none"
          stroke={theme.accent}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statLabel, { color: theme.heroMuted }]}>
            24h volume
          </Text>
          <Text style={styles.statValue}>{formatUsd(volume24h, true)}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statLabel, { color: theme.heroMuted }]}>
            BTC dominance
          </Text>
          <Text style={styles.statValue}>
            {btcDominance != null ? `${btcDominance.toFixed(1)}%` : '—'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
    gap: 14,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  flex: { flex: 1 },
  label: { fontSize: 13, fontWeight: '500' },
  capValue: {
    color: '#F2F4F8',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 2,
  },
  changePill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  changePillText: { fontSize: 13, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  statLabel: { fontSize: 12 },
  statValue: {
    color: '#F2F4F8',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
});
