import type { EgTabBarItemData } from '../tab-bar/EgTabBar.types.js';
import { cregisTabBarLabel } from './cregisTabBarLabels.js';

/**
 * Cregis UED — Apply_TabBar@Cregis（四项，与 `CREGIS_TAB_BAR_NATIVE_TABS` 同序）
 * `routeName` 须与 work-cregis-mobile `RootTabParamList` / Tab.Screen `name` 完全一致。
 * 默认简体；业务按 locale 用 `withCregisTabBarItems` 或自行覆盖 `items[].label`。
 */
const CREGIS_TAB_BAR_ITEM_DEFS = [
  {
    key: 'home',
    routeName: 'Home',
    symbolName: 'eds-index',
    symbolNameSelected: 'eds-index-fill',
  },
  {
    key: 'wallet',
    routeName: 'Wallet',
    symbolName: 'eds-wallet',
    symbolNameSelected: 'eds-wallet-fill',
  },
  {
    key: 'collaboration',
    routeName: 'Collaboration',
    symbolName: 'eds-circulation',
    symbolNameSelected: 'eds-circulation-fill',
  },
  {
    key: 'transaction-records',
    routeName: 'TransactionRecords',
    symbolName: 'eds-bill',
    symbolNameSelected: 'eds-bill-fill',
  },
] as const satisfies readonly Omit<EgTabBarItemData, 'label'>[];

export const CREGIS_TAB_BAR_ITEMS: EgTabBarItemData[] = CREGIS_TAB_BAR_ITEM_DEFS.map((item) => ({
  ...item,
  label: cregisTabBarLabel(item.key as (typeof CREGIS_TAB_BAR_ITEM_DEFS)[number]['key']),
}));