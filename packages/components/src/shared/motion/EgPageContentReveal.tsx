import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import {
  contentRevealRowStyle,
  contentRevealTotalMs,
} from './contentRevealWaveMotion.js';

export const EG_PAGE_CONTENT_WAVE_OPTION = 'egContentWave' as const;

/** 栈 / 演示显式下发 · 优先于 navigation options（RN 栈不一定暴露自定义 screenOptions）。 */
export const EgPageContentWaveScopeContext = createContext(false);

export function EgPageContentWaveScopeProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  return (
    <EgPageContentWaveScopeContext.Provider value={enabled}>{children}</EgPageContentWaveScopeContext.Provider>
  );
}

export type EgPageContentRevealClock = {
  elapsedMs: SharedValue<number>;
  reduceMotion: boolean;
};

const EgPageContentRevealContext = createContext<EgPageContentRevealClock | null>(null);

type EgPageContentWaveProviderProps = {
  enabled: boolean;
  /** 参与波浪的块数 — 用于推算时钟总时长。 */
  blockCount: number;
  children: ReactNode;
};

/** 页面转场内容波浪 · 与 EgMenu 独立，默认由 screenOptions `egContentWave` + 本 Provider 开启。 */
export function EgPageContentWaveProvider({
  enabled,
  blockCount,
  children,
}: EgPageContentWaveProviderProps) {
  const reduceMotion = useReducedMotion();
  const active = enabled && !reduceMotion;
  const revealTotalMs = useMemo(() => contentRevealTotalMs(Math.max(1, blockCount)), [blockCount]);
  const elapsedMs = useSharedValue(0);
  const navigation = useNavigation();

  type StackNav = {
    addListener(
      event: 'transitionStart',
      callback: (payload: { data?: { closing?: boolean } }) => void,
    ): () => void;
    addListener(event: 'focus', callback: () => void): () => void;
  };

  /** 与 EgMenu 一致 · 转场前段不播内容波浪（约 35% 后再 linear 跑满行时钟）。 */
  const revealLeadMs = 280;

  const startClock = () => {
    elapsedMs.value = 0;
    elapsedMs.value = withDelay(
      revealLeadMs,
      withTiming(revealTotalMs, {
        duration: revealTotalMs,
        easing: Easing.linear,
      }),
    );
  };

  useEffect(() => {
    if (!active) {
      elapsedMs.value = 0;
      return;
    }
    const stackNav = navigation as unknown as StackNav;
    const offTransition = stackNav.addListener('transitionStart', (event) => {
      if (event.data?.closing) {
        return;
      }
      startClock();
    });
    const offFocus = stackNav.addListener('focus', () => {
      startClock();
    });
    return () => {
      offTransition();
      offFocus();
    };
  }, [active, elapsedMs, navigation, revealTotalMs]);

  const clock = useMemo<EgPageContentRevealClock>(
    () => ({ elapsedMs, reduceMotion: !!reduceMotion }),
    [elapsedMs, reduceMotion],
  );

  if (!active) {
    return <>{children}</>;
  }

  return (
    <EgPageContentRevealContext.Provider value={clock}>{children}</EgPageContentRevealContext.Provider>
  );
}

export function useEgPageContentRevealClock(): EgPageContentRevealClock | null {
  return useContext(EgPageContentRevealContext);
}

export function EgPageContentRevealRow({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  const clock = useContext(EgPageContentRevealContext);
  const disableWaveTranslate = Platform.OS === 'android';
  const style = useAnimatedStyle(() => {
    if (!clock) {
      return {};
    }
    return contentRevealRowStyle(
      clock.elapsedMs.value,
      index,
      clock.reduceMotion,
      disableWaveTranslate,
    );
  }, [clock, disableWaveTranslate, index]);

  if (!clock) {
    return <>{children}</>;
  }

  return <Animated.View style={style}>{children}</Animated.View>;
}

function readEgContentWaveFromNavigation(navigation: NavigationProp<ParamListBase>): boolean {
  const nav = navigation as NavigationProp<ParamListBase> & {
    getOptions?: () => Record<string, unknown>;
  };
  if (nav.getOptions?.()?.[EG_PAGE_CONTENT_WAVE_OPTION] === true) {
    return true;
  }
  const parent = navigation.getParent();
  const parentNav = parent as typeof nav | undefined;
  return parentNav?.getOptions?.()?.[EG_PAGE_CONTENT_WAVE_OPTION] === true;
}

/** `EgPageContentWaveScopeProvider` → 当前屏 `getOptions` → 父栈 `getOptions`。 */
export function useEgPageContentWaveOption(): boolean {
  const scope = useContext(EgPageContentWaveScopeContext);
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [fromNav, setFromNav] = useState(() => readEgContentWaveFromNavigation(navigation));
  useEffect(() => {
    const read = () => {
      setFromNav(readEgContentWaveFromNavigation(navigation));
    };
    read();
    const offFocus = navigation.addListener('focus', read);
    return offFocus;
  }, [navigation]);
  return scope || fromNav;
}