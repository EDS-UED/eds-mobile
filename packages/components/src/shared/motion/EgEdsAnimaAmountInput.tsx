import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { presetHero, presetTitle } from '../typographyStyles.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../theme/index.js';
import { resolveAmountInputMotionTokens } from './amountInputMotionTokens.js';
import { reanimatedBezierFromCss } from './floatMotionTokens.js';

export type EgEdsAnimaAmountInputProps = Pick<ViewProps, 'style' | 'testID'> & {
  /** 已格式化的金额字符串（含千分位 / 小数点），如 `'158,963'`、`'0'`。 */
  value: string;
  /** 金额后缀（如币种 `USD`）· 随金额宽度左右让位。 */
  suffix?: string;
  mode?: ThemeMode;
  /** 金额字体 · 缺省 `typography-hero` + `text-base-primary`。 */
  textStyle?: StyleProp<TextStyle>;
  /** 后缀字体 · 缺省与金额同 `typography-hero` + `text-base-primary`；与金额基线对齐。 */
  suffixStyle?: StyleProp<TextStyle>;
  align?: 'left' | 'center' | 'right';
  /**
   * 宽度不足时自动缩小字号 · 缺省开。
   * 顺序：先居中向两侧铺开至容器宽 → 再金额与后缀整体等比缩小（与新字符落入 / 掉出同一弹簧）；删除后同序放大回默认字号。
   */
  fitWidth?: boolean;
  /** `fitWidth` 最小缩放 · 缺省缩至 `typography-title` 字号为止（title ÷ 金额字号）。 */
  minScale?: number;
  /** 每次变化触发一次拒绝提示：金额整体左右晃动 + 警告震动（如超出位数限制）。 */
  shakeSignal?: number;
  /** 覆盖系统减少动态效果。 */
  reduceMotion?: boolean;
};

type Glyph = {
  id: string;
  key: string;
  char: string;
  exiting: boolean;
  entering: boolean;
  prevChar: string;
  rollDir: 1 | -1;
  rollSeq: number;
  offset: number;
};

/** 数字 / 千分位 / 小数点各按自左序号保持身份 → 增删时其余字符让位而非重排。 */
function tokenize(value: string) {
  let digit = 0;
  let comma = 0;
  let point = 0;
  return Array.from(value).map((char, index) => {
    if (char >= '0' && char <= '9') return { key: `d${digit++}`, char };
    if (char === ',') return { key: `c${comma++}`, char };
    if (char === '.') return { key: `p${point++}`, char };
    return { key: `o${index}`, char };
  });
}

type HapticsModule = {
  notificationAsync: (type: unknown) => Promise<void>;
  NotificationFeedbackType: { Warning: unknown };
};

let haptics: HapticsModule | null | undefined;

function triggerAmountInputRejectHaptic() {
  if (haptics === undefined) {
    try {
      haptics = require('expo-haptics') as HapticsModule;
    } catch {
      haptics = null;
    }
  }
  void haptics?.notificationAsync(haptics.NotificationFeedbackType.Warning).catch(() => {});
}

const MEASURE_CHARS = Array.from('0123456789,.');
const SUFFIX_GAP = mobileTheme.spacing['spacing-2'] as number;
const ALIGN_ANCHOR = { left: 0, center: 0.5, right: 1 } as const;

type Tokens = ReturnType<typeof resolveAmountInputMotionTokens>;

type AmountGlyphProps = {
  glyph: Glyph;
  width: number;
  top: number;
  height: number;
  textStyle: StyleProp<TextStyle>;
  tokens: Tokens;
  opacityEasing: ReturnType<typeof reanimatedBezierFromCss>;
  reduceMotion: boolean;
  onExited: (id: string) => void;
};

