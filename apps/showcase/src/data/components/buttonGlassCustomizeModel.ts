import mobileTheme from '@eds/mobile-tokens/theme';
import type { ViewStyle } from 'react-native';

import type { DocCustomizeControl } from './types.js';

const spacing = mobileTheme.spacing;

/** Icon 圆钮标准边长 · `spacing-10` + `spacing-1` = 44。 */
export const BUTTON_GLASS_ICON_STANDARD_PX =
  (spacing['spacing-10'] as number) + (spacing['spacing-1'] as number);

export const BUTTON_GLASS_SIZE_MODE_STANDARD = 'standard';
export const BUTTON_GLASS_SIZE_MODE_CUSTOM = 'custom';

export const buttonGlassSizeModeOptions = [
  { value: BUTTON_GLASS_SIZE_MODE_STANDARD, label: '标准' },
  { value: BUTTON_GLASS_SIZE_MODE_CUSTOM, label: '自定义' },
] as const;

export function isButtonGlassIconKind(state: Record<string, unknown>): boolean {
  return state.kind === 'icon';
}

export function isButtonGlassSizeCustom(state: Record<string, unknown>): boolean {
  return isButtonGlassIconKind(state) && state.sizeMode === BUTTON_GLASS_SIZE_MODE_CUSTOM;
}

/** 圆形图标 · 自定义边长（等比宽高）→ `style`。 */
export function resolveShowcaseGlassCapsuleCustomStyle(
  state: Record<string, unknown>,
): ViewStyle | undefined {
  if (!isButtonGlassSizeCustom(state)) {
    return undefined;
  }
  const side = parsePositivePx(state.customSize, BUTTON_GLASS_ICON_STANDARD_PX);
  return { width: side, height: side };
}

export function buttonGlassIconPreviewRemountSuffix(state: Record<string, unknown>): string {
  return [
    String(state.kind ?? 'text'),
    String(state.sizeMode ?? BUTTON_GLASS_SIZE_MODE_STANDARD),
    String(state.customSize ?? ''),
    String(state.iconCount ?? '1'),
    String(state.icon ?? ''),
  ].join('-');
}

function parsePositivePx(raw: unknown, fallback: number): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return raw;
  }
  const n = Number.parseInt(String(raw ?? ''), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export const buttonGlassIconSizeCustomizeDefaults = {
  sizeMode: BUTTON_GLASS_SIZE_MODE_STANDARD,
  customSize: String(BUTTON_GLASS_ICON_STANDARD_PX),
};

/** 仅 `kind="icon"` · 文本胶囊仍用 `size` lg–xs。 */
export const buttonGlassIconSizeCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'sizeMode',
    label: '尺寸',
    options: [...buttonGlassSizeModeOptions],
    visibleWhen: isButtonGlassIconKind,
  },
  {
    kind: 'text',
    key: 'customSize',
    label: '值',
    placeholder: String(BUTTON_GLASS_ICON_STANDARD_PX),
    visibleWhen: isButtonGlassSizeCustom,
  },
];