/** Route names and params for React Navigation type-safe linking. */
export type RootStackParamList = {
  MainTabs: undefined;
  CoinDetail: { coinId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Explore: undefined;
  Saved: undefined;
};