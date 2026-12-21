import { resolveColor } from '../../../shared/resolveColor.js';
import { getThemeColors } from '../../../theme/index.js';
import type { EgToastVariant } from './EgToast.types.js';

type ThemeColors = ReturnType<typeof getThemeColors>;

export type EgToastAppearance = {
  textColor: string;
};

export function resolveEgToastAppearance(
  colors: ThemeColors,
  variant: EgToastVariant,
): EgToastAppearance {
  switch (variant) {
    case 'danger':
      return {
        textColor: resolveColor(colors, 'status-danger'),
      };
    case 'standard':
    default:
      return {
        textColor: resolveColor(colors, 'text-base-primary'),
      };
  }
}