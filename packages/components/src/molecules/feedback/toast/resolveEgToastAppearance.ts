import { resolveColor } from '../../../shared/resolveColor.js';
import { getThemeColors } from '../../../theme/index.js';
import type { EgToastVariant } from './EgToast.types.js';

type ThemeColors = ReturnType<typeof getThemeColors>;

export type EgToastAppearance = {
  backgroundColor: string;
  textColor: string;
};

export function resolveEgToastAppearance(
  colors: ThemeColors,
  variant: EgToastVariant,
): EgToastAppearance {
  switch (variant) {
    case 'danger':
      return {
        backgroundColor: resolveColor(colors, 'status-danger'),
        textColor: resolveColor(colors, 'text-same-white'),
      };
    case 'standard':
    default:
      return {
        backgroundColor: resolveColor(colors, 'material-base-primary'),
        textColor: resolveColor(colors, 'text-face-primary'),
      };
  }
}