function AmountGlyph({
  glyph,
  width,
  top,
  height,
  textStyle,
  tokens,
  opacityEasing,
  reduceMotion,
  onExited,
}: AmountGlyphProps) {
  const enterFromHidden = glyph.entering && !reduceMotion;
  const translateX = useSharedValue(glyph.offset);
  const translateY = useSharedValue(enterFromHidden ? -tokens.charOffsetY : 0);
  const scale = useSharedValue(enterFromHidden ? tokens.charScale : 1);
  const opacity = useSharedValue(enterFromHidden ? tokens.opacityHidden : tokens.opacityVisible);
  const roll = useSharedValue(1);
  const rollDir = useSharedValue<number>(glyph.rollDir);
  const opacityTiming = { duration: tokens.opacityDurationMs, easing: opacityEasing };

  useEffect(() => {
    if (!enterFromHidden) return;
    translateY.value = withSpring(0, tokens.springConfig);
    scale.value = withSpring(1, tokens.springConfig);
    opacity.value = withTiming(tokens.opacityVisible, opacityTiming);
  }, []);

  useEffect(() => {
    translateX.value = reduceMotion ? glyph.offset : withSpring(glyph.offset, tokens.springConfig);
  }, [glyph.offset, reduceMotion]);

  useEffect(() => {
    if (glyph.rollSeq === 0) return;
    rollDir.value = glyph.rollDir;
    if (reduceMotion) {
      roll.value = 1;
      return;
    }
    roll.value = 0;
    roll.value = withSpring(1, tokens.springConfig);
  }, [glyph.rollSeq]);

  useEffect(() => {
    if (!glyph.exiting) return;
    if (reduceMotion) {
      onExited(glyph.id);
      return;
    }
    const id = glyph.id;
    translateY.value = withSpring(tokens.charOffsetY, tokens.springConfig);
    scale.value = withSpring(tokens.charScale, tokens.springConfig);
    opacity.value = withTiming(tokens.opacityHidden, opacityTiming, (finished) => {
      if (finished) scheduleOnRN(onExited, id);
    });
  }, [glyph.exiting]);

  const slotStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));
  const incomingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rollDir.value * (1 - roll.value) * height }],
  }));
  const outgoingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -rollDir.value * roll.value * height }],
  }));

  return (
    <Animated.View style={[styles.slot, { top, width, height }, slotStyle]}>
      <View style={[styles.clip, { width: Math.ceil(width) + 1, height }]}>
        {glyph.rollSeq > 0 ? (
          <Animated.Text style={[textStyle, styles.glyph, outgoingStyle]}>{glyph.prevChar}</Animated.Text>
        ) : null}
        <Animated.Text style={[textStyle, styles.glyph, incomingStyle]}>{glyph.char}</Animated.Text>
      </View>
    </Animated.View>
  );
}

/**
 * Semantic `.motion-amount-input` · EdsSemanticAnima('amount-input')。
 * 新增字符自上方缩小落入、删除字符向下缩小掉出、同位数字按增减方向滚动，其余字符（含千分位）左右让位；宽度不足时自动缩小字号；`shakeSignal` 变化时左右晃动 + 震动。
 */
export function EgEdsAnimaAmountInput({
  value,
  suffix,
  mode = 'light',
  textStyle,
  suffixStyle,
  align = 'center',
  fitWidth = true,
  minScale: minScaleProp,
  shakeSignal,
  reduceMotion: reduceMotionProp,
  style,
  testID,
}: EgEdsAnimaAmountInputProps) {
  const systemReduceMotion = useReducedMotion();
  const reduceMotion = reduceMotionProp ?? systemReduceMotion;
  const tokens = useMemo(() => resolveAmountInputMotionTokens(), []);
  const opacityEasing = useMemo(() => reanimatedBezierFromCss(tokens.opacityEasing), [tokens.opacityEasing]);
  const colors = getThemeColors(mode);

  const amountText = useMemo(
    () =>
      StyleSheet.flatten([presetHero(), { color: colors['text-base-primary'] as string }, textStyle]) as TextStyle,
    [colors, textStyle],
  );
  const suffixText = useMemo(
    () =>
      StyleSheet.flatten([presetHero(), { color: colors['text-base-primary'] as string }, suffixStyle]) as TextStyle,
    [colors, suffixStyle],
  );
  const fontSize = (amountText.fontSize as number | undefined) ?? 40;
  const minScale = minScaleProp ?? Math.min(1, (presetTitle().fontSize as number) / fontSize);
  const lineHeight = (amountText.lineHeight as number | undefined) ?? Math.round(fontSize * 1.3);
  const suffixFontSize = (suffixText.fontSize as number | undefined) ?? fontSize;
  const suffixLineHeight = (suffixText.lineHeight as number | undefined) ?? Math.round(suffixFontSize * 1.3);
  const suffixTop =
    (lineHeight - fontSize) / 2 + fontSize * 0.8 - ((suffixLineHeight - suffixFontSize) / 2 + suffixFontSize * 0.8);

  const [widths, setWidths] = useState<Record<string, number>>({});
  const [containerWidth, setContainerWidth] = useState(0);
  const [, bump] = useReducer((n: number) => n + 1, 0);

  const glyphsRef = useRef<Glyph[] | null>(null);
  const valueRef = useRef<string | null>(null);
  const seqRef = useRef(0);

  if (valueRef.current !== value) {
    const prev = glyphsRef.current;
    const present = new Map((prev ?? []).filter((g) => !g.exiting).map((g) => [g.key, g]));
    const nextTokens = tokenize(value);
    const nextKeys = new Set(nextTokens.map((t) => t.key));
    const next: Glyph[] = nextTokens.map(({ key, char }) => {
      const existing = present.get(key);
      if (!existing) {
        return {
          id: `${key}#${seqRef.current++}`,
          key,
          char,
          exiting: false,
          entering: prev !== null,
          prevChar: char,
          rollDir: 1,
          rollSeq: 0,
          offset: 0,
        };
      }
      if (existing.char === char) return existing;
      const increase = Number(char) >= Number(existing.char) || Number.isNaN(Number(char));
      return { ...existing, char, prevChar: existing.char, rollDir: increase ? 1 : -1, rollSeq: existing.rollSeq + 1 };
    });
    for (const glyph of prev ?? []) {
      if (glyph.exiting) next.push(glyph);
      else if (!nextKeys.has(glyph.key)) next.push({ ...glyph, exiting: true });
    }
    glyphsRef.current = next;
    valueRef.current = value;
  }
  const glyphs = glyphsRef.current ?? [];

  const presentGlyphs = glyphs.filter((g) => !g.exiting);
  const ready = presentGlyphs.every((g) => widths[g.char] !== undefined) && (!suffix || widths['\u0000suffix'] !== undefined);
  const charsWidth = presentGlyphs.reduce((sum, g) => sum + (widths[g.char] ?? 0), 0);
  const suffixWidth = suffix ? (widths['\u0000suffix'] ?? 0) : 0;
  const totalWidth = charsWidth + (suffix ? SUFFIX_GAP + suffixWidth : 0);
  const anchor = ALIGN_ANCHOR[align];

  let cursor = -anchor * totalWidth;
  for (const glyph of presentGlyphs) {
    glyph.offset = cursor;
    cursor += widths[glyph.char] ?? 0;
  }
  const suffixGlyph = useMemo<Glyph>(
    () => ({
      id: 'suffix',
      key: 'suffix',
      char: '',
      exiting: false,
      entering: false,
      prevChar: '',
      rollDir: 1,
      rollSeq: 0,
      offset: 0,
    }),
    [],
  );
  if (suffix) {
    suffixGlyph.char = suffix;
    suffixGlyph.offset = cursor + SUFFIX_GAP;
  }

  const fitTarget =
    fitWidth && containerWidth > 0 && totalWidth > containerWidth
      ? Math.max(minScale, containerWidth / totalWidth)
      : 1;
  const fit = useSharedValue(fitTarget);
  useEffect(() => {
    fit.value = reduceMotion ? fitTarget : withSpring(fitTarget, tokens.springConfig);
  }, [fitTarget, reduceMotion]);
  const shake = useSharedValue(0);
  const shakeSignalRef = useRef(shakeSignal);
  useEffect(() => {
    if (shakeSignalRef.current === shakeSignal) return;
    shakeSignalRef.current = shakeSignal;
    triggerAmountInputRejectHaptic();
    if (reduceMotion) return;
    shake.value = tokens.shakeOffset;
    shake.value = withSpring(0, tokens.shakeSpringConfig);
  }, [shakeSignal, reduceMotion]);
  const stageStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }, { scale: fit.value }] }));

  const onExited = useRef((id: string) => {
    glyphsRef.current = (glyphsRef.current ?? []).filter((g) => g.id !== id);
    bump();
  }).current;

  const measure = (key: string) => (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    setWidths((current) => (current[key] === width ? current : { ...current, [key]: width }));
  };
  const measureChars = useMemo(
    () => Array.from(new Set([...MEASURE_CHARS, ...Array.from(value)])),
    [value],
  );

  return (
    <View
      testID={testID ?? 'motion-amount-input'}
      accessible
      accessibilityRole="text"
      accessibilityLabel={suffix ? `${value} ${suffix}` : value}
      style={[styles.root, { height: lineHeight }, style ? StyleSheet.flatten<ViewStyle>(style) : undefined]}
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
    >
      <View style={styles.measure} pointerEvents="none" importantForAccessibility="no-hide-descendants">
        {measureChars.map((char) => (
          <Text key={char} style={[amountText, styles.measureText]} onLayout={measure(char)}>
            {char}
          </Text>
        ))}
        {suffix ? (
          <Text style={[suffixText, styles.measureText]} onLayout={measure('\u0000suffix')}>
            {suffix}
          </Text>
        ) : null}
      </View>
      {ready ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.stage,
            { left: `${anchor * 100}%`, height: lineHeight, transformOrigin: [0, lineHeight / 2, 0] },
            stageStyle,
          ]}
        >
          {glyphs.map((glyph) => (
            <AmountGlyph
              key={glyph.id}
              glyph={glyph}
              width={widths[glyph.char] ?? widths[glyph.prevChar] ?? 0}
              top={0}
              height={lineHeight}
              textStyle={amountText}
              tokens={tokens}
              opacityEasing={opacityEasing}
              reduceMotion={reduceMotion}
              onExited={onExited}
            />
          ))}
          {suffix ? (
            <AmountGlyph
              glyph={suffixGlyph}
              width={suffixWidth}
              top={suffixTop}
              height={suffixLineHeight}
              textStyle={suffixText}
              tokens={tokens}
              opacityEasing={opacityEasing}
              reduceMotion={reduceMotion}
              onExited={onExited}
            />
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  measure: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 9999,
    opacity: 0,
  },
  measureText: {
    position: 'absolute',
  },
  stage: {
    position: 'absolute',
    top: 0,
    width: 0,
  },
  slot: {
    position: 'absolute',
    left: 0,
  },
  clip: {
    overflow: 'hidden',
  },
  glyph: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
