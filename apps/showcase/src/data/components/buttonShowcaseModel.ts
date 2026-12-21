import { SHOWCASE_SIZE_OPTIONS_LG_TO_XS } from './showcaseSizeOptions.js';

export type ButtonShowcaseTone = 'brand' | 'decor' | 'danger' | 'subtle' | 'option';

export function isButtonShowcaseSubtleTone(tone: string): boolean {
  return tone === 'subtle' || tone === 'option';
}
export type ButtonShowcaseFigmaType = 'primary' | 'secondary' | 'tertiary';
export type ButtonShowcaseVariant = 'solid' | 'outline' | 'text';
export type ButtonShowcaseWidth = 'hug' | 'fill';
export type ButtonOptionLabelStyle = 'standard' | 'brand' | 'decor' | 'danger';

export const BUTTON_SHOWCASE_TONES = [
  { value: 'brand', label: '品牌' },
  { value: 'decor', label: '装饰' },
  { value: 'danger', label: '危险' },
  { value: 'subtle', label: '浅' },
  { value: 'option', label: '边框' },
] as const;

/** EgLink Customize — option 展示为「标准」。 */
export const LINK_BUTTON_SHOWCASE_TONES = [
  { value: 'brand', label: '品牌' },
  { value: 'decor', label: '装饰' },
  { value: 'danger', label: '危险' },
  { value: 'option', label: '标准' },
] as const;

export const BUTTON_SHOWCASE_VARIANTS = [
  { value: 'solid', label: '实心' },
  { value: 'outline', label: '描边' },
  { value: 'text', label: '文字' },
] as const;

const SCENE_OUTLINE_TONES = new Set(['brand', 'decor', 'danger']);

/** 风格选项文案随色调变化（品牌/装饰/危险 · outline→浅）。 */
export function resolveButtonShowcaseVariantOptions(tone: string) {
  const showShallowOutline = SCENE_OUTLINE_TONES.has(tone);
  return [
    { value: 'solid', label: '实心' },
    { value: 'outline', label: showShallowOutline ? '浅' : '描边' },
    { value: 'text', label: '文字' },
  ] as const;
}

/** EgOptionButton 边框态 · 仅文案色。 */
export const BUTTON_OPTION_LABEL_STYLES = [
  { value: 'standard', label: '标准' },
  { value: 'brand', label: '品牌' },
  { value: 'decor', label: '装饰' },
  { value: 'danger', label: '危险' },
] as const;

export const BUTTON_SHOWCASE_WIDTHS = [
  { value: 'hug', label: '自适应' },
  { value: 'fill', label: '充满' },
] as const;

export const BUTTON_SHOWCASE_SIZES = [...SHOWCASE_SIZE_OPTIONS_LG_TO_XS];

export const buttonShowcaseDefaults = {
  tone: 'brand' as ButtonShowcaseTone,
  variant: 'solid' as ButtonShowcaseVariant,
  width: 'hug' as ButtonShowcaseWidth,
  size: 'lg',
  label: '按钮',
  disabled: false,
  loading: false,
  active: false,
  labelStyle: 'standard' as ButtonOptionLabelStyle,
};

const EXPORT_BY_TONE: Record<ButtonShowcaseTone, string> = {
  brand: 'EgBrandButton',
  decor: 'EgDecorButton',
  danger: 'EgDangerButton',
  subtle: 'EgOptionButton',
  option: 'EgOptionButton',
};

export function buttonShowcaseExportForTone(tone: string): string {
  const key = tone as ButtonShowcaseTone;
  return EXPORT_BY_TONE[key] ?? EXPORT_BY_TONE.brand;
}

/** Desktop `variant` → Mobile Figma Type（primary=solid · secondary=outline · tertiary=text）。 */
export function buttonShowcaseVariantToFigmaType(variant: string): ButtonShowcaseFigmaType {
  if (variant === 'outline') return 'secondary';
  if (variant === 'text') return 'tertiary';
  return 'primary';
}

export function buttonShowcaseWidthStyle(width: string): { alignSelf: 'stretch'; width: '100%' } | undefined {
  return width === 'fill' ? { alignSelf: 'stretch', width: '100%' } : undefined;
}
