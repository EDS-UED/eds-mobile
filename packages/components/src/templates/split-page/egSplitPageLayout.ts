import { PixelRatio } from 'react-native';

import { egButtonGlassIconMinSize } from '../../molecules/button/button-glass/_shared/resolveEgGlassCapsuleShellStyle.js';
import { SHEETS_MAX_WIDTH } from '../../organisms/sheets/egSheetsChromeMetrics.js';import { sheetsFloatingRadius, sheetsInset } from '../../shared/motion/sheetsMotion.js';
import {
  EG_EXPANDED_MIN_WIDTH,
  EG_SIDE_TOOLBAR_ACTIONS_TOP,
  EG_SIDE_TOOLBAR_CENTER_FROM_EDGE,
} from '../../shared/sideToolbar.js';
import { mobileTheme } from '../../theme/index.js';

/**
 * EgSplitPage 布局默认值 — spec 暂无断点 / 栏宽 token，数值集中于此，待 token 落地后替换。
 *
 * - 断点：Expanded ≥ 840（Material 3 window size class · 与 iPhone Duo 内屏横向 / 折叠屏展开横向对齐）；
 *   Compact / Medium 一律单列。
 * - 辅视图 standard：SwiftUI `navigationSplitViewColumnWidth(min:ideal:max:)` 习惯区间。
 */
export const EG_SPLIT_PAGE_EXPANDED_MIN_WIDTH = EG_EXPANDED_MIN_WIDTH;
export const EG_SPLIT_PAGE_AUXILIARY_MIN_WIDTH = 240;
export const EG_SPLIT_PAGE_AUXILIARY_IDEAL_WIDTH = 360;
export const EG_SPLIT_PAGE_AUXILIARY_MAX_WIDTH = 440;
/**
 * standard 档辅视图占内容宽上限 — 保证主视图始终为视觉主体。
 * iPhone Duo 内屏横向可用宽 867（951 − 侧边工具栏 84）× 0.36 ≈ 312。
 */
export const EG_SPLIT_PAGE_AUXILIARY_MAX_RATIO = 0.36;
/** 主视图最小内容宽；不足时 automatic 回落单列。 */
export const EG_SPLIT_PAGE_PRIMARY_MIN_WIDTH = 400;
/** 叠放浮层最大宽 · 与 EgSheets 浮层同 580 pt。 */
export const EG_SPLIT_PAGE_OVERLAY_MAX_WIDTH = SHEETS_MAX_WIDTH;
/** 叠放浮层高占容器高比例 — spec 暂无 token。 */
export const EG_SPLIT_PAGE_OVERLAY_HEIGHT_RATIO = 0.5;
/** 侧边控制栏最小宽 = 玻璃 icon 钮 44 + 两侧 spacing-2。 */
export const EG_SPLIT_PAGE_CONTROL_RAIL_MIN_WIDTH =
  egButtonGlassIconMinSize() + 2 * (mobileTheme.spacing['spacing-2'] as number);
/** 侧边控制栏首个操作顶边 — 系统实测 124 pt（同 `EG_SIDE_TOOLBAR_ACTIONS_TOP`）。 */
export const EG_SPLIT_PAGE_RAIL_ACTIONS_TOP = EG_SIDE_TOOLBAR_ACTIONS_TOP;
/** 侧边控制栏内容中线距屏幕边 — 系统实测 48 pt（同 `EG_SIDE_TOOLBAR_CENTER_FROM_EDGE`）。 */
export const EG_SPLIT_PAGE_RAIL_CENTER_FROM_EDGE = EG_SIDE_TOOLBAR_CENTER_FROM_EDGE;

