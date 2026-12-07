/** Centered spinner for full-screen or inline loading states. */
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

type Props = {
  message?: string;
  color?: string;
};

export function LoadingView({ message = 'Loading…', color = '#3b82f6' }: Props) {
  return (
    <View style={styles.wrap}>
      <ActivityIndicator size="large" color={color} />
      <Text style={styles.text}>{message}</Text>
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
  text: {
    marginTop: 12,
    fontSize: 15,
    color: '#6b7280',
  },
});