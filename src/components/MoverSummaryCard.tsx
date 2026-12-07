import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CoinMarket } from '../types/coingecko';
import type { AppTheme } from '../theme/colors';
import { formatPercent } from '../utils/format';

type Props = {
  title: string;
  coin: CoinMarket;
  theme: AppTheme;
  onPress: (id: string) => void;
};

export function MoverSummaryCard({ title, coin, theme, onPress }: Props) {
  const change = coin.price_change_percentage_24h ?? 0;
  const up = change >= 0;
  return (
    <Pressable
      onPress={() => onPress(coin.id)}
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.textMuted }]}>{title}</Text>
      <View style={styles.row}>
        <Text style={[styles.symbol, { color: theme.text }]}>
          {coin.symbol.toUpperCase()}
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontWeight: '700',
            color: up ? theme.positive : theme.negative,
          }}>
          {formatPercent(change)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  title: { fontSize: 12, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  symbol: { fontSize: 20, fontWeight: '800' },
});