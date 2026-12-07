/** Portfolio allocation donut and color legend. */
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

/** Largest slice first, matching the portfolio design. */
const SLICE_COLORS = [
  '#F5A623',
  '#6C8CFF',
  '#3DDC97',
  '#F25C8A',
  '#C084FC',
  '#38BDF8',
  '#FB923C',
  '#A3AABB',
];

export type AllocationSlice = {
  id: string;
  symbol: string;
  pct: number;
};

type Props = {
  slices: AllocationSlice[];
};

const SIZE = 124;
const STROKE = 16;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function AllocationChart({ slices }: Props) {
  const arcs = useMemo(() => {
    // A few degrees of the card show between slices. A single holding is a full ring.
    const gap = slices.length > 1 ? (2.5 / 360) * CIRCUMFERENCE : 0;
    let cursor = 0;
    return slices.map((slice, index) => {
      const length = (Math.max(slice.pct, 0) / 100) * CIRCUMFERENCE;
      const visible = Math.max(length - gap, 0);
      const arc = {
        id: slice.id,
        color: SLICE_COLORS[index % SLICE_COLORS.length],
        visible,
        dashoffset: -cursor,
      };
      cursor += length;
      return arc;
    });
  }, [slices]);

  return (
    <View style={styles.row}>
      <View style={styles.donutWrap}>
        <Svg width={SIZE} height={SIZE}>
          <G transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {arcs.map(arc =>
              arc.visible <= 0 ? null : (
                <Circle
                  key={arc.id}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  stroke={arc.color}
                  strokeWidth={STROKE}
                  fill="none"
                  strokeDasharray={
                    arc.visible >= CIRCUMFERENCE - 0.5
                      ? undefined
                      : `${arc.visible} ${CIRCUMFERENCE - arc.visible}`
                  }
                  strokeDashoffset={arc.dashoffset}
                />
              ),
            )}
          </G>
        </Svg>
        <View style={styles.center} pointerEvents="none">
          <Text style={styles.centerLabel}>Assets</Text>
        </View>
      </View>
      <View style={styles.legend}>
        {slices.map((slice, index) => (
          <View key={slice.id} style={styles.legendRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: SLICE_COLORS[index % SLICE_COLORS.length] },
              ]}
            />
            <Text style={styles.symbol} numberOfLines={1}>
              {slice.symbol.toUpperCase()}
            </Text>
            <Text style={styles.pct}>{slice.pct.toFixed(1)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  donutWrap: {
    width: SIZE,
    height: SIZE,
  },
  center: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    color: '#A3AABB',
    fontSize: 13,
    fontWeight: '600',
  },
  legend: {
    flex: 1,
    gap: 10,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  symbol: {
    flex: 1,
    color: '#F2F4F8',
    fontSize: 14,
    fontWeight: '600',
  },
  pct: {
    color: '#F2F4F8',
    fontSize: 14,
    fontWeight: '600',
    minWidth: 52,
    textAlign: 'right',
  },
});
