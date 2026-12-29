import type { TextStyle, ViewStyle } from 'react-native';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../../theme/index.js';
import { dropdownHeight, fieldPaddingHorizontal, inputHeight } from '../../../shared/controlMetrics.js';
import { resolveColor } from '../../../shared/resolveColor.js';
import { disabledOpacity } from '../../../shared/themeScalars.js';
import { fieldTypography, searchFieldTypography } from '../../../shared/typographyStyles.js';
import type { ControlSize, FieldEvent } from '../../../shared/types.js';

export type FieldKind = 'input' | 'search' | 'textarea' | 'dropdown' | 'menu';

export type FieldVisualState = {
  kind: FieldKind;
  size: ControlSize;
  mode: ThemeMode;
  event?: FieldEvent;
  disabled?: boolean;
  pressed?: boolean;
  focused?: boolean;
  multiline?: boolean;
  /** 浅底 · 默认 true；false → `material-hide`（文本域 Showcase / 业务）。 */
  showBackground?: boolean;
  /** 仅 Input · 默认圆形 `radius-full`；`square` 用现有圆角。 */
  shape?: 'round' | 'square';
};

const spacing = mobileTheme.spacing;

function fieldCaretColor(mode: ThemeMode): string {
  return resolveColor(getThemeColors(mode), 'text-brand');
}

function fieldSurfaceColor(
  colors: ReturnType<typeof getThemeColors>,
  token: string,
  showBackground: boolean,
): string {
  return resolveColor(colors, showBackground ? token : 'material-hide');
}

function fieldRadius(kind: FieldKind, size: ControlSize, shape?: 'round' | 'square'): number {
  if (kind === 'search') return spacing['radius-full'] as number;
  if (kind === 'input' && shape !== 'square') return spacing['radius-full'] as number;
  if (size === 'lg' || size === 'xl') return spacing['radius-sm'] as number;
  return spacing['radius-xs'] as number;
}

function fieldMinHeight(state: FieldVisualState): number {
  if (state.kind === 'textarea') {
    return (spacing['spacing-12'] as number) * 2;
  }
  if (state.kind === 'search') {
    return inputHeight('md');
  }
  return state.multiline ? inputHeight(state.size) * 2 : inputHeight(state.size);
}

export function createFieldStyles(state: FieldVisualState): {
  container: ViewStyle;
  input: TextStyle;
  placeholderColor: string;
  centerContent: boolean;
  caretColor: string;
} {
  const colors = getThemeColors(state.mode);
  const showBackground = state.showBackground !== false;
  const caretColor = fieldCaretColor(state.mode);
  const caretWidth = 2;
  const height = fieldMinHeight(state);
  const typography =
    state.kind === 'search' ? searchFieldTypography(state.size) : fieldTypography(state.size);
  const event = state.disabled
    ? 'disable'
    : (state.event ?? (state.focused ? 'entering' : state.pressed ? 'tap' : 'default'));

  const centerContent = false;

  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: state.multiline || state.kind === 'textarea' ? 'flex-start' : 'center',
    justifyContent: centerContent ? 'center' : undefined,
    minHeight: height,
    maxHeight: state.multiline || state.kind === 'textarea' ? undefined : height,
    width: '100%',
    alignSelf: 'stretch',
    paddingHorizontal: fieldPaddingHorizontal(state.size),
    paddingVertical:
      state.multiline || state.kind === 'textarea'
        ? (spacing['spacing-2'] as number)
        : undefined,
    borderRadius: fieldRadius(state.kind, state.size, state.shape),
    borderWidth: spacing['stroke-md'] as number,
    borderColor: 'transparent',
    gap: state.kind === 'search' ? (spacing['spacing-2'] as number) : (spacing['spacing-3'] as number),
    opacity:
      state.disabled && state.kind !== 'input' && state.kind !== 'textarea'
        ? disabledOpacity()
        : 1,
  };

  const input: TextStyle = {
    flex: centerContent ? undefined : 1,
    ...typography,
    padding: 0,
    margin: 0,
    textAlignVertical: state.multiline || state.kind === 'textarea' ? 'top' : 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    outlineStyle: 'none',
    outlineWidth: 0,
    caretColor,
    cursorColor: caretColor,
    selectionColor: caretColor,
    caretWidth,
  };

  let placeholderColor = resolveColor(colors, 'text-base-tertiary');

  switch (event) {
    case 'tap':
      container.backgroundColor =
        state.kind === 'search'
          ? fieldSurfaceColor(colors, 'material-card-moderate', showBackground)
          : fieldSurfaceColor(colors, 'event-tap', showBackground);
      input.color = resolveColor(colors, 'text-base-quaternary');
      placeholderColor = resolveColor(colors, 'text-base-quaternary');
      break;
    case 'entering':
      container.backgroundColor = fieldSurfaceColor(colors, 'material-card-moderate', showBackground);
      input.color = resolveColor(colors, 'text-base-primary');
      break;
    case 'done':
    case 'echo':
      container.backgroundColor = fieldSurfaceColor(colors, 'material-card-moderate', showBackground);
      input.color = resolveColor(colors, 'text-base-primary');
      break;
    case 'disable':
      container.backgroundColor = fieldSurfaceColor(colors, 'material-card-moderate', showBackground);
      if (state.kind === 'input') {
        const disableText = resolveColor(colors, 'status-disable-base');
        input.color = disableText;
        placeholderColor = disableText;
      } else {
        input.color = resolveColor(colors, 'text-base-quaternary');
        placeholderColor = resolveColor(colors, 'text-base-quaternary');
      }
      break;
    default:
      container.backgroundColor = fieldSurfaceColor(colors, 'material-card-moderate', showBackground);
      input.color = resolveColor(colors, 'text-base-primary');
      break;
  }

  if (state.kind === 'dropdown' || state.kind === 'menu') {
    container.minHeight = dropdownHeight(state.size);
    container.maxHeight = dropdownHeight(state.size);
  }

  return { container, input, placeholderColor, centerContent, caretColor };
}

/** 单行 `TextInput` · 去掉 `lineHeight`，避免已输入文字相对占位符下移（对齐 Search）。 */
export function singleLineFieldEntryStyle(input: TextStyle): TextStyle {
  const next: TextStyle = {
    ...input,
    padding: 0,
    margin: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
    alignSelf: 'center',
  };
  delete next.lineHeight;
  return next;
}

export function chevronColor(mode: ThemeMode): string {
  return resolveColor(getThemeColors(mode), 'text-base-secondary');
}

export function searchIconColor(mode: ThemeMode, event: FieldEvent = 'default'): string {
  const colors = getThemeColors(mode);
  return event === 'default'
    ? resolveColor(colors, 'text-base-secondary')
    : resolveColor(colors, 'text-base-primary');
}
