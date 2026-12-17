import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { ODOMETER_DIGIT_DURATION_MS, ODOMETER_DIGIT_STAGGER_MS } from './sceneTiming.js';

type ParsedChar = {
  index: number;
  char: string;
  /** 滚动序号；前导 0 / 符号 / 分隔符为 null（静止）。 */
  order: number | null;
};

export type EgOdometerProps = {
  value?: number | string;
  /** 挂载及数值变化时自下滑入（有效数字逐位错峰）。 */
  animateIntro?: boolean;
  /** 业务 Text 样式（字号 · 行高 · 字体 · 颜色）；动画层不自建 typography / color。 */
  textStyle: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** 自首个非零数字起的数字参与滚动；其前的 `0` 与小数点、货币符号等静止。 */
function parseValue(text: string): { chars: ParsedChar[]; rollCount: number } {
  let rollCount = 0;
  let significant = false;
  const chars = text.split('').map((char, index) => {
    const isDigit = char >= '0' && char <= '9';
    if (isDigit && char !== '0') significant = true;
    return { index, char, order: isDigit && significant ? rollCount++ : null };
  });
  return { chars, rollCount };
}

function resolveGlyphLayout(textStyle: StyleProp<TextStyle>): { glyphStyle: TextStyle; cellHeight: number } {
  const flat = StyleSheet.flatten(textStyle) ?? {};
  const fontSize = typeof flat.fontSize === 'number' ? flat.fontSize : 17;
  const lineHeight = typeof flat.lineHeight === 'number' ? flat.lineHeight : fontSize;
  return { glyphStyle: flat, cellHeight: lineHeight };
}

function OdometerDigit({
  char,
  order,
  cellHeight,
  glyphStyle,
  elapsed,
}: {
  char: string;
  order: number;
  cellHeight: number;
  glyphStyle: TextStyle;
  elapsed: SharedValue<number>;
}) {
  const glyphMotion = useAnimatedStyle(() => {
    const t = Math.min(Math.max((elapsed.value - order * ODOMETER_DIGIT_STAGGER_MS) / ODOMETER_DIGIT_DURATION_MS, 0), 1);
    /** ease-out quint — 快进慢停。 */
    return { transform: [{ translateY: Math.pow(1 - t, 5) * cellHeight }] };
  });

  return (
    <View style={[styles.column, { height: cellHeight }]}>
      <Animated.Text style={[glyphStyle, styles.glyph, glyphMotion]}>{char}</Animated.Text>
    </View>
  );
}

export function EgOdometer({
  value = 0,
  animateIntro = true,
  textStyle,
  style,
  testID = 'eg-odometer',
}: EgOdometerProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const text = String(value);
  const { chars, rollCount } = useMemo(() => parseValue(text), [text]);
  const animate = animateIntro && !reduceMotion && rollCount > 0;
  const totalMs = ODOMETER_DIGIT_DURATION_MS + ODOMETER_DIGIT_STAGGER_MS * Math.max(rollCount - 1, 0);

  const { glyphStyle, cellHeight } = useMemo(() => resolveGlyphLayout(textStyle), [textStyle]);

  /** 单一时钟（ms）驱动全部数字 — 各位在 UI 线程按错峰换算进度。 */
  const elapsed = useSharedValue(animate ? 0 : totalMs);

  useEffect(() => {
    if (!animate) {
      elapsed.value = totalMs;
      return;
    }
    elapsed.value = 0;
    elapsed.value = withTiming(totalMs, { duration: totalMs, easing: Easing.linear });
  }, [animate, elapsed, text, totalMs]);

  return (
    <View testID={testID} accessibilityLabel={text} style={[styles.root, style]}>
      {chars.map((item) =>
        item.order == null ? (
          <Text key={item.index} style={[glyphStyle, styles.glyph]}>
            {item.char}
          </Text>
        ) : (
          <OdometerDigit
            key={item.index}
            char={item.char}
            order={item.order}
            cellHeight={cellHeight}
            glyphStyle={glyphStyle}
            elapsed={elapsed}
          />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
  },
  column: {
    overflow: 'hidden',
  },
  glyph: {
    includeFontPadding: false,
  },
});
