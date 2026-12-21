import type { TextStyle } from 'react-native';
import { mobileTheme } from '../theme/index.js';
import { edsFontStyle } from './fontFamily.js';
import type { ControlSize, TagSize, ToggleSize } from './types.js';

const base = mobileTheme.typography.base;

type TextPreset = Pick<TextStyle, 'fontSize' | 'lineHeight'> &
  Partial<Pick<TextStyle, 'fontWeight' | 'fontFamily'>>;

function preset(sizeKey: keyof typeof base, lineKey: keyof typeof base, weightKey: keyof typeof base): TextPreset {
  return {
    fontSize: base[sizeKey] as number,
    lineHeight: base[lineKey] as number,
    ...edsFontStyle(String(base[weightKey]) as TextStyle['fontWeight']),
  };
}

const BODY_LARGE_STRONG = preset('size-body-large', 'line-height-body-large', 'weight-medium');
const BODY_MEDIUM = preset('size-body-medium', 'line-height-body-medium', 'weight-regular');
const BODY_MEDIUM_STRONG = preset('size-body-medium', 'line-height-body-medium', 'weight-medium');
const TITLE = preset('size-title', 'line-height-title', 'weight-semibold');
const HEADLINE = preset('size-headline', 'line-height-headline', 'weight-bold');
const HERO = preset('size-hero', 'line-height-hero', 'weight-bold');
const DISPLAY = preset('size-display', 'line-height-display', 'weight-bold');
const FOOTNOTE_STRONG_TYPO = preset('size-footnote', 'line-height-footnote', 'weight-medium');
const FOOTNOTE_REGULAR = preset('size-footnote', 'line-height-footnote', 'weight-regular');

/** Body Large Strong · 19 / 26 · `eds-body-large-strong-weight` → weight-medium（500）。 */
export function presetBodyLargeStrong(): TextPreset {
  return BODY_LARGE_STRONG;
}

/** Title · 21 / 28 · `typography-title` · `eds-title-weight` → weight-semibold（600）。 */
export function presetTitle(): TextPreset {
  return TITLE;
}

/** Headline · 26 / 32 · `typography-headline` · weight-bold（700）。 */
export function presetHeadline(): TextPreset {
  return HEADLINE;
}

/** Hero · 40 / 52 · `typography-hero` · weight-bold（700）。 */
export function presetHero(): TextPreset {
  return HERO;
}

/** Display · 34 / 44 · `typography-display` · weight-bold（700）。 */
export function presetDisplay(): TextPreset {
  return DISPLAY;
}

/** Footnote · 13 / 16 · 400 — Input Control 中间文案。 */
export function inputControlValueTypography(): TextPreset {
  return FOOTNOTE_REGULAR;
}

/** Footnote Strong · 13 / 16 · `typography-footnote-strong` · weight-medium（500）。 */
export function presetFootnoteStrong(): TextPreset {
  return FOOTNOTE_STRONG_TYPO;
}

const BAR = preset('size-bar', 'line-height-bar', 'weight-medium');

/** Bar · 10 / 14 · `typography-bar` · weight-medium（500）。RN 直出字号，不做 Web 2× scale。 */
export function presetBar(): TextPreset {
  return BAR;
}
const BODY_SMALL_STRONG = preset('size-body-small', 'line-height-body-small', 'weight-medium');

/** Body Medium · 17 / 24 · `typography-body-medium` · weight-regular（400）。 */
export function presetBodyMedium(): TextPreset {
  return BODY_MEDIUM;
}

/** Body Medium Strong · 17 / 24 · weight-medium（500）。 */
export function presetBodyMediumStrong(): TextPreset {
  return BODY_MEDIUM_STRONG;
}

export function presetBodySmallStrong(): TextPreset {
  return BODY_SMALL_STRONG;
}

const BODY_LARGE_HEAVY = preset('size-body-large', 'line-height-body-large', 'weight-semibold');
const BODY_MEDIUM_HEAVY = preset('size-body-medium', 'line-height-body-medium', 'weight-semibold');
const BODY_SMALL_HEAVY = preset('size-body-small', 'line-height-body-small', 'weight-semibold');

