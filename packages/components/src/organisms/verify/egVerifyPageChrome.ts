import type { EgNavBarAction } from '../tab-bar/nav-bar/EgNavBar.types.js';

/** Verify 全屏页 · 内容区顶边距 = 视口高度 × 12%。 */
export const EG_VERIFY_PAGE_CONTENT_TOP_RATIO = 0.12;

export function egVerifyPageContentTopInset(windowHeight: number): number {
  return Math.round(windowHeight * EG_VERIFY_PAGE_CONTENT_TOP_RATIO);
}

/** 栏左关闭（`eds-close`）· 替代默认返回箭头。 */
export function egVerifyDismissNavAction(onPress: () => void): EgNavBarAction {
  return {
    kind: 'icon',
    icon: 'eds-close',
    accessibilityLabel: '关闭',
    onPress,
  };
}