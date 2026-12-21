/** Cregis Tab 文案 · 与 `CREGIS_TAB_BAR_ITEMS` 四项 `key` 一一对应。 */
export const CREGIS_TAB_BAR_ITEM_KEYS = [
  'home',
  'wallet',
  'collaboration',
  'transaction-records',
] as const;

export type CregisTabBarItemKey = (typeof CREGIS_TAB_BAR_ITEM_KEYS)[number];

export type CregisTabBarLabelLocale = 'en' | 'zh-Hans' | 'zh-Hant';

export const CREGIS_TAB_BAR_LABELS: Record<
  CregisTabBarLabelLocale,
  Record<CregisTabBarItemKey, string>
> = {
  en: {
    home: 'Home',
    wallet: 'Wallets',
    collaboration: 'Tasks',
    'transaction-records': 'Report',
  },
  'zh-Hans': {
    home: '主页',
    wallet: '钱包',
    collaboration: '协作',
    'transaction-records': '交易记录',
  },
  'zh-Hant': {
    home: '首頁',
    wallet: '錢包',
    collaboration: '協作',
    'transaction-records': '交易記錄',
  },
};

export function cregisTabBarLabel(
  key: CregisTabBarItemKey,
  locale: CregisTabBarLabelLocale = 'zh-Hans',
): string {
  return CREGIS_TAB_BAR_LABELS[locale][key];
}