/** `split` 分栏（左右 / 上下）；`single` 单列只显示一栏；`overlay` 一栏铺满、另一栏底部浮层叠放。 */
export type EgSplitPageLayoutMode = 'split' | 'single' | 'overlay';
/** `automatic` 按容器宽高 / 排列 / 姿态判定；`split` / `single` 强制。 */
export type EgSplitPageLayout = 'automatic' | 'split' | 'single';
/** HIG Arrangement views — `split` 分区并排；`overlay` 叠放。 */
export type EgSplitPageArrangement = 'split' | 'overlay';
export type EgSplitPageAxis = 'horizontal' | 'vertical';
/** 分栏允许方向 — `both` 时宽 ≥ 高左右切、高 > 宽上下切。 */
export type EgSplitPageSplitAxes = EgSplitPageAxis | 'both';
/** 设备姿态 — `halfOpened` 半折（书本 / 立放）：两栏 50% 沿折痕分区，叠放拆为两侧。 */
export type EgSplitPagePosture = 'flat' | 'halfOpened';
/** `half` 50% 平分（iPhone Duo 半折叠系统默认）；`standard` 按 min / ideal / max 计算；`custom` 按 `auxiliaryWidthPercent`。 */
export type EgSplitPageAuxiliaryWidth = 'half' | 'standard' | 'custom';
/** custom 档默认辅视图占比（%）。 */
export const EG_SPLIT_PAGE_AUXILIARY_CUSTOM_PERCENT = 40;
export type EgSplitPagePane = 'auxiliary' | 'primary';
export type EgSplitPageEdge = 'top' | 'bottom' | 'left' | 'right';

export type EgSplitPageInsets = {
  top: number;
  bottom: number;
  left: number;
  right: number;
};

export const EG_SPLIT_PAGE_ZERO_INSETS: EgSplitPageInsets = { top: 0, bottom: 0, left: 0, right: 0 };

export type EgSplitPageLayoutInput = {
  containerWidth: number;
  containerHeight: number;
  layout?: EgSplitPageLayout;
  arrangement?: EgSplitPageArrangement;
  splitAxes?: EgSplitPageSplitAxes;
  posture?: EgSplitPagePosture;
  expandedMinWidth?: number;
  requireLandscape?: boolean;
  auxiliaryWidth?: EgSplitPageAuxiliaryWidth;
  /** custom 档 · 辅视图占可用宽（扣除贴边内距与 centerGap）百分比 0–100。 */
  auxiliaryWidthPercent?: number;
  auxiliaryMinWidth?: number;
  auxiliaryIdealWidth?: number;
  auxiliaryMaxWidth?: number;
  auxiliaryMaxRatio?: number;
  primaryMinWidth?: number;
  /** 两栏之间保留带（折痕 / 铰链），默认 0。 */
  centerGap?: number;
  /** 叠放时浮在上层的栏。默认 `primary`。 */
  overlayPane?: EgSplitPagePane;
  /** 叠放时收起浮层栏。 */
  overlayCollapsed?: boolean;
  overlayMaxWidth?: number;
  overlayHeightRatio?: number;
  /** 系统安全区 + 控制区合并后的四边内距。 */
  chromeInsets: EgSplitPageInsets;
  /** 壳层以 padding 应用的边；其余边经 `contentInsets` 交给栏内滚动。默认 `['left', 'right']`。 */
  appliedEdges?: EgSplitPageEdge[];
  /** RTL 时辅视图在右侧。 */
  isRTL?: boolean;
};

export type EgSplitPagePaneFrame = {
  /** 栏外框宽（含贴边内距，背景铺满）。 */
  width: number;
  /** 栏外框高。 */
  height: number;
  /** 栏内容宽（扣除贴边内距）。 */
  contentWidth: number;
  /** 栏内容高（扣除贴边内距）。 */
  contentHeight: number;
  /** 壳层已作为 padding 应用的内距。 */
  appliedInsets: EgSplitPageInsets;
  /** 未应用、需栏内滚动内容自行让位的内距（顶栏 / 底栏 / Tab 区）。 */
  contentInsets: EgSplitPageInsets;
};

/** 叠放浮层位置（相对容器 · `left` 为物理左）。 */
export type EgSplitPageOverlayFrame = {
  pane: EgSplitPagePane;
  collapsed: boolean;
  left: number;
  bottom: number;
  width: number;
  height: number;
  radius: number;
};

export type EgSplitPageRailSide = 'leading' | 'trailing';

/** 侧边控制栏（横向强制）— 承载贴边栏的 NavBar 操作与 Tab；背景恒为主背景。 */
export type EgSplitPageRail = {
  side: EgSplitPageRailSide;
  /** 物理边。 */
  edge: 'left' | 'right';
  width: number;
  /** 控制栏内容让位（上 / 下安全区）。 */
  insets: EgSplitPageInsets;
};

export type EgSplitPageResolvedLayout = {
  mode: EgSplitPageLayoutMode;
  /** 侧边控制栏；竖向为 null（栏内顶栏横排）。 */
  rail: EgSplitPageRail | null;
  /** 分栏方向（`split` 有效；其余为 `horizontal`）。 */
  axis: EgSplitPageAxis;
  posture: EgSplitPagePosture;
  containerWidth: number;
  containerHeight: number;
  centerGap: number;
  auxiliary: EgSplitPagePaneFrame;
  primary: EgSplitPagePaneFrame;
  overlay: EgSplitPageOverlayFrame | null;
};

function snap(value: number): number {
  return PixelRatio.roundToNearestPixel(Math.max(0, value));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** standard 档辅视图内容宽：ideal 夹在 [min, min(max, 可用宽 × ratio)]。 */
export function resolveEgSplitPageStandardAuxiliaryWidth(
  availableWidth: number,
  {
    min = EG_SPLIT_PAGE_AUXILIARY_MIN_WIDTH,
    ideal = EG_SPLIT_PAGE_AUXILIARY_IDEAL_WIDTH,
    max = EG_SPLIT_PAGE_AUXILIARY_MAX_WIDTH,
    maxRatio = EG_SPLIT_PAGE_AUXILIARY_MAX_RATIO,
  }: { min?: number; ideal?: number; max?: number; maxRatio?: number } = {},
): number {
  const upper = Math.max(min, Math.min(max, availableWidth * maxRatio));
  return clamp(ideal, min, upper);
}

/**
 * 纯函数 — 由容器尺寸、排列、姿态与内距算出单列 / 分栏 / 叠放、各栏几何与侧边控制栏。
 * 断点基于**容器**宽高（非屏幕），与 HIG「按 scene / 容器 bounds 计算布局」一致。
 *
 * 横向（宽 > 高）强制侧边控制栏（HIG iPhone Duo Vertical controls）：位于控制区所在边
 * （后缘 / 前缘内距较大者，平局取后缘），宽 = max(该边内距, 控制栏最小宽)；两栏几何在扣除控制栏后的区域内解算。
 */
export function resolveEgSplitPageLayout(input: EgSplitPageLayoutInput): EgSplitPageResolvedLayout {
  const { containerWidth: w, containerHeight: h, chromeInsets, isRTL = false } = input;
  if (!(w > h)) return resolveEgSplitPagePanes(input, { fullLength: w, leadRail: 0 });

  const leadingKey = isRTL ? 'right' : 'left';
  const trailingKey = isRTL ? 'left' : 'right';
  const side: EgSplitPageRailSide = chromeInsets[leadingKey] > chromeInsets[trailingKey] ? 'leading' : 'trailing';
  const edgeKey = side === 'leading' ? leadingKey : trailingKey;
  const railWidth = snap(Math.max(chromeInsets[edgeKey], EG_SPLIT_PAGE_CONTROL_RAIL_MIN_WIDTH));
  const panes = resolveEgSplitPagePanes(
    { ...input, containerWidth: w - railWidth, chromeInsets: { ...chromeInsets, [edgeKey]: 0 } },
    { fullLength: w, leadRail: side === 'leading' ? railWidth : 0 },
  );
  return {
    ...panes,
    containerWidth: w,
    rail: { side, edge: edgeKey, width: railWidth, insets: { ...chromeInsets, [edgeKey]: 0 } },
  };
}

function resolveEgSplitPagePanes(
  input: EgSplitPageLayoutInput,
  fold: { fullLength: number; leadRail: number },
): EgSplitPageResolvedLayout {
  const {
    containerWidth: w,
    containerHeight: h,
    layout = 'automatic',
    arrangement = 'split',
    splitAxes = 'horizontal',
    posture = 'flat',
    expandedMinWidth = EG_SPLIT_PAGE_EXPANDED_MIN_WIDTH,
    requireLandscape = true,
    auxiliaryWidth = 'standard',
    auxiliaryWidthPercent = EG_SPLIT_PAGE_AUXILIARY_CUSTOM_PERCENT,
    auxiliaryMinWidth,
    auxiliaryIdealWidth,
    auxiliaryMaxWidth,
    auxiliaryMaxRatio,
    primaryMinWidth = EG_SPLIT_PAGE_PRIMARY_MIN_WIDTH,
    centerGap = 0,
    overlayPane = 'primary',
    overlayCollapsed = false,
    overlayMaxWidth = EG_SPLIT_PAGE_OVERLAY_MAX_WIDTH,
    overlayHeightRatio = EG_SPLIT_PAGE_OVERLAY_HEIGHT_RATIO,
    chromeInsets,
    appliedEdges = ['left', 'right'],
    isRTL = false,
  } = input;

  const applies = (edge: EgSplitPageEdge) => appliedEdges.includes(edge);
  const applied: EgSplitPageInsets = {
    top: applies('top') ? chromeInsets.top : 0,
    bottom: applies('bottom') ? chromeInsets.bottom : 0,
    left: applies('left') ? chromeInsets.left : 0,
    right: applies('right') ? chromeInsets.right : 0,
  };
  const contentInsets: EgSplitPageInsets = {
    top: chromeInsets.top - applied.top,
    bottom: chromeInsets.bottom - applied.bottom,
    left: chromeInsets.left - applied.left,
    right: chromeInsets.right - applied.right,
  };
  const leadingInset = isRTL ? applied.right : applied.left;
  const trailingInset = isRTL ? applied.left : applied.right;
  const gap = Math.max(0, centerGap);
  const halfOpened = posture === 'halfOpened';

  const fullFrame: EgSplitPagePaneFrame = {
    width: snap(w),
    height: snap(h),
    contentWidth: snap(w - applied.left - applied.right),
    contentHeight: snap(h - applied.top - applied.bottom),
    appliedInsets: applied,
    contentInsets,
  };
  const base = {
    axis: 'horizontal' as EgSplitPageAxis,
    posture,
    containerWidth: w,
    containerHeight: h,
    rail: null as EgSplitPageRail | null,
  };

  /** 沿 axis 切分：辅视图在前（前缘 / 上），主视图在后。 */
  const splitSizes = (axis: EgSplitPageAxis, widthMode: EgSplitPageAuxiliaryWidth | 'fold') => {
    const lead = axis === 'horizontal' ? leadingInset : applied.top;
    const trail = axis === 'horizontal' ? trailingInset : applied.bottom;
    const length = axis === 'horizontal' ? w : h;
    if (widthMode === 'fold') {
      /** 半折以折痕（容器物理中线）对称：两栏外框各半，安全区 / 控制栏在各半内让位。 */
      const half = axis === 'horizontal' ? (fold.fullLength - gap) / 2 : (length - gap) / 2;
      const auxOuter = snap(half - (axis === 'horizontal' ? fold.leadRail : 0));
      const primaryOuter = snap(length - gap - auxOuter);
      return { lead, trail, aux: snap(auxOuter - lead), primary: snap(primaryOuter - trail) };
    }
    const available = Math.max(0, length - lead - trail - gap);
    const aux = snap(
      widthMode === 'half'
        ? available / 2
        : widthMode === 'custom'
          ? (available * clamp(auxiliaryWidthPercent, 0, 100)) / 100
          : resolveEgSplitPageStandardAuxiliaryWidth(available, {
              min: auxiliaryMinWidth,
              ideal: auxiliaryIdealWidth,
              max: auxiliaryMaxWidth,
              maxRatio: auxiliaryMaxRatio,
            }),
    );
    return { lead, trail, aux, primary: snap(available - aux) };
  };

  const fits = (axis: EgSplitPageAxis) => {
    const { primary } = splitSizes(axis, auxiliaryWidth);
    if (primary < primaryMinWidth) return false;
    return axis === 'horizontal'
      ? w >= expandedMinWidth && (!requireLandscape || w > h)
      : h >= expandedMinWidth && h > w;
  };

  const buildSplit = (
    axis: EgSplitPageAxis,
    widthMode: EgSplitPageAuxiliaryWidth | 'fold',
  ): EgSplitPageResolvedLayout => {
    const { lead, trail, aux, primary } = splitSizes(axis, widthMode);
    if (axis === 'horizontal') {
      const side = (l: number, t: number): EgSplitPageInsets => ({
        top: applied.top,
        bottom: applied.bottom,
        left: isRTL ? t : l,
        right: isRTL ? l : t,
      });
      return {
        ...base,
        mode: 'split',
        axis,
        centerGap: gap,
        auxiliary: {
          ...fullFrame,
          width: snap(lead + aux),
          contentWidth: aux,
          appliedInsets: side(lead, 0),
        },
        primary: {
          ...fullFrame,
          width: snap(trail + primary),
          contentWidth: primary,
          appliedInsets: side(0, trail),
        },
        overlay: null,
      };
    }
    return {
      ...base,
      mode: 'split',
      axis,
      centerGap: gap,
      auxiliary: {
        ...fullFrame,
        height: snap(lead + aux),
        contentHeight: aux,
        appliedInsets: { ...applied, bottom: 0 },
        contentInsets: { ...contentInsets, bottom: 0 },
      },
      primary: {
        ...fullFrame,
        height: snap(trail + primary),
        contentHeight: primary,
        appliedInsets: { ...applied, top: 0 },
        contentInsets: { ...contentInsets, top: 0 },
      },
      overlay: null,
    };
  };

  const single = (): EgSplitPageResolvedLayout => ({
    ...base,
    mode: 'single',
    centerGap: 0,
    auxiliary: fullFrame,
    primary: fullFrame,
    overlay: null,
  });

  if (layout === 'single') return single();

  /** 半折：折痕沿短边 — 横持左右、竖持上下，各占一半（HIG：Notes 栏宽随折叠变为等宽）。 */
  if (halfOpened) return buildSplit(w >= h ? 'horizontal' : 'vertical', 'fold');

  if (arrangement === 'overlay' && layout === 'automatic') {
    const sideL = chromeInsets.left;
    const sideR = chromeInsets.right;
    const availW = Math.max(0, w - sideL - sideR - 2 * sheetsInset);
    const width = snap(Math.min(overlayMaxWidth, availW));
    const height = snap(Math.min(h * overlayHeightRatio, h - chromeInsets.top - sheetsInset));
    const floating: EgSplitPagePaneFrame = {
      width,
      height,
      contentWidth: width,
      contentHeight: height,
      appliedInsets: EG_SPLIT_PAGE_ZERO_INSETS,
      contentInsets: { top: 0, bottom: chromeInsets.bottom, left: 0, right: 0 },
    };
    return {
      ...base,
      mode: 'overlay',
      centerGap: 0,
      auxiliary: overlayPane === 'auxiliary' ? floating : fullFrame,
      primary: overlayPane === 'primary' ? floating : fullFrame,
      overlay: {
        pane: overlayPane,
        collapsed: overlayCollapsed,
        left: snap(sideL + sheetsInset + (availW - width) / 2),
        bottom: 0,
        width,
        height,
        radius: sheetsFloatingRadius,
      },
    };
  }

  const allowed: EgSplitPageAxis[] = splitAxes === 'both' ? ['horizontal', 'vertical'] : [splitAxes];
  const preferred: EgSplitPageAxis = w >= h ? 'horizontal' : 'vertical';
  const order = [preferred, preferred === 'horizontal' ? 'vertical' : 'horizontal'].filter((axis) =>
    allowed.includes(axis as EgSplitPageAxis),
  ) as EgSplitPageAxis[];

  if (layout === 'split') return buildSplit(order[0] ?? 'horizontal', auxiliaryWidth);
  const axis = order.find(fits);
  return axis ? buildSplit(axis, auxiliaryWidth) : single();
}