/** Body Large Heavy · 19 / 26 · `eds-body-large-heavy-weight` → weight-semibold（600）。 */
export function presetBodyLargeHeavy(): TextPreset {
  return BODY_LARGE_HEAVY;
}

/** Body Medium Heavy · 17 / 24 · `eds-body-medium-heavy-weight` → weight-semibold（600）。 */
export function presetBodyMediumHeavy(): TextPreset {
  return BODY_MEDIUM_HEAVY;
}

/** Body Small Heavy · 15 / 20 · `eds-body-small-heavy-weight` → weight-semibold（600）。 */
export function presetBodySmallHeavy(): TextPreset {
  return BODY_SMALL_HEAVY;
}
const BODY_SMALL = preset('size-body-small', 'line-height-body-small', 'weight-regular');
const FOOTNOTE_STRONG = preset('size-footnote', 'line-height-footnote', 'weight-semibold');
const DETAIL_STRONG = preset('size-detail', 'line-height-detail', 'weight-semibold');

/** XL · LG：17 / semibold（Body Medium Heavy）；MD · SM · XS：15 / semibold（Body Small Heavy）。 */
export function buttonTypography(size: ControlSize): TextPreset {
  switch (size) {
    case 'xl':
    case 'lg':
      return BODY_MEDIUM_HEAVY;
    case 'md':
    case 'sm':
    case 'xs':
    default:
      return BODY_SMALL_HEAVY;
  }
}

/** {@link buttonTypography} · `weight-semibold`（600），供 {@link EdsSansText} `weight`。 */
export function buttonLabelWeight(_size: ControlSize): TextStyle['fontWeight'] {
  return String(base['weight-semibold']) as TextStyle['fontWeight'];
}

export function fieldTypography(size: ControlSize): TextPreset {
  switch (size) {
    case 'xl':
    case 'lg':
      return preset('size-body-medium', 'line-height-body-medium', 'weight-regular');
    case 'md':
      return BODY_SMALL;
    case 'sm':
    case 'xs':
    default:
      return preset('size-body-small', 'line-height-body-small', 'weight-regular');
  }
}

/** Figma Search — Body Medium Strong at md, Body Small Strong at sm/xs. */
export function searchFieldTypography(size: ControlSize): TextPreset {
  switch (size) {
    case 'xl':
    case 'lg':
    case 'md':
      return BODY_MEDIUM_STRONG;
    case 'sm':
    case 'xs':
    default:
      return BODY_SMALL_STRONG;
  }
}

export function linkTypography(size: Extract<ControlSize, 'lg' | 'md' | 'sm'>): TextPreset {
  switch (size) {
    case 'lg':
      return BODY_MEDIUM_STRONG;
    case 'md':
      return BODY_SMALL_STRONG;
    case 'sm':
    default:
      return DETAIL_STRONG;
  }
}

/** {@link linkTypography} 字重 token，供 {@link EdsSansText} `weight`。 */
export function linkLabelWeight(size: Extract<ControlSize, 'lg' | 'md' | 'sm'>): TextStyle['fontWeight'] {
  switch (size) {
    case 'sm':
      return String(base['weight-semibold']) as TextStyle['fontWeight'];
    case 'lg':
    case 'md':
    default:
      return String(base['weight-medium']) as TextStyle['fontWeight'];
  }
}

/** Message · `typography-footnote-strong`。 */
export function messageTypography(): TextPreset {
  return FOOTNOTE_STRONG;
}

/** Tag · lg/md → `typography-footnote-strong` · sm → `typography-bar`。 */
export function tagTypography(size: TagSize): TextPreset {
  switch (size) {
    case 'lg':
    case 'md':
      return FOOTNOTE_STRONG;
    case 'sm':
    default:
      return preset('size-bar', 'line-height-bar', 'weight-medium');
  }
}

/** Checkbox / Decide mark — Bar at sm, toggle-mark-md at md/lg. */
export function toggleMarkTypography(size: ToggleSize): Pick<TextPreset, 'fontSize' | 'lineHeight'> {
  if (size === 'sm') {
    return {
      fontSize: base['size-bar'] as number,
      lineHeight: base['line-height-bar'] as number,
    };
  }
  return {
    fontSize: base['size-toggle-mark-md'] as number,
    lineHeight: base['line-height-toggle-mark-md'] as number,
  };
}
