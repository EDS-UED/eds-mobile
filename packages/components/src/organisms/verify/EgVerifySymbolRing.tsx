import {
  EgDoneTick,
  EgVerifyRingDots,
  VERIFY_RING_DEFAULT_SIZE,
  VERIFY_RING_ICON_PX,
  VERIFY_RING_INNER_SIZE,
} from '@eds/mobile-animations/scene';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { EgSymbol } from '../../atoms/_shared/symbol/EgSymbol.js';
import { getThemeColors, mobileTheme } from '../../theme/index.js';
import type { ThemeMode } from '../../theme/index.js';
import type { EgVerifyState } from './EgVerify.types.js';

export type EgVerifySymbolRingProps = {
  state: EgVerifyState;
  /** 追光 · 默认 `state === 'verifying'`。 */
  ringActive?: boolean;
  iconName: string;
  mode?: ThemeMode;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Verify 顶栏符号区 — 环点阵 + 内圈（与 Figma Security Verify 对齐）。 */
export function EgVerifySymbolRing({
  state,
  ringActive,
  iconName,
  mode = 'light',
  testID = 'eg-verify-symbol-ring',
  style,
}: EgVerifySymbolRingProps) {
  const colors = getThemeColors(mode);
  const brandPrimary = colors['material-brand'] as string;
  const brandTertiary = (colors['text-base-tertiary'] ?? colors['material-brand-weaken']) as string;
  const disableBrand = colors['status-disable-brand'] as string;
  const successColor = colors['status-success'] as string;
  const successWeaken = colors['status-success-weaken'] as string;
  const successMild = colors['status-success-mild'] as string;

  const showSuccessTick = state === 'success';
  const dotsActive = ringActive ?? state === 'verifying';
  const waitingTone = state === 'idle' || state === 'error';

  const ringDotColor = showSuccessTick
    ? successMild
    : waitingTone
      ? disableBrand
      : brandPrimary;
  const ringDotIdleColor = showSuccessTick
    ? successMild
    : waitingTone
      ? disableBrand
      : brandTertiary;
  const innerBackground = showSuccessTick
    ? successWeaken
    : (colors['material-brand-weaken'] as string);

  return (
    <View testID={testID} style={StyleSheet.flatten([styles.host, style])}>
      <EgVerifyRingDots
        key={`eg-verify-ring-${state}-${dotsActive ? 'run' : 'pause'}`}
        active={dotsActive}
        ringSize={VERIFY_RING_DEFAULT_SIZE}
        color={ringDotColor}
        idleColor={ringDotIdleColor}
        idleOpacity={showSuccessTick ? 1 : undefined}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          styles.inner,
          {
            width: VERIFY_RING_INNER_SIZE,
            height: VERIFY_RING_INNER_SIZE,
            borderRadius: mobileTheme.spacing['radius-full'] as number,
            borderCurve: 'continuous',
            backgroundColor: innerBackground,
          },
        ]}
      >
        {showSuccessTick ? (
          <EgDoneTick color={successColor} size={VERIFY_RING_ICON_PX} />
        ) : (
          <EgSymbol
            name={iconName}
            displayPx={VERIFY_RING_ICON_PX}
            mode={mode}
            strokeColorToken="material-brand"
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    width: VERIFY_RING_DEFAULT_SIZE,
    height: VERIFY_RING_DEFAULT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});