/**
 * App-wide light/dark override. Appearance.setColorScheme updates every
 * useColorScheme() call, so screens do not each store a theme.
 */
import React, { useEffect } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/storageKeys';

let preferenceReady = false;

export function toggleColorScheme() {
  preferenceReady = true;
  const next = Appearance.getColorScheme() === 'dark' ? 'light' : 'dark';
  Appearance.setColorScheme(next);
  AsyncStorage.setItem(STORAGE_KEYS.colorScheme, next).catch(() => undefined);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.colorScheme);
        if (cancelled || preferenceReady) {
          return;
        }
        preferenceReady = true;
        if (stored === 'light' || stored === 'dark') {
          Appearance.setColorScheme(stored);
        }
      } catch {
        preferenceReady = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return children;
}
