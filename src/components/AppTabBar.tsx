/** Floating pill tab bar from the mobile design (lime active tab). */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { AppTheme } from '../theme/colors';
import { getTheme } from '../theme/colors';
import { useColorScheme } from 'react-native';

function HomeIcon({ color }: { color: string }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
    >
      <Path
        d="M3 11l9-8 9 8M5 10v10h14V10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ExploreIcon({ color }: { color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
    >
      <Circle cx={12} cy={12} r={9} />
      <Path
        d="M15.5 8.5l-2 5-5 2 2-5z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SavedIcon({ color }: { color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
    >
      <Path
        d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

type TabCfg = {
  name: string;
  label: string;
  showLabel: boolean;
  Icon: typeof HomeIcon;
};

const TABS: TabCfg[] = [
  { name: 'Home', label: 'Home', showLabel: true, Icon: HomeIcon },
  { name: 'Explore', label: 'Explore', showLabel: true, Icon: ExploreIcon },
  { name: 'Saved', label: 'Saved', showLabel: true, Icon: SavedIcon },
];

function tabStyle(theme: AppTheme, focused: boolean) {
  return {
    bg: focused ? theme.accent : 'transparent',
    fg: focused ? theme.accentInk : theme.tabInactive,
  };
}

export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = getTheme(scheme);

  return (
    <View
      style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 12) }]}
    >
      <View style={[styles.bar, { backgroundColor: theme.nav }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const tabConfig =
            TABS.find(tab => tab.name === route.name) ?? TABS[0];
          const { bg, fg } = tabStyle(theme, focused);
          const onPress = () => {
            if (!focused) {
              navigation.navigate(route.name);
            }
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={[styles.tab, { backgroundColor: bg }]}
            >
              <tabConfig.Icon color={fg} />
              {tabConfig.showLabel && focused ? (
                <Text style={[styles.label, { color: fg }]}>
                  {tabConfig.label}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
  },
  bar: {
    flexDirection: 'row',
    height: 64,
    borderRadius: 32,
    padding: 8,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
    elevation: 12,
  },
  tab: {
    flex: 1,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
});
