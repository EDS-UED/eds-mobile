import type { EgTabBarItemData } from '../tab-bar/EgTabBar.types.js';
import {
  cregisTabBarLabel,
  type CregisTabBarItemKey,
  type CregisTabBarLabelLocale,
} from './cregisTabBarLabels.js';
import { CREGIS_TAB_BAR_ITEMS } from './cregisTabBarPreset.js';

/** 按 locale 套用 Cregis Tab 文案（路由 / 图标不变）。 */
export function withCregisTabBarItems(
  locale: CregisTabBarLabelLocale,
  base: EgTabBarItemData[] = CREGIS_TAB_BAR_ITEMS,
): EgTabBarItemData[] {
  return base.map((item) => ({
    ...item,
    label: cregisTabBarLabel(item.key as CregisTabBarItemKey, locale),
  }));
}