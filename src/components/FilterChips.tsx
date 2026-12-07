import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { AppTheme } from '../theme/colors';

type Props<T extends string> = {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  theme: AppTheme;
};

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  theme,
}: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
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
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 20 },
  chip: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
  },
});