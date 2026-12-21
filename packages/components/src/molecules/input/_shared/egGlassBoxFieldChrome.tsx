import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import {
  shouldUseEgGlassBoxNativePressStack,
  shouldUseEgGrayGlassBoxNativePressStack,
} from '../../../atoms/glass/glassBoxInteractive.js';
import { EG_GLASS_GRAY_BOX } from '../../../atoms/glass/EgGrayGlassBox.js';
import { EG_GLASS_BOX } from '../../../atoms/glass/resolveGlassBox.js';
import type { EgGlassPressScaleTier } from '../../../atoms/glass/egGlassPressScale.js';
import type { ThemeMode } from '../../../theme/index.js';
import { EgGlassFieldCapsule, EgGlassFieldCircleControl } from './egGlassFieldChrome.js';

export function shouldUseEgGlassBoxFieldNativeLiquidStack(): boolean {
  return shouldUseEgGlassBoxNativePressStack();
}

export function shouldUseEgGrayGlassBoxFieldNativeLiquidStack(): boolean {
  return shouldUseEgGrayGlassBoxNativePressStack();
}

export function EgGlassBoxFieldCapsule(
  props: Omit<Parameters<typeof EgGlassFieldCapsule>[0], 'box'> & { box?: never },
) {
  return <EgGlassFieldCapsule box={EG_GLASS_BOX} {...props} />;
}

export function EgGlassBoxCircleControl(
  props: Omit<Parameters<typeof EgGlassFieldCircleControl>[0], 'box'> & { box?: never },
) {
  return <EgGlassFieldCircleControl box={EG_GLASS_BOX} {...props} />;
}

export type EgGrayGlassBoxFieldCapsuleProps = {
  mode?: ThemeMode;
  minHeight: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  previewBackdrop?: ReactNode;
  interactive?: boolean;
  nestedFocusables?: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
  disabled?: boolean;
  onPress?: () => void;
};

export function EgGrayGlassBoxFieldCapsule(props: EgGrayGlassBoxFieldCapsuleProps) {
  return <EgGlassFieldCapsule box={EG_GLASS_GRAY_BOX} {...props} />;
}

export function EgGrayGlassBoxCircleControl(
  props: Omit<Parameters<typeof EgGlassFieldCircleControl>[0], 'box'> & { box?: never },
) {
  return <EgGlassFieldCircleControl box={EG_GLASS_GRAY_BOX} {...props} />;
}