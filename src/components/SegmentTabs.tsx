/** Pill segmented control (watchlist/portfolio, chart range, sort). */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { AppTheme } from '../theme/colors';

type Props<T extends string> = {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  theme: AppTheme;
  /** Full-width bar with surface background (Saved tabs). */
  variant?: 'bar' | 'chips';
  sectionLabel?: string;
};

export function SegmentTabs<T extends string>({
  options,
  value,
  onChange,
  theme,
  variant = 'chips',
  sectionLabel,
}: Props<T>) {
  if (variant === 'bar') {
    return (
      <View
        style={[
          styles.barWrap,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}>
        {options.map(opt => {
          const active = opt.key === value;
          return (
            <Pressable
              key={opt.key}
              onPress={() => onChange(opt.key)}
              style={[
                styles.barItem,
                {
                  backgroundColor: active ? theme.text : 'transparent',
                },
              ]}>
              <Text
                style={{
                  color: active ? theme.background : theme.text,
                  fontSize: 15,
                  fontWeight: '700',
                }}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.chipsWrap}>
      {sectionLabel ? (
        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
          {sectionLabel}
        </Text>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}>
        {options.map(opt => {
          const active = opt.key === value;
          return (
            <Pressable
              key={opt.key}
              onPress={() => onChange(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.text : theme.surface,
                  borderColor: active ? theme.text : theme.border,
                },
              ]}>
              <Text
                style={{
                  color: active ? theme.background : theme.text,
                  fontSize: 14,
                  fontWeight: '700',
                }}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  barWrap: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 4,
    borderRadius: 28,
    borderWidth: 1,
    gap: 4,
  },
  barItem: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsWrap: { marginBottom: 8 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginHorizontal: 20,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  chipsRow: { gap: 8, paddingHorizontal: 20 },
  chip: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
  },
});