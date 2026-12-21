import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ThemeMode } from '../../theme/index.js';
import { triggerGlassPressHaptic } from './glassPressHaptic.js';
import { EgGlass } from './EgGlass.js';
import type { GlassBoxClassName } from './resolveGlassBox.js';
import type { GlassControlShape } from './types.js';
import type { EgGlassPressScaleTier } from './egGlassPressScale.js';

/** Effect Gray Box · 填色 `material-card-deep` + 毛玻璃（spec `glass-gray-box`）。 */
export const EG_GLASS_GRAY_BOX = 'glass-gray-box' as const satisfies GlassBoxClassName;

type EgGrayGlassBoxProps = {
  mode?: ThemeMode;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  previewBackdrop?: ReactNode;
  /** iOS 26+ `EgGlass` `interactive` · RN `EgGlass` 内 `glass-press`（与 Glass Box 同闸）。 */
  interactive?: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
  shape?: GlassControlShape;
  disabled?: boolean;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
};

/** RN `EgGlass` 壳 — 对齐 `GlassControlShell` `circleHit` 居中所载 icon。 */
function GrayGlassRnContent({
  shape,
  children,
}: {
  shape: GlassControlShape;
  children: ReactNode;
}) {
  if (shape !== 'circle') {
    return children;
  }
  return (
    <View style={styles.circleContent} pointerEvents="box-none">
      {children}
    </View>
  );
}

/**
 * Gray Box — 与 Glass Box 同 `EgGlass` `interactive` 栈；输入条用 {@link EgGrayGlassBoxFieldCapsule}。
 */
export function EgGrayGlassBox({
  mode = 'light',
  style,
  children,
  previewBackdrop,
  interactive = false,
  pressScaleTier = 'sm',
  shape = 'capsule',
  disabled = false,
  onPress,
  testID,
  accessibilityLabel,
}: EgGrayGlassBoxProps) {
  const shellStyle = StyleSheet.flatten([
    interactive ? styles.interactiveShell : styles.shell,
    style,
  ]) as ViewStyle;

  const body =
    interactive && onPress ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => {
          if (!disabled) {
            triggerGlassPressHaptic();
          }
        }}
        style={styles.interactiveHit}
      >
        {children}
      </Pressable>
    ) : (
      children
    );

  return (
    <EgGlass
      box={EG_GLASS_GRAY_BOX}
      mode={mode}
      previewBackdrop={previewBackdrop}
      interactive={interactive && !disabled}
      pressScaleTier={interactive ? pressScaleTier : undefined}
      testID={testID}
      style={shellStyle}
    >
      <GrayGlassRnContent shape={shape}>{body}</GrayGlassRnContent>
    </EgGlass>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: 'hidden',
  },
  interactiveShell: {
    overflow: 'visible',
  },
  interactiveHit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  circleContent: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
});