import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { resolveColor } from '../../../shared/resolveColor.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../../theme/index.js';

const pointerWidth = 2;
const pointerHeight = 22;
/** 与系统文本光标相近 · 亮 / 灭各 530ms。 */
const POINTER_BLINK_VISIBLE_MS = 530;
const POINTER_BLINK_HIDDEN_MS = 530;

/** Figma Input/Pointer (149:2515) — brand caret bar · entering 态闪烁。 */
export function EgInputPointer({
  mode = 'light',
  blink = true,
  colorToken = 'text-brand',
}: {
  mode?: ThemeMode;
  blink?: boolean;
  /** 光标条填充 token · 默认 `text-brand`。 */
  colorToken?: string;
}) {
  const colors = getThemeColors(mode);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!blink || reduceMotion) {
      setVisible(true);
      return;
    }

    let cancelled = false;
    let shown = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      if (cancelled) return;
      shown = !shown;
      setVisible(shown);
      timer = setTimeout(schedule, shown ? POINTER_BLINK_VISIBLE_MS : POINTER_BLINK_HIDDEN_MS);
    };

    timer = setTimeout(schedule, POINTER_BLINK_VISIBLE_MS);

    return () => {
      cancelled = true;
      if (timer != null) clearTimeout(timer);
    };
  }, [blink, reduceMotion]);

  return (
    <View
      style={[
        styles.pointer,
        {
          width: pointerWidth,
          minWidth: pointerWidth,
          height: pointerHeight,
          backgroundColor: resolveColor(colors, colorToken),
          opacity: visible ? 1 : 0,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  pointer: {
    flexShrink: 0,
    borderRadius: mobileTheme.spacing['radius-full'] as number,
  },
});