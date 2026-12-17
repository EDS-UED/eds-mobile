import type {
  EgSplitPageArrangement,
  EgSplitPageAuxiliaryWidth,
  EgSplitPageInsets,
  EgSplitPageLayout,
  EgSplitPageNavBarActionPlacement,
  EgSplitPageNavBarTitleAlign,
  EgSplitPageNavBarTitleSize,
  EgSplitPagePane,
  EgSplitPagePosture,
  EgSplitPageSplitAxes,
} from '@eds/mobile-components';
import { EG_SPLIT_PAGE_AUXILIARY_CUSTOM_PERCENT } from '@eds/mobile-components';

import type { DocCustomizeControl } from './types';

/** Showcase 模拟设备（逻辑尺寸 pt / dp）— 手机画布不足 840，按比例缩放演示。 */
export const SPLIT_PAGE_PREVIEW_DEVICES = {
  'duo-inner': { label: 'iPhone Duo 内屏 · 横向', width: 890, height: 626 },
  'duo-inner-portrait': { label: 'iPhone Duo 内屏 · 竖向', width: 626, height: 890 },
  'fold-open-landscape': { label: 'Android 折叠屏展开 · 横向', width: 841, height: 701 },
  'fold-open-portrait': { label: 'Android 折叠屏展开 · 竖向', width: 701, height: 841 },
  tablet: { label: '平板 · 横向', width: 1024, height: 768 },
  phone: { label: '手机 / Duo 外屏', width: 393, height: 852 },
} as const;

export type SplitPagePreviewDevice = keyof typeof SPLIT_PAGE_PREVIEW_DEVICES;

/** 模拟系统控制区（侧栏 Tab / 工具条）宽度 — 演示数据，组件实取 safe area。 */
export const SPLIT_PAGE_PREVIEW_CONTROL_WIDTH = 64;

export type SplitPagePreviewControlSide = 'trailing' | 'leading' | 'none';

export const splitPageCustomizeDefaults: Record<string, unknown> = {
  mode: 'light',
  splitDevice: 'duo-inner',
  splitControlSide: 'trailing',
  arrangement: 'split',
  posture: 'flat',
  splitAxes: 'horizontal',
  overlayPane: 'primary',
  overlayCollapsed: false,
  overlayHeightRatio: '0.5',
  layout: 'automatic',
  auxiliaryWidth: 'standard',
  auxiliaryWidthPercent: String(EG_SPLIT_PAGE_AUXILIARY_CUSTOM_PERCENT),
  requireLandscape: true,
  expandedMinWidth: '840',
  background: 'box-page',
  auxiliaryBackground: true,
  primaryBackground: false,
  showDivider: false,
  centerGap: '0',
  auxiliaryNavBar: 'pinned',
  primaryNavBar: 'auto',
  navTitleAlign: 'leading',
  auxiliaryNavTitleSize: 'title',
  primaryNavTitleSize: 'display',
  navActionPlacement: 'toolbar',
};

/** 演示顶栏 — `auto` 不传 `pinned`（组件默认）· `scroll` 不常驻 · `pinned` 常驻 · `hidden` 隐藏。 */
export type SplitPageDemoNavBarMode = 'auto' | 'scroll' | 'pinned' | 'hidden';
const NAV_BAR_MODES: SplitPageDemoNavBarMode[] = ['auto', 'scroll', 'pinned', 'hidden'];
const NAV_BAR_MODE_OPTIONS = [
  { value: 'scroll', label: '开启不常驻（随页面滚动）' },
  { value: 'pinned', label: '开启并常驻（滚动时置顶）' },
  { value: 'hidden', label: '隐藏' },
];
const PRIMARY_NAV_BAR_MODE_OPTIONS = [
  { value: 'auto', label: '跟随布局（单列常驻 · 分栏 / 叠放不常驻）' },
  ...NAV_BAR_MODE_OPTIONS,
];
const TITLE_SIZE_OPTIONS = [
  { value: 'title', label: 'Title 21' },
  { value: 'headline', label: 'Headline 26' },
  { value: 'display', label: 'Display 32' },
];

export const splitPageCustomizeControls: DocCustomizeControl[] = [
  { kind: 'heading', key: 'splitPreviewHeading', label: '预览环境' },
  {
    kind: 'select',
    key: 'splitDevice',
    label: '设备',
    options: Object.entries(SPLIT_PAGE_PREVIEW_DEVICES).map(([value, device]) => ({
      value,
      label: `${device.label} ${device.width}×${device.height}`,
    })),
  },
  {
    kind: 'select',
    key: 'splitControlSide',
    label: '系统安全区（横向时决定侧边控制栏所在边）',
    options: [
      { value: 'trailing', label: '后缘（右）' },
      { value: 'leading', label: '前缘（左 · 分屏左侧 App）' },
      { value: 'none', label: '无（控制栏取最小宽 · 后缘）' },
    ],
  },
  { kind: 'heading', key: 'splitArrangementHeading', label: '排列 · 姿态' },
  {
    kind: 'select',
    key: 'arrangement',
    label: '排列',
    row: 5,
    options: [
      { value: 'split', label: '分栏' },
      { value: 'overlay', label: '叠放' },
    ],
  },
  {
    kind: 'select',
    key: 'posture',
    label: '设备姿态',
    row: 5,
    options: [
      { value: 'flat', label: '展平' },
      { value: 'halfOpened', label: '半折' },
    ],
  },
  {
    kind: 'select',
    key: 'splitAxes',
    label: '分栏方向',
    visibleWhen: (state) => state.arrangement !== 'overlay' && state.posture !== 'halfOpened',
    options: [
      { value: 'horizontal', label: '仅左右' },
      { value: 'vertical', label: '仅上下' },
      { value: 'both', label: '随宽高（宽左右 · 高上下）' },
    ],
  },
  {
    kind: 'select',
    key: 'overlayPane',
    label: '浮层栏',
    row: 6,
    visibleWhen: (state) => state.arrangement === 'overlay' && state.posture !== 'halfOpened',
    options: [
      { value: 'primary', label: '主视图' },
      { value: 'auxiliary', label: '辅视图' },
    ],
  },
  {
    kind: 'select',
    key: 'overlayHeightRatio',
    label: '浮层高度',
    row: 6,
    visibleWhen: (state) => state.arrangement === 'overlay' && state.posture !== 'halfOpened',
    options: [
      { value: '0.4', label: '40%' },
      { value: '0.5', label: '50%' },
      { value: '0.6', label: '60%' },
    ],
  },
  {
    kind: 'boolean',
    key: 'overlayCollapsed',
    label: '收起浮层',
    visibleWhen: (state) => state.arrangement === 'overlay' && state.posture !== 'halfOpened',
  },
  { kind: 'heading', key: 'splitLayoutHeading', label: '布局' },
  {
    kind: 'select',
    key: 'layout',
    label: '布局',
    options: [
      { value: 'automatic', label: '自动（断点）' },
      { value: 'split', label: '强制并排' },
      { value: 'single', label: '强制单列' },
    ],
  },
  {
    kind: 'select',
    key: 'expandedMinWidth',
    label: '并排断点',
    row: 1,
    visibleWhen: (state) => state.layout === 'automatic',
    options: [
      { value: '840', label: '≥ 840（Expanded）' },
      { value: '1024', label: '≥ 1024（仅平板）' },
    ],
  },
  {
    kind: 'boolean',
    key: 'requireLandscape',
    label: '仅横向并排',
    row: 1,
    visibleWhen: (state) => state.layout === 'automatic',
  },
  { kind: 'heading', key: 'splitAuxiliaryHeading', label: '辅视图' },
  {
    kind: 'select',
    key: 'auxiliaryWidth',
    label: '辅视图宽度',
    options: [
      { value: 'standard', label: '标准（240–440 · ≤ 36%）' },
      { value: 'half', label: '50% 平分' },
      { value: 'custom', label: '自定义（百分比）' },
    ],
  },
  {
    kind: 'text',
    key: 'auxiliaryWidthPercent',
    label: '辅视图占比（%）',
    placeholder: String(EG_SPLIT_PAGE_AUXILIARY_CUSTOM_PERCENT),
    visibleWhen: (state) => state.auxiliaryWidth === 'custom',
  },
  { kind: 'heading', key: 'splitBackgroundHeading', label: '背景' },
  {
    kind: 'select',
    key: 'background',
    label: '主背景（贯穿全屏 · 含侧边控制栏）',
    options: [
      { value: 'box-page', label: 'box-page（默认）' },
      { value: 'custom', label: '自定义（渐变示意）' },
    ],
  },
  { kind: 'boolean', key: 'auxiliaryBackground', label: '辅视图背景 · box-page-card', row: 2 },
  { kind: 'boolean', key: 'primaryBackground', label: '主视图背景 · box-page-card', row: 2 },
  { kind: 'heading', key: 'splitNavBarHeading', label: '顶栏 · EgNavBar' },
  {
    kind: 'select',
    key: 'auxiliaryNavBar',
    label: '辅视图顶栏',
    options: NAV_BAR_MODE_OPTIONS,
  },
  {
    kind: 'select',
    key: 'auxiliaryNavTitleSize',
    label: '辅视图标题字号（分栏 · 单列恒 Title）',
    options: TITLE_SIZE_OPTIONS,
  },
  {
    kind: 'select',
    key: 'primaryNavBar',
    label: '主视图顶栏',
    options: PRIMARY_NAV_BAR_MODE_OPTIONS,
  },
  {
    kind: 'select',
    key: 'primaryNavTitleSize',
    label: '主视图标题字号（分栏 · 单列恒 Title）',
    options: TITLE_SIZE_OPTIONS,
  },
  {
    kind: 'select',
    key: 'navTitleAlign',
    label: '标题位置',
    options: [
      { value: 'leading', label: '左' },
      { value: 'center', label: '中' },
      { value: 'trailing', label: '右' },
      { value: 'none', label: '空' },
    ],
  },
  {
    kind: 'select',
    key: 'navActionPlacement',
    label: '其他按钮位置（返回 / 关闭恒在工具栏）',
    options: [
      { value: 'toolbar', label: '工具栏（默认）' },
      { value: 'leading', label: '顶栏 · 左' },
      { value: 'center', label: '顶栏 · 中' },
      { value: 'trailing', label: '顶栏 · 右' },
    ],
  },
  { kind: 'heading', key: 'splitSeamHeading', label: '分栏缝' },
  { kind: 'boolean', key: 'showDivider', label: '分割线', row: 3 },
  {
    kind: 'select',
    key: 'centerGap',
    label: '折痕避让',
    row: 3,
    options: [
      { value: '0', label: '无' },
      { value: '24', label: '24' },
    ],
  },
];

export function splitPagePreviewDeviceOf(props: Record<string, unknown>): SplitPagePreviewDevice {
  const value = props.splitDevice;
  return typeof value === 'string' && value in SPLIT_PAGE_PREVIEW_DEVICES
    ? (value as SplitPagePreviewDevice)
    : 'duo-inner';
}

export function splitPagePreviewControlSideOf(props: Record<string, unknown>): SplitPagePreviewControlSide {
  const value = props.splitControlSide;
  return value === 'leading' || value === 'none' ? value : 'trailing';
}

export function splitPagePreviewSafeAreaInsets(side: SplitPagePreviewControlSide): EgSplitPageInsets {
  return {
    top: 0,
    bottom: 0,
    left: side === 'leading' ? SPLIT_PAGE_PREVIEW_CONTROL_WIDTH : 0,
    right: side === 'trailing' ? SPLIT_PAGE_PREVIEW_CONTROL_WIDTH : 0,
  };
}

const SPLIT_PAGE_DEMO_KEYS = [
  'mode',
  'arrangement',
  'posture',
  'splitAxes',
  'overlayPane',
  'overlayCollapsed',
  'overlayHeightRatio',
  'layout',
  'auxiliaryWidth',
  'auxiliaryWidthPercent',
  'requireLandscape',
  'expandedMinWidth',
  'background',
  'auxiliaryBackground',
  'primaryBackground',
  'showDivider',
  'centerGap',
  'auxiliaryNavBar',
  'primaryNavBar',
  'navTitleAlign',
  'auxiliaryNavTitleSize',
  'primaryNavTitleSize',
  'navActionPlacement',
] as const;

const TITLE_ALIGNS: EgSplitPageNavBarTitleAlign[] = ['leading', 'center', 'trailing', 'none'];
const TITLE_SIZES: EgSplitPageNavBarTitleSize[] = ['title', 'headline', 'display'];
const ACTION_PLACEMENTS: EgSplitPageNavBarActionPlacement[] = ['toolbar', 'leading', 'center', 'trailing'];

function pick<T extends string>(value: unknown, options: T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

/** 演示顶栏配置 → `EgSplitPageNavBar` 字段（开关 · 标题位置 / 字号 · 其他按钮位置）。 */
export function splitPageDemoNavBarsOf(state: Record<string, unknown>) {
  return {
    auxiliaryNavBar: pick(state.auxiliaryNavBar, NAV_BAR_MODES, 'pinned'),
    primaryNavBar: pick(state.primaryNavBar, NAV_BAR_MODES, 'auto'),
    titleAlign: pick(state.navTitleAlign, TITLE_ALIGNS, 'leading'),
    auxiliaryTitleSize: pick(state.auxiliaryNavTitleSize, TITLE_SIZES, 'title'),
    primaryTitleSize: pick(state.primaryNavTitleSize, TITLE_SIZES, 'display'),
    actionPlacement: pick(state.navActionPlacement, ACTION_PLACEMENTS, 'toolbar'),
  };
}

/** 全屏预览 — 定制态 → Expo Router query（布尔 `1` / `0`）。 */
export function buildSplitPageDemoParams(state: Record<string, unknown>): Record<string, string> {
  const params: Record<string, string> = {};
  for (const key of SPLIT_PAGE_DEMO_KEYS) {
    const value = state[key];
    if (value === undefined || value === null || value === '') continue;
    params[key] = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
  }
  return params;
}

/** 全屏预览 — query → 定制态。 */
export function parseSplitPageDemoParams(params: Record<string, string | string[] | undefined>): Record<string, unknown> {
  const state: Record<string, unknown> = { ...splitPageCustomizeDefaults };
  for (const key of SPLIT_PAGE_DEMO_KEYS) {
    const raw = params[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value === undefined) continue;
    state[key] = typeof splitPageCustomizeDefaults[key] === 'boolean' ? value === '1' : value;
  }
  return state;
}

/** Customize 态 → EgSplitPage props（数值档由字符串选项还原）。 */
export function splitPagePropsFromCustomize(props: Record<string, unknown>) {
  const layout: EgSplitPageLayout =
    props.layout === 'split' || props.layout === 'single' ? props.layout : 'automatic';
  const auxiliaryWidth: EgSplitPageAuxiliaryWidth =
    props.auxiliaryWidth === 'half' || props.auxiliaryWidth === 'custom' ? props.auxiliaryWidth : 'standard';
  const percent = Number(props.auxiliaryWidthPercent);
  const auxiliaryWidthPercent =
    Number.isFinite(percent) && String(props.auxiliaryWidthPercent ?? '').trim() !== ''
      ? Math.min(Math.max(percent, 0), 100)
      : EG_SPLIT_PAGE_AUXILIARY_CUSTOM_PERCENT;
  const arrangement: EgSplitPageArrangement = props.arrangement === 'overlay' ? 'overlay' : 'split';
  const posture: EgSplitPagePosture = props.posture === 'halfOpened' ? 'halfOpened' : 'flat';
  const splitAxes: EgSplitPageSplitAxes =
    props.splitAxes === 'vertical' || props.splitAxes === 'both' ? props.splitAxes : 'horizontal';
  const overlayPane: EgSplitPagePane = props.overlayPane === 'auxiliary' ? 'auxiliary' : 'primary';
  return {
    arrangement,
    posture,
    splitAxes,
    overlayPane,
    overlayCollapsed: props.overlayCollapsed === true,
    overlayHeightRatio: Number(props.overlayHeightRatio ?? 0.5) || 0.5,
    layout,
    auxiliaryWidth,
    auxiliaryWidthPercent,
    requireLandscape: props.requireLandscape !== false,
    expandedMinWidth: Number(props.expandedMinWidth ?? 840) || 840,
    customBackground: props.background === 'custom',
    auxiliaryBackground: props.auxiliaryBackground !== false,
    primaryBackground: props.primaryBackground === true,
    showDivider: props.showDivider === true,
    centerGap: Number(props.centerGap ?? 0) || 0,
  };
}
