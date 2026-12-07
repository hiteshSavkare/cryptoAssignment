/** Simplified line/area chart for CoinGecko [timestamp, price] series. */
import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import type { MarketChartPoint } from '../types/coingecko';
import { formatUsd } from '../utils/format';

type Props = {
  prices: MarketChartPoint[];
  positive: boolean;
  labelColor: string;
  lineColor?: string;
};

export function PriceChart({ prices, positive, labelColor, lineColor }: Props) {
  const chartData = useMemo(() => {
    if (prices.length === 0) {
      return [];
    }
    // Downsample long series so the chart stays responsive (~40 points max).
    const step = Math.max(1, Math.floor(prices.length / 40));
    return prices
      .filter((_, index) => index % step === 0 || index === prices.length - 1)
      .map(([, value]) => ({ value }));
  }, [prices]);

  if (chartData.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={{ color: labelColor }}>Chart data unavailable</Text>
      </View>
    );
  }

  const values = chartData.map(point => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const color = lineColor ?? (positive ? '#0F7B3F' : '#C42B30');
  const width = Dimensions.get('window').width - 48;

  return (
    <View style={styles.wrap}>
      <LineChart
        data={chartData}
        width={width}
        height={180}
        curved
        hideDataPoints
        thickness={2}
        color={color}
        startFillColor={color}
        endFillColor={color}
        startOpacity={0.2}
        endOpacity={0.02}
        areaChart
        yAxisColor="transparent"
        xAxisColor="transparent"
        hideRules
        hideYAxisText
        hideAxesAndRules
        initialSpacing={0}
        endSpacing={0}
        adjustToWidth
        disableScroll
      />
      <View style={styles.legend}>
        <Text style={[styles.legendText, { color: labelColor }]}>
          Low {formatUsd(min, true)}
        </Text>
        <Text style={[styles.legendText, { color: labelColor }]}>
          High {formatUsd(max, true)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginVertical: 8,
  },
  empty: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  legendText: {
    fontSize: 12,
  },
});
