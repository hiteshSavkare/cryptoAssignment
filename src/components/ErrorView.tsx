/** Full-screen error with optional retry; title varies by ApiError kind. */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ApiErrorKind } from '../types/coingecko';

type Props = {
  message: string;
  kind?: ApiErrorKind | null;
  onRetry?: () => void;
  textColor?: string;
};

export function ErrorView({ message, kind, onRetry, textColor = '#111827' }: Props) {
  const title =
    kind === 'offline'
      ? 'You’re offline'
      : kind === 'rate_limit'
        ? 'Slow down'
        : 'Couldn’t load data';

  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: textColor }]}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});