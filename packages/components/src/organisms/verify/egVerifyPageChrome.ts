import { Dimensions } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import type { EgPageProps } from '../../templates/page/EgPage.types.js';
import type { EgSplitPageNavBar } from '../../templates/split-page/EgSplitPage.types.js';
import { shouldUseEgNavBarNativeStack } from '../tab-bar/nav-bar/EgNavBar.js';
import { egNavBarScrollContentReserve } from '../tab-bar/nav-bar/egNavBarMetrics.js';
import type { EgNavBarAction } from '../tab-bar/nav-bar/EgNavBar.types.js';
import { mobileTheme } from '../../theme/index.js';
import type { EgVerifyState, EgVerifyType } from './EgVerify.types.js';

/** 全屏 Verify 内容列最大宽（pt / px）。 */
export const EG_VERIFY_PAGE_MAX_CONTENT_WIDTH = 460;

/** 副文案与输入区 · 输入中间距 · `spacing-7`（28px）。 */
export const EG_VERIFY_PAGE_INPUT_GAP_AFTER_SECONDARY_FOCUSED =
  mobileTheme.spacing['spacing-7'] as number;

/** 副文案与输入区 · 默认间距 · `spacing-8`（32px）。 */
export const EG_VERIFY_PAGE_INPUT_GAP_AFTER_SECONDARY =
  mobileTheme.spacing['spacing-8'] as number;

/** 全屏页 · 副文案底 → 输入区顶 · 默认 `spacing-8` · 输入中 `spacing-7`。 */
export function egVerifyInputGapAfterSecondary(inputFocused: boolean): number {
  return inputFocused
    ? EG_VERIFY_PAGE_INPUT_GAP_AFTER_SECONDARY_FOCUSED
    : EG_VERIFY_PAGE_INPUT_GAP_AFTER_SECONDARY;
}

/** 输入框与报错文案间距 · `spacing-2`（8px）。 */
export const EG_VERIFY_PAGE_INPUT_ERROR_GAP = mobileTheme.spacing['spacing-2'] as number;

/** 主 / 副标题左右内边距 · `spacing-5`（20px）。 */
export const EG_VERIFY_PAGE_HEADLINE_HORIZONTAL_PADDING = mobileTheme.spacing['spacing-5'] as number;

/** `EgPage` 顶栏占位 — 栈浮层栏 vs 页内 `navBar`（含侧栏工具栏）。 */
export type EgVerifyPageNavChrome = 'overlayNav' | 'pageNav';

/** Verify 全屏页 · 状态栏下可布局区高度 × 9%（不含系统条 / Home 指示区）。 */
export const EG_VERIFY_PAGE_CONTENT_TOP_RATIO = 0.09;

/** 输入聚焦时 · 同上基准 × 4%。 */
export const EG_VERIFY_PAGE_CONTENT_TOP_RATIO_FOCUSED = 0.04;

/** Passkey / 锁定页 · 默认可布局区 × 14%。 */
export const EG_VERIFY_PAGE_CONTENT_TOP_RATIO_PASSKEY_LOCKED = 0.14;

/** Passkey / 锁定页 · 输入聚焦时 × 10%。 */
export const EG_VERIFY_PAGE_CONTENT_TOP_RATIO_PASSKEY_LOCKED_FOCUSED = 0.1;

/**
 * 全屏顶距比例档 — 默认 OTP / 密码等；`passkeyLocked` 为 Passkey 与锁定场景。
 */
export type EgVerifyPageContentTopInsetProfile = 'default' | 'passkeyLocked';

export function egVerifyPageContentTopInsetProfile(
  type: EgVerifyType,
  state: EgVerifyState,
): EgVerifyPageContentTopInsetProfile {
  if (type === 'passkey' || type === 'locked' || state === 'locked') {
    return 'passkeyLocked';
  }
  return 'default';
}

function egVerifyPageContentTopRatio(
  focused: boolean,
  profile: EgVerifyPageContentTopInsetProfile,
): number {
  if (profile === 'passkeyLocked') {
    return focused
      ? EG_VERIFY_PAGE_CONTENT_TOP_RATIO_PASSKEY_LOCKED_FOCUSED
      : EG_VERIFY_PAGE_CONTENT_TOP_RATIO_PASSKEY_LOCKED;
  }
  return focused ? EG_VERIFY_PAGE_CONTENT_TOP_RATIO_FOCUSED : EG_VERIFY_PAGE_CONTENT_TOP_RATIO;
}

/** 可排布内容区高度（扣上下 safe）· 顶距 % 与该值的基准一致。 */
export function egVerifyPageLayoutHeight(
  windowHeight: number,
  safeTop: number,
  safeBottom: number,
): number {
  return Math.max(0, windowHeight - safeTop - safeBottom);
}

/** 整屏高度（`Dimensions.screen`）· 与 {@link egVerifyPageLayoutHeight} 联用扣 safe。 */
export function egVerifyScreenHeight(): number {
  return Dimensions.get('screen').height;
}

/**
 * 状态栏下内边距（px）· {@link egVerifyPageLayoutHeight} × 比例（**不含**系统条高度）。
 */
export function egVerifyPageContentTopInset(
  layoutHeightExclusiveSafe: number,
  focused = false,
  profile: EgVerifyPageContentTopInsetProfile = 'default',
): number {
  return Math.round(layoutHeightExclusiveSafe * egVerifyPageContentTopRatio(focused, profile));
}

