import type { TextStyle } from 'react-native';

import {
  egDataListPrimaryTextFontWeight,
  egDataListPrimaryTextLayout,
  type EgDataListPrimaryWeight,
} from '../data-list/egDataListTypography.js';

/** EgItem 主文案字宽 · 与 {@link EgDataListPrimaryWeight} 同档。 */
export type EgItemLabelWeight = EgDataListPrimaryWeight;

/** 主文案行盒 · typography-body-medium 字号。 */
export function egItemLabelLayout(): Pick<TextStyle, 'fontSize' | 'lineHeight'> {
  return egDataListPrimaryTextLayout();
}

/** 主文案 bundled face · 须传给 {@link EdsSansText} `weight`（RN 禁 style 单挂 face）。 */
export function egItemLabelFontWeight(weight: EgItemLabelWeight = 'medium'): TextStyle['fontWeight'] {
  return egDataListPrimaryTextFontWeight(weight);
}