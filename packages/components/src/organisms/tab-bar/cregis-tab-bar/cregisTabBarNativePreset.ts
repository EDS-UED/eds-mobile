import { NATIVE_TAB_ICONS } from '../_shared/native-tab-icons/index.js';
import type { EgTabBarNativeTabSpec } from '../tab-bar/EgTabBarNativeLayout.types.js';
import { cregisTabBarLabel } from './cregisTabBarLabels.js';

/**
 * 与 `CREGIS_TAB_BAR_ITEMS` 同序 · 同 `routeName` / label / EDS 图标（默认 · 聚焦 fill）。
 * iOS 26+ 系统 Tab 条用 template PNG；Android Material 对照 EDS symbol 语义。
 */
const CREGIS_TAB_BAR_NATIVE_TAB_DEFS = [
  {
    routeName: 'Home',
    labelKey: 'home',
    icon: { src: NATIVE_TAB_ICONS['eds-index'], md: 'home' },
  },
  {
    routeName: 'Wallet',
    labelKey: 'wallet',
    icon: { src: NATIVE_TAB_ICONS['eds-wallet'], md: 'account_balance_wallet' },
  },
  {
    routeName: 'Collaboration',
    labelKey: 'collaboration',
    icon: { src: NATIVE_TAB_ICONS['eds-circulation'], md: 'sync' },
  },
  {
    routeName: 'TransactionRecords',
    labelKey: 'transaction-records',
    icon: { src: NATIVE_TAB_ICONS['eds-bill'], md: 'receipt_long' },
  },
] as const;

export const CREGIS_TAB_BAR_NATIVE_TABS: EgTabBarNativeTabSpec[] = CREGIS_TAB_BAR_NATIVE_TAB_DEFS.map(
  ({ labelKey, ...tab }) => ({
    ...tab,
    label: cregisTabBarLabel(labelKey),
  }),
);