/**
 * 全屏 Verify 内容区 `paddingTop` — 从状态栏下缘起算可布局区 × %。
 * 导航栏是浮层，不计入这段距离；`pageNavContentInsetTop` 仅为 `EgPage` 实际已垫上的高度。
 */
export function egVerifyPageContentPaddingTop(
  layoutHeightExclusiveSafe: number,
  pageNavContentInsetTop: number,
  safeTop: number,
  focused = false,
  profile: EgVerifyPageContentTopInsetProfile = 'default',
): number {
  const targetFromScreenTop =
    safeTop + egVerifyPageContentTopInset(layoutHeightExclusiveSafe, focused, profile);
  return Math.max(0, targetFromScreenTop - pageNavContentInsetTop);
}

/** `EgPage` 顶栏 + 系统条滚动占位 · RN 浮层栏；iOS 26+ 系统栏为 0（由栈避让）。 */
export function egVerifyPageScrollChromeReserve(safeTop: number): number {
  if (shouldUseEgNavBarNativeStack()) {
    return 0;
  }
  return egNavBarScrollContentReserve(safeTop);
}

/** 物理屏顶 → 符号环 y ≈ `safeTop` + 可布局区 × %。 */
export function egVerifyPageContentTopFromScreen(
  layoutHeightExclusiveSafe: number,
  safeTop: number,
  focused = false,
  profile: EgVerifyPageContentTopInsetProfile = 'default',
): number {
  return safeTop + egVerifyPageContentTopInset(layoutHeightExclusiveSafe, focused, profile);
}

/**
 * `EgVerify` 根节点 `marginTop`（可为负）— 把内容顶边对齐 {@link egVerifyPageContentTopFromScreen}。
 *
 * @param rootTopFromScreenAtZeroMargin 初次布局、`marginTop === 0` 时 `measureInWindow` 的 y
 */
export function egVerifyPageRootMarginTopFromScreen(
  layoutHeightExclusiveSafe: number,
  safeTop: number,
  rootTopFromScreenAtZeroMargin: number,
  focused = false,
  profile: EgVerifyPageContentTopInsetProfile = 'default',
): number {
  const target = egVerifyPageContentTopFromScreen(
    layoutHeightExclusiveSafe,
    safeTop,
    focused,
    profile,
  );
  return target - rootTopFromScreenAtZeroMargin;
}

/** 仅非负 `paddingTop` 场景。 */
export function egVerifyPageBodyPaddingTop(
  layoutHeightExclusiveSafe: number,
  safeTop: number,
  bodyTopFromScreenY: number,
  focused = false,
  profile: EgVerifyPageContentTopInsetProfile = 'default',
): number {
  return Math.max(
    0,
    egVerifyPageRootMarginTopFromScreen(
      layoutHeightExclusiveSafe,
      safeTop,
      bodyTopFromScreenY,
      focused,
      profile,
    ),
  );
}

/** 栏左关闭（`eds-close`）· 浮层 `EgNavBar` 栈；全屏页请用 {@link egVerifyPageNavBar}。 */
export function egVerifyDismissNavAction(onPress: () => void): EgNavBarAction {
  return {
    kind: 'icon',
    icon: 'eds-close',
    accessibilityLabel: '关闭',
    onPress,
  };
}

/**
 * 全屏 Verify · `EgPage` `navBar` — 仅关闭；竖屏栏左 · 横向侧边工具栏时 `eds-close` 入工具栏。
 */
export function egVerifyPageNavBar(onClose: () => void): EgSplitPageNavBar {
  return {
    title: '验证',
    titleAlign: 'none',
    pinned: true,
    close: { onPress: onClose, accessibilityLabel: '关闭' },
  };
}


export type EgVerifyPageScrollProps = Pick<
  EgPageProps,
  | 'scrollEnabled'
  | 'bounces'
  | 'alwaysBounceVertical'
  | 'overScrollMode'
  | 'nativeScrollEdge'
  | 'keyboardShouldPersistTaps'
>;

/** 全屏 Verify — 禁用纵向滑动与回弹（整页无滚动）。 */
export function egVerifyPageScrollProps(): EgVerifyPageScrollProps {
  return {
    scrollEnabled: false,
    bounces: false,
    alwaysBounceVertical: false,
    overScrollMode: 'never',
    nativeScrollEdge: false,
    keyboardShouldPersistTaps: 'handled',
  };
}

/** `EgVerify` 全屏页 · `EgPage` 默认项（禁滚动 · 顶栏占位由 `navChrome` 决定，栏下 % 由 `EgVerify` 自算）。 */
export function egVerifyPageEgPageProps(
  safeTop = 0,
  navChrome: EgVerifyPageNavChrome = 'overlayNav',
): EgVerifyPageScrollProps & {
  contentPaddingTop: number;
  contentPaddingBottom: number;
  contentPaddingHorizontal: number;
  topInset: number;
  scrollTopInset: number;
  contentInsetAdjustmentBehavior: 'never';
  contentContainerStyle: StyleProp<ViewStyle>;
} {
  return {
    ...egVerifyPageScrollProps(),
    contentPaddingTop: 0,
    contentPaddingBottom: 0,
    contentPaddingHorizontal: 0,
    topInset: 0,
    scrollTopInset:
      navChrome === 'pageNav' ? 0 : egVerifyPageScrollChromeReserve(safeTop),
    contentInsetAdjustmentBehavior: 'never',
    contentContainerStyle: { flexGrow: 1 },
  };
}