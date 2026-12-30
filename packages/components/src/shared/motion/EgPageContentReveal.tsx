import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { NavigationContext, useNavigation, useRoute } from '@react-navigation/native';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import {
  PAGE_CONTENT_REVEAL_STAGGER_CAP,
  pageContentRowStyle,
  pageContentRevealTotalMs,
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

/** 壳层（如 EgPageShot）自持时钟下发；`clock = null` 隔断外层时钟。 */
export function EgPageContentRevealClockProvider({
  clock,
  children,
}: {
  clock: EgPageContentRevealClock | null;
  children: ReactNode;
}) {
  return <EgPageContentRevealContext.Provider value={clock}>{children}</EgPageContentRevealContext.Provider>;
}

/** 壳层自持时钟的总时长 · 块数未知时按错峰上限推算（超上限的块与波前同批）。 */
export const EG_PAGE_CONTENT_REVEAL_FULL_MS = pageContentRevealTotalMs(PAGE_CONTENT_REVEAL_STAGGER_CAP + 1);

type EgPageContentWaveProviderProps = {
  enabled: boolean;
  /** 参与波浪的块数 — 用于推算时钟总时长。 */
  blockCount: number;
  children: ReactNode;
};

type RevealNavigation = {
  addListener(
    event: 'transitionStart',
    callback: (payload: { data?: { closing?: boolean } }) => void,
  ): () => void;
  addListener(event: 'focus' | 'blur', callback: () => void): () => void;
  isFocused(): boolean;
  getState?: () => { type?: string; index?: number; routes?: { key: string }[] } | undefined;
};

/** 失焦来自外层 Tab 切换（本屏仍是所在栈栈顶 / 本身是 Tab 屏）→ 切回重播；被推入页覆盖 → 不重播。 */
function blurredBySectionSwitch(navigation: RevealNavigation, routeKey: string): boolean {
  const state = navigation.getState?.();
  if (!state) {
    return false;
  }
  if (state.type === 'tab') {
    return true;
  }
  const top = state.routes?.[state.index ?? (state.routes?.length ?? 1) - 1];
  return top?.key === routeKey;
}

/**
 * 本次聚焦的开播时刻（键 = routeKey）— 同一次聚焦内 Provider 被重挂载（业务按聚焦 / 布局切换树位置）
 * 时沿用已播进度，不从 0 重播；Tab 切走才清除。
 */
const playStartedAtByRoute = new Map<string, number>();

function playedMsOf(routeKey: string, totalMs: number): number | null {
  const startedAt = playStartedAtByRoute.get(routeKey);
  return startedAt == null ? null : Math.min(totalMs, Date.now() - startedAt);
}

/**
 * 页面内容波浪 · 与 EgMenu 同 token，默认由 screenOptions `egContentWave` + 本 Provider 开启。
 *
 * - 挂载即起播（无前导空白）；每次进入只播一次，转场结束的 `focus` 不再重置时钟。
 * - 栈页：推入播放，返回上一页不重播。Tab 页：每次切回播放（Tab 切换内容动效）。
 * - 外层已有时钟（EgPageShot 弹层）→ 沿用外层，不另起播。
 * - 同一次聚焦内重挂载 → 首帧即接续已播进度（不闪回 0、不重播）。
 */
export function EgPageContentWaveProvider({
  enabled,
  blockCount,
  children,
}: EgPageContentWaveProviderProps) {
  const reduceMotion = useReducedMotion();
  const outerClock = useContext(EgPageContentRevealContext);
  const active = enabled && !reduceMotion && outerClock == null;
  if (!active) {
    return <>{children}</>;
  }
  return (
    <EgPageContentWaveProviderNav blockCount={blockCount} reduceMotion={!!reduceMotion}>
      {children}
    </EgPageContentWaveProviderNav>
  );
}

/** motion-page 栈内起播时钟 · 须在 NavigationContainer 内挂载（外层无 reveal 时钟时）。 */
function EgPageContentWaveProviderNav({
  blockCount,
  reduceMotion,
  children,
}: {
  blockCount: number;
  reduceMotion: boolean;
  children: ReactNode;
}) {
  const revealTotalMs = useMemo(
    () => pageContentRevealTotalMs(Math.min(Math.max(1, blockCount), PAGE_CONTENT_REVEAL_STAGGER_CAP + 1)),
    [blockCount],
  );
  const navigation = useNavigation() as unknown as RevealNavigation;
  const routeKey = useRoute().key;
  const elapsedMs = useSharedValue(playedMsOf(routeKey, revealTotalMs) ?? 0);
  const playedRef = useRef(false);

  useEffect(() => {
    const play = () => {
      if (playedRef.current) {
        return;
      }
      playedRef.current = true;
      const playedMs = playedMsOf(routeKey, revealTotalMs);
      if (playedMs == null) {
        playStartedAtByRoute.set(routeKey, Date.now());
      }
      const from = playedMs ?? 0;
      if (from >= revealTotalMs) {
        elapsedMs.value = revealTotalMs;
        return;
      }
      elapsedMs.value = from;
      elapsedMs.value = withTiming(revealTotalMs, { duration: revealTotalMs - from, easing: Easing.linear });
    };
    const settle = () => {
      elapsedMs.value = revealTotalMs;
    };

    if (navigation.isFocused()) {
      play();
    }
    const offTransition = navigation.addListener('transitionStart', (event) => {
      if (!event.data?.closing) {
        play();
      }
    });
    const offFocus = navigation.addListener('focus', play);
    const offBlur = navigation.addListener('blur', () => {
      if (blurredBySectionSwitch(navigation, routeKey)) {
        // 离屏即归零：切回时首帧已是起播态，避免先画满再跳回 0。
        cancelAnimation(elapsedMs);
        elapsedMs.value = 0;
        playedRef.current = false;
        playStartedAtByRoute.delete(routeKey);
        return;
      }
      settle();
    });
    return () => {
      offTransition();
      offFocus();
      offBlur();
    };
  }, [elapsedMs, navigation, revealTotalMs, routeKey]);

  const clock = useMemo<EgPageContentRevealClock>(
    () => ({ elapsedMs, reduceMotion }),
    [elapsedMs, reduceMotion],
  );

  return (
    <EgPageContentRevealContext.Provider value={clock}>{children}</EgPageContentRevealContext.Provider>
  );
}

export function useEgPageContentRevealClock(): EgPageContentRevealClock | null {
  return useContext(EgPageContentRevealContext);
}

/** 自动块（`EgPageContentRevealAutoBlock`）· 块内出现手写行或静态标记即让位（不叠两层动画）。 */
const EgPageContentRevealAutoBlockContext = createContext<SharedValue<number> | null>(null);

function useClaimAutoBlock() {
  const claims = useContext(EgPageContentRevealAutoBlockContext);
  useLayoutEffect(() => {
    if (!claims) return;
    claims.value += 1;
    return () => {
      claims.value -= 1;
    };
  }, [claims]);
}

export function EgPageContentRevealRow({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  useClaimAutoBlock();
  const clock = useContext(EgPageContentRevealContext);
  const disableWaveTranslate = Platform.OS === 'android';
  const style = useAnimatedStyle(() => {
    if (!clock) {
      return {};
    }
    return pageContentRowStyle(
      clock.elapsedMs.value,
      Math.min(index, PAGE_CONTENT_REVEAL_STAGGER_CAP),
      clock.reduceMotion,
      disableWaveTranslate,
    );
  }, [clock, disableWaveTranslate, index]);

  if (!clock) {
    return <>{children}</>;
  }

  return (
    <EgPageContentRevealAutoBlockContext.Provider value={null}>
      <Animated.View style={style}>{children}</Animated.View>
    </EgPageContentRevealAutoBlockContext.Provider>
  );
}

/** 不参与内容波浪的块（如与触发卡片衔接的 Hero）· 所在自动块随之静止。 */
export function EgPageContentRevealStatic({ children }: { children: ReactNode }) {
  useClaimAutoBlock();
  return <>{children}</>;
}

/**
 * `EgPageShotContent` 直接子节点自动逐块波浪；块内含 `EgPageContentRevealRow` / `EgPageContentRevealStatic` 时整块静止。
 */
export function EgPageContentRevealAutoBlock({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  const clock = useContext(EgPageContentRevealContext);
  const claims = useSharedValue(0);
  const disableWaveTranslate = Platform.OS === 'android';
  const style = useAnimatedStyle(() => {
    if (!clock || claims.value > 0) {
      return { opacity: 1, transform: [{ translateY: 0 }] };
    }
    return pageContentRowStyle(
      clock.elapsedMs.value,
      Math.min(index, PAGE_CONTENT_REVEAL_STAGGER_CAP),
      clock.reduceMotion,
      disableWaveTranslate,
    );
  }, [claims, clock, disableWaveTranslate, index]);

  if (!clock) {
    return <>{children}</>;
  }

  return (
    <EgPageContentRevealAutoBlockContext.Provider value={claims}>
      <Animated.View style={style}>{children}</Animated.View>
    </EgPageContentRevealAutoBlockContext.Provider>
  );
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
  const navigation = useContext(NavigationContext) as NavigationProp<ParamListBase> | undefined;
  const [fromNav, setFromNav] = useState(() =>
    navigation ? readEgContentWaveFromNavigation(navigation) : false,
  );
  useEffect(() => {
    if (!navigation) {
      setFromNav(false);
      return;
    }
    const read = () => {
      setFromNav(readEgContentWaveFromNavigation(navigation));
    };
    read();
    const offFocus = navigation.addListener('focus', read);
    return offFocus;
  }, [navigation]);
  return scope || fromNav;
}