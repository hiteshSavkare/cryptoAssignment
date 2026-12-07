/** Row for a coin in market lists (design: rounded card). */
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CoinMarket } from '../types/coingecko';
import type { AppTheme } from '../theme/colors';
import { formatPercent, formatUsd, percentColor } from '../utils/format';

type Props = {
  coin: CoinMarket;
  onPress: (coinId: string) => void;
  theme: AppTheme;
  rank?: number;
  subtitle?: string;
  variant?: 'card' | 'plain';
};

export function CoinListItem({
  coin,
  onPress,
  theme,
  rank,
  subtitle,
  variant = 'card',
}: Props) {
  const change = coin.price_change_percentage_24h;
  const up = (change ?? 0) >= 0;
  const changeColor = percentColor(change, theme.positive, theme.negative, theme.textMuted);

  const inner = (
  <>
      <View style={styles.left}>
        <Image source={{ uri: coin.image }} style={styles.icon} />
        <View style={styles.nameBlock}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
            {coin.name}
          </Text>
          <Text style={[styles.symbol, { color: theme.textMuted }]} numberOfLines={1}>
            {subtitle ?? coin.symbol.toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={[styles.price, { color: theme.text }]}>
          {formatUsd(coin.current_price)}
        </Text>
        <Text style={[styles.change, { color: changeColor }]}>
          {up ? '▲' : '▼'} {formatPercent(change)}
        </Text>
      </View>
    </>
  );

  if (variant === 'plain') {
    return (
      <Pressable style={styles.row} onPress={() => onPress(coin.id)}>
        {inner}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => onPress(coin.id)}
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 14,
    paddingLeft: 10,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
    marginRight: 8,
  },
  rank: {
    width: 24,
    fontSize: 13,
    fontWeight: '500',
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  nameBlock: { flex: 1, minWidth: 0 },
  name: {
    fontSize: 15,
    fontWeight: '700',
  },
  symbol: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  right: {
    alignItems: 'flex-end',
    minWidth: 84,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
  },
  change: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '700',
  },
});