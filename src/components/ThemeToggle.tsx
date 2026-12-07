/** Sun/moon control shared by every screen. Dark shows the sun; light shows the moon. */
import React from 'react';
import { Pressable, StyleSheet, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { getTheme } from '../theme/colors';
import { toggleColorScheme } from '../theme/colorScheme';

function SunIcon({ color }: { color: string }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
    >
      <Circle cx={12} cy={12} r={4} />
      <Path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function MoonIcon({ color }: { color: string }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
    >
      <Path
        d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ThemeToggle() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const dark = scheme === 'dark';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={toggleColorScheme}
      hitSlop={8}
      style={[
        styles.button,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {dark ? <SunIcon color={theme.text} /> : <MoonIcon color={theme.text} />}
    </Pressable>
  );
}

/** Top-right toggle for full-screen loading and error states that have no header. */
export function ThemeFallback({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.fallback, { backgroundColor: theme.background }]}>
      <View style={[styles.fallbackBar, { paddingTop: insets.top + 12 }]}>
        <ThemeToggle />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: { flex: 1 },
  fallbackBar: {
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
});
