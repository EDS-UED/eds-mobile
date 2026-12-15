import { StyleSheet, type TextProps } from 'react-native';

import { EdsSansText } from '../../shared/EdsSansText.js';
import { getThemeColors } from '../../theme/index.js';
import {
  egDataListPrimaryTextFontWeight,
  egDataListPrimaryTextLayout,
  flattenEgDataListTextStyle,
  type EgDataListPrimaryWeight,
} from './egDataListTypography.js';
import type { ThemeMode } from '../../theme/index.js';

export type EgDataListPrimaryTextProps = Pick<TextProps, 'numberOfLines' | 'ellipsizeMode' | 'style' | 'testID'> & {
  children: string;
  weight?: EgDataListPrimaryWeight;
  mode?: ThemeMode;
  accessibilityLabel?: string;
};

/** Data list 主文本 · `typography-body-medium` 三档粗细 · 默认 `medium`（`typography-body-medium-strong`）。 */
export function EgDataListPrimaryText({
  children,
  weight = 'medium',
  mode = 'light',
  style,
  ...rest
}: EgDataListPrimaryTextProps) {
  const colors = getThemeColors(mode);
  return (
    <EdsSansText
      {...rest}
      weight={egDataListPrimaryTextFontWeight(weight)}
      style={flattenEgDataListTextStyle(
        egDataListPrimaryTextLayout(),
        colors['text-base-primary'] as string,
        StyleSheet.flatten([{ flexShrink: 1 }, style]),
      )}
    >
      {children}
    </EdsSansText>
  );
}