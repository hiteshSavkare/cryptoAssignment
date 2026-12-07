import { ColorSchemeName } from 'react-native';

const ACCENT = '#C6F432';
const ACCENT_INK = '#0A0C10';

const LIGHT = {
  background: '#F3F2ED',
  surface: '#FFFFFF',
  text: '#0E1015',
  textMuted: '#5A5F70',
  border: '#E3E1D8',
  hero: '#0E1015',
  heroLine: '#0E1015',
  heroMuted: '#A3AABB',
  nav: '#0E1015',
  positive: '#0F7B3F',
  negative: '#C42B30',
  tabInactive: '#AEB4C2',
};

const DARK = {
  background: '#0A0C10',
  surface: '#13171E',
  text: '#F2F4F8',
  textMuted: '#9AA1B2',
  border: '#232937',
  hero: '#161C27',
  heroLine: '#2A3242',
  heroMuted: '#A3AABB',
  nav: '#1B2029',
  positive: '#4ADE80',
  negative: '#FF8A80',
  tabInactive: '#AEB4C2',
};

/** Light/dark palette aligned with the Crypto Tracker mobile design. */
export function getTheme(scheme: ColorSchemeName | null | undefined) {
  const dark = scheme === 'dark';
  const base = dark ? DARK : LIGHT;
  return {
    ...base,
    card: base.surface,
    primary: ACCENT,
    accent: ACCENT,
    accentInk: ACCENT_INK,
    tabBar: base.nav,
    /** @deprecated use `surface` */
    line: base.border,
  };
}

export type AppTheme = ReturnType<typeof getTheme>;