import {
  EG_PAGE_CONTENT_PADDING_TOP_PRESETS,
  resolveEgPageContentPaddingTopFromPreset,
  type EgPageContentPaddingTopPreset,
} from '@eds/mobile-components';

import type { DocCustomizeControl } from './types.js';

import { SHOWCASE_PAGE_PADDING_PRESET_SIZE_OPTIONS } from './showcaseSizeOptions.js';

/** RN 页面栈 `screenOptions` · `@eds/mobile-components` export（实现 `EgEdsAnimaPage`）。 */
export const PAGE_MOTION_SCREEN_OPTIONS = 'egPageScreenOptions';

export const PAGE_BODY_CONTENT_PADDING_TOP_PRESET_OPTIONS: {
  value: EgPageContentPaddingTopPreset | 'custom';
  label: string;
}[] = [
  ...SHOWCASE_PAGE_PADDING_PRESET_SIZE_OPTIONS,
  { value: 'custom', label: '自定义' },
];

export const pageMotionCustomizeDefaults = {
  pageHorizontal: true,
  pageHorizontalReverse: false,
  pageVertical: false,
  pageDragDismiss: true,
  pageContentWave: false,
  pageScrollIndicator: false,
};

export const pageBodyCustomizeDefaults = {
  mode: 'light',
  contentPaddingTopPreset: 'lg' as EgPageContentPaddingTopPreset | 'custom',
  contentPaddingTopCustom: '12',
  ...pageMotionCustomizeDefaults,
};

const pageMotionCustomizeControls: DocCustomizeControl[] = [
  { kind: 'heading', key: 'pageDirectionHeading', label: `${PAGE_MOTION_SCREEN_OPTIONS} · direction` },
  {
    kind: 'boolean',
    key: 'pageHorizontal',
    label: '左右',
    exclusiveKeys: ['pageHorizontalReverse', 'pageVertical'],
  },
  {
    kind: 'boolean',
    key: 'pageHorizontalReverse',
    label: '右左',
    exclusiveKeys: ['pageHorizontal', 'pageVertical'],
  },
  {
    kind: 'boolean',
    key: 'pageVertical',
    label: '上下',
    exclusiveKeys: ['pageHorizontal', 'pageHorizontalReverse'],
  },
  { kind: 'heading', key: 'pageGestureHeading', label: `${PAGE_MOTION_SCREEN_OPTIONS} · dragDismiss` },
  { kind: 'boolean', key: 'pageDragDismiss', label: '拖拽关闭' },
  { kind: 'boolean', key: 'pageContentWave', label: '内容波浪' },
  { kind: 'boolean', key: 'pageScrollIndicator', label: '滚动条' },
];

export function pageDirectionOf(
  state: Record<string, unknown>,
): 'horizontal' | 'horizontal-reverse' | 'vertical' {
  if (state.pageVertical) return 'vertical';
  return state.pageHorizontalReverse ? 'horizontal-reverse' : 'horizontal';
}

export const pageBodyCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'contentPaddingTopPreset',
    label: '顶边距',
    options: PAGE_BODY_CONTENT_PADDING_TOP_PRESET_OPTIONS.map(({ value, label }) => ({
      value,
      label,
    })),
  },
  {
    kind: 'text',
    key: 'contentPaddingTopCustom',
    label: '顶边距（px）',
    placeholder: '12',
    visibleWhen: (state) => String(state.contentPaddingTopPreset ?? 'lg') === 'custom',
  },
  ...pageMotionCustomizeControls,
];

export function resolvePageBodyContentPaddingTop(
  state: Record<string, unknown>,
): number {
  const preset = String(state.contentPaddingTopPreset ?? 'lg') as
    | EgPageContentPaddingTopPreset
    | 'custom';
  const customRaw = state.contentPaddingTopCustom;
  const customPx =
    typeof customRaw === 'number'
      ? customRaw
      : typeof customRaw === 'string'
        ? Number(customRaw)
        : undefined;
  return resolveEgPageContentPaddingTopFromPreset(preset, customPx);
}

/** 预览 props · 仅 `contentPaddingTop` 进 `EgPage`，档位字段留在 Customize 态。 */
export function applyPageBodyPreviewProps(
  entry: { slug?: string; exportName?: string },
  merged: Record<string, unknown>,
): Record<string, unknown> {
  if (entry.slug !== 'page-body' && entry.exportName !== 'EgPage') {
    return merged;
  }
  const {
    contentPaddingTopPreset: _p,
    contentPaddingTopCustom: _c,
    pageDirectionHeading: _h1,
    pageGestureHeading: _h2,
    ...rest
  } = merged;
  return {
    ...rest,
    contentPaddingTop: resolvePageBodyContentPaddingTop(merged),
  };
}

/** 预览卡片副文案 · 与 Customize 同套 `egPageScreenOptions` 参数名。 */
export function pageMotionCustomizePreviewHint(state: Record<string, unknown>): string {
  const direction = pageDirectionOf(state);
  const dragDismiss = state.pageDragDismiss !== false;
  const contentWave = state.pageContentWave === true;
  const scrollIndicator = state.pageScrollIndicator === true;
  return `direction ${direction} · dragDismiss ${dragDismiss ? 'true' : 'false'} · contentWave ${contentWave ? 'true' : 'false'} · 滚动条 ${scrollIndicator ? '开' : '关'}`;
}

export function pageBodyCustomizeSummary(state: Record<string, unknown>): string {
  const preset = String(state.contentPaddingTopPreset ?? 'lg');
  if (preset === 'custom') {
    return `custom · ${resolvePageBodyContentPaddingTop(state)}px`;
  }
  const px = EG_PAGE_CONTENT_PADDING_TOP_PRESETS[preset as EgPageContentPaddingTopPreset];
  return `${preset} · ${px}px`;
}