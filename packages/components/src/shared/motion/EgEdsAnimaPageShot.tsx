import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Dimensions, Platform, StatusBar, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  type GestureType,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ScreenStack,
  ScreenStackHeaderLeftView,
  ScreenStackHeaderRightView,
  ScreenStackItem,
} from 'react-native-screens';
import { scheduleOnRN } from 'react-native-worklets';

import { GlassContainer } from '../../atoms/glass/GlassContainer.js';
import { triggerGlassPressHaptic } from '../../atoms/glass/glassPressHaptic.js';
import { shouldUseEgGlassCapsuleNativeStack } from '../../molecules/button/button-glass/EgGlassCapsule.js';
import { EgInputControlAccessoryScreenHost } from '../../molecules/button/link/input-control/egInputControlAccessoryOutlet.js';
import { EgPageShotPullBridgeProvider } from './egPageShotInteraction.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../theme/index.js';
import { EgNavBar, shouldUseEgNavBarNativeStack } from '../../organisms/tab-bar/nav-bar/EgNavBar.js';
import type { EgNavBarAction, EgNavBarScrollEdgeEffect } from '../../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import { EgNavBarScrollEdgeContext, type EgNavBarScrollEdgeHost } from '../../organisms/tab-bar/nav-bar/useEgNavBarScroll.js';
import { EgNavBarActionView } from '../../organisms/tab-bar/nav-bar/EgNavBarActionView.js';
import {
  EG_NAV_BAR_PADDING_BOTTOM,
  EG_NAV_BAR_PADDING_HORIZONTAL,
  EG_NAV_BAR_PADDING_TOP,
  egNavBarScrollContentReserve,
} from '../../organisms/tab-bar/nav-bar/egNavBarMetrics.js';
import {
  egNavBarNativeScrollEdgeEffects,
  egNavBarNativeStackOptions,
} from '../../organisms/tab-bar/nav-bar/egNavBarNativeStackOptions.js';
import { EG_NAV_BAR_NATIVE_SCROLL_EDGE_HIDE_MS } from '../../organisms/tab-bar/nav-bar/egNavBarNativeScrollEdge.js';
import { EgEdsAnimaPress } from './EgEdsAnimaPress.js';
import { EgEdsAnimaOverlayModal } from './overlayModal.js';
import { EgSideToolbarColumn } from '../EgSideToolbarColumn.js';
import { useEgSideToolbarHost } from '../sideToolbar.js';
import { PAGE_STACK_MAX_DEPTH, PageStackLayer, usePageStack } from './pageStack.js';
import {
  EG_PAGE_CONTENT_REVEAL_FULL_MS,
  EgPageContentRevealClockProvider,
  type EgPageContentRevealClock,
} from './EgPageContentReveal.js';
import {
  pageShotBodyInStartRatio,
  pageShotCloseLaunchVelocity,
  pageShotCloseSpringConfig,
  pageShotFrame,
  pageShotMorphProgressRatio,
  pageShotOpenSpringConfig,
  type PageShotRect,
} from './pageShotMotion.js';

/**
 * `motion-ratio-page-shot-morph` · 0 = 触发稿，1 = 根页稿。
 * 收回时交叉窗上移一个 span：起步段速度快、两稿叠影一闪而过；
 * 落位前的慢速尾段只剩触发稿，不出现根页 / 触发稿半透明叠影（发糊）。
 */
function pageShotMorphT(progressValue: number, closing: boolean) {
  'worklet';
  const span = Math.max(1e-4, pageShotMorphProgressRatio);
  const from = closing ? span : 0;
  return Math.min(1, Math.max(0, (progressValue - from) / span));
}

const REDUCED_FADE_MS = 180;
const EDGE_SWIPE_WIDTH = 24;
/** 长按激活拖拽关闭（同 EgSheets 内容区长按）· 激活前移动超 10pt 即让给滚动。 */
const LONG_PRESS_DRAG_MS = 350;

/** 停顶 Pan 向下激活（轻扫）· 向上 fail 让给滚动。 */
const PULL_ACTIVE_Y = 4;
const PULL_FAIL_UP_Y = 6;
/** 触发元素几何 · 整页自此展开、收起飞回此处（卡片 / 按钮 / 列表行…动效一致）。 */
export type EgEdsAnimaPageShotSource = {
  id: string;
  rect: PageShotRect;
  radius: number;
  /** 触发元素外观（`morph` 时）· 外壳近触发尺寸时显示。 */
  morph?: ReactNode;
  /** 收起前重量触发元素 · 弹层盖住期间下层页面若位移（滚动 / 安全区变化），飞回真实位置。 */
  remeasure?: (callback: (rect: PageShotRect) => void) => void;
};

export type EgEdsAnimaPageShotRootApi = {
  /** 呈现中的触发元素（收回完成、Modal 隐藏前保持不变）。 */
  source: EgEdsAnimaPageShotSource;
  /** 弹层内推入下一页（motion-page）· 由 `renderPage` 渲染；未传 `renderPage` 时无效。 */
  push: (pageKey: string) => void;
  close: () => void;
  /** 根页正文层样式；内容波浪由壳层时钟驱动，业务把触发元素外的正文放在此层。 */
  bodyStyle: ReturnType<typeof useAnimatedStyle>;
  /**
   * 触发元素稿面权重 · `motion-ratio-page-shot-morph`。
   * progress 0 = 1（仅触发稿），越过 morph 窗 = 0。供业务把不同元素交叉淡化，勿再叠一层居中定格的整卡。
   */
  sourceFaceStyle: ReturnType<typeof useAnimatedStyle>;
  /** 根页稿面权重 · 与 `sourceFaceStyle` 互补（同一 morph 窗）。 */
  pageFaceStyle: ReturnType<typeof useAnimatedStyle>;
  /** 顶栏底边距弹层顶（状态栏 + NavBar）· 不滚动内容的 `paddingTop`。 */
  topInset: number;
  /** 滚动内容 `contentContainerStyle.paddingTop`（iOS 26+ 为 0 · 系统自动避让栏）。 */
  scrollTopInset: number;
  /** 滚动内容 ScrollView `contentInsetAdjustmentBehavior`（iOS 26+ `automatic` · 其余 `never`）。 */
  contentInsetAdjustmentBehavior: 'automatic' | 'never';
};

export type EgEdsAnimaPageShotPageApi = {
  source: EgEdsAnimaPageShotSource;
  pageKey: string;
  /** 0 = 弹层根页之上的第一层。 */
  depth: number;
  /** 已到最大层数时为 false。 */
  canPush: boolean;
  push: (pageKey: string) => void;
  back: () => void;
  close: () => void;
  /** 同 `EgEdsAnimaPageShotRootApi` 三项。 */
  topInset: number;
  scrollTopInset: number;
  contentInsetAdjustmentBehavior: 'automatic' | 'never';
};

export type EgEdsAnimaPageShotProps = {
  mode: ThemeMode;
  /** 弹层根页底色；可按呈现中的触发元素取色。默认 `page`。 */
  background?: string | ((source: EgEdsAnimaPageShotSource) => string);
  renderRoot: (api: EgEdsAnimaPageShotRootApi) => ReactNode;
  /** 弹层内左右切换的页面（motion-page）。 */
  renderPage?: (api: EgEdsAnimaPageShotPageApi) => ReactNode;
  /**
   * NavBar 标题 · `pageKey` 为 `null` 即弹层根页。缺省无标题（仅返回 / 关闭）。
   * iOS 26+ 系统 `UINavigationBar`（系统 push / pop · 侧滑返回）；Android · iOS ≤25 `EgNavBar`。
   */
  title?: (source: EgEdsAnimaPageShotSource, pageKey: string | null) => string | undefined;
  /**
   * 根页滚入栏下时的 scroll edge（同 EgNavBar / EgSheets）· 静止 `hidden` · 滚入 `soft`（默认）或 `hard`。
   * 由 `EgPageShotScroll` / `EgPageShotContent` 滚动经 `useEgNavBarScroll` 驱动。
   */
  scrollEdgeEffect?: EgNavBarScrollEdgeEffect;
  /**
   * 内容逐行波浪（`offset-page-content-y` · `spring.page-content-wave`）· 默认开。
   * 根页随壳接近铺满（`ratio-page-shot-body-in-start`）起播，弹层内子页推入即播；内容块包 `EgPageContentRevealRow`。
   */
  contentWave?: boolean;
  /**
   * 长按后下滑关页（任意滚动位置 · 默认开启）。关闭后仅保留停顶下拉关页 + 左缘侧滑。
   */
  longPressDismiss?: boolean;
  children: ReactNode;
};

export type EgEdsAnimaPageShotTriggerProps = {
  /** 同一 `EgEdsAnimaPageShot` 内唯一。 */
  id: string;
  /** `capsule` = 实测高度一半。 */
  radius: number | 'capsule';
  stretch?: boolean;
  /** 弹层根页顶部与触发元素外观不同（按钮 / 行）→ 外壳近触发尺寸时叠出触发元素外观。卡片类（根页即卡片放大）无需。 */
  morph?: boolean;
  accessibilityLabel?: string;
  children: ReactNode;
};

type PageShotContextValue = {
  open: (source: EgEdsAnimaPageShotSource) => void;
  /** 弹层盖住页面期间隐藏的触发元素。 */
  hiddenId: string | null;
};

const PageShotContext = createContext<PageShotContextValue | null>(null);

const PAGE_SHOT_ROOT_SCROLL_HOST_INDEX = -1;

type MeasurableNode = {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void;
};

/**
 * 触发元素 frame → 弹层坐标：Android `measureInWindow` 扣除窗口可见区顶（状态栏），
 * 弹层 Modal `statusBarTranslucent` 以屏幕顶为原点，须补回状态栏高。
 */
function measureShotRect(node: MeasurableNode | null, callback: (rect: PageShotRect) => void) {
  const offsetY =
    Platform.OS === 'android' ? ((StatusBar as unknown as { currentHeight?: number }).currentHeight ?? 0) : 0;
  node?.measureInWindow((x, y, width, height) => callback({ x, y: y + offsetY, width, height }));
}

/**
 * page-shot 触发元素 · 量不缩放的外层（press 回弹中 frame 偏小）；弹层呈现期间隐藏自身。
 * 须置于 `EgEdsAnimaPageShot` 内。
 */
export function EgEdsAnimaPageShotTrigger({
  id,
  radius,
  stretch = false,
  morph = false,
  accessibilityLabel,
  children,
}: EgEdsAnimaPageShotTriggerProps) {
  const context = useContext(PageShotContext);
  if (!context) throw new Error('EgEdsAnimaPageShotTrigger must be rendered inside EgEdsAnimaPageShot');
  const ref = useRef<MeasurableNode | null>(null);
  return (
    <View
      ref={(node) => {
        ref.current = node as unknown as MeasurableNode | null;
      }}
      collapsable={false}
      style={{ alignSelf: stretch ? 'stretch' : 'center', opacity: context.hiddenId === id ? 0 : 1 }}
    >
      <EgEdsAnimaPress
        pressScaleDirection="down"
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={() =>
          measureShotRect(ref.current, (rect) =>
            context.open({
              id,
              rect,
              radius: radius === 'capsule' ? rect.height / 2 : radius,
              morph: morph ? children : undefined,
              remeasure: (callback) => measureShotRect(ref.current, callback),
            }),
          )
        }
      >
        {children}
      </EgEdsAnimaPress>
    </View>
  );
}

/**
 * motion-page-shot · EdsSemanticAnima('page-shot')
 * 自触发元素（`EgEdsAnimaPageShotTrigger`）frame 展开整页 · 圆角收到 radius-page-shot · 背后压暗 · 正文后段逐行波浪；弹层内嵌 motion-page 页面栈；
 * 关闭 / 下拉 / 根页左缘侧滑跟手缩小，松手飞回触发元素（recipe page-shot-dismiss）；
 * 当前页滚动区停在顶部时，长按任意处即可下拉关闭（滚动区经 `useEgNavBarScroll().onScroll` 上报位置）。
 * 置于横向 `EgSplitPage` 内时：只铺内容区、不盖侧边工具栏（TabBar 保留），关闭 / 返回接管工具栏操作位。
 */
export function EgEdsAnimaPageShot({
  mode,
  background,
  renderRoot,
  renderPage,
  title,
  scrollEdgeEffect,
  contentWave = true,
  longPressDismiss = true,
  children,
}: EgEdsAnimaPageShotProps) {
  const [source, setSource] = useState<EgEdsAnimaPageShotSource | null>(null);
  const [covering, setCovering] = useState(false);
  const context = useMemo<PageShotContextValue>(
    () => ({ open: setSource, hiddenId: covering ? (source?.id ?? null) : null }),
    [covering, source],
  );
  return (
    <PageShotContext.Provider value={context}>
      {children}
      <PageShotLayer
        mode={mode}
        source={source}
        background={background}
        onCoveringChange={setCovering}
        onClosed={() => setSource(null)}
        renderRoot={renderRoot}
        renderPage={renderPage}
        title={title}
        scrollEdgeEffect={scrollEdgeEffect}
        contentWave={contentWave}
        longPressDismiss={longPressDismiss}
      />
    </PageShotContext.Provider>
  );
}

function PageShotLayer({
  mode,
  source,
  background,
  onCoveringChange,
  onClosed,
  renderRoot,
  renderPage,
  title,
  scrollEdgeEffect,
  contentWave,
  longPressDismiss,
}: {
  mode: ThemeMode;
  source: EgEdsAnimaPageShotSource | null;
  background: EgEdsAnimaPageShotProps['background'];
  onCoveringChange: (covering: boolean) => void;
  onClosed: () => void;
  renderRoot: EgEdsAnimaPageShotProps['renderRoot'];
  renderPage: EgEdsAnimaPageShotProps['renderPage'];
  title: EgEdsAnimaPageShotProps['title'];
  scrollEdgeEffect: EgEdsAnimaPageShotProps['scrollEdgeEffect'];
  contentWave: boolean;
  longPressDismiss: boolean;
}) {
  const colors = getThemeColors(mode);
  const native = shouldUseEgNavBarNativeStack();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  /** 宿主（EgSplitPage）横向侧边工具栏 — 弹层舞台让出该条，关闭 / 返回移入工具栏。 */
  const toolbar = useEgSideToolbarHost();
  const toolbarWidth = toolbar?.width ?? 0;
  /** 舞台相对窗口的水平偏移（工具栏在左时）· 触发元素 `measureInWindow` 须扣除。 */
  const stageOffsetX = toolbar?.edge === 'left' ? toolbarWidth : 0;
  const toStage = (rect: PageShotRect): PageShotRect =>
    stageOffsetX ? { ...rect, x: rect.x - stageOffsetX } : rect;
  /** 弹层宿主实测尺寸优先 · Android `window` 不含导航栏，外壳会短一截。 */
  const [hostSize, setHostSize] = useState<{ width: number; height: number } | null>(null);
  const pendingHostSizeRef = useRef<{ width: number; height: number } | null>(null);
  const windowSize = Dimensions.get(Platform.OS === 'android' ? 'screen' : 'window');
  const fallbackSize = { width: windowSize.width - toolbarWidth, height: windowSize.height };
  const pageWidth = hostSize?.width ?? fallbackSize.width;
  const pageHeight = hostSize?.height ?? fallbackSize.height;
  /** 展开 spring 中勿 React 重排 · 几何走 shared value（iOS 26+ 不测 host，故更平滑）。 */
  const pageWidthSv = useSharedValue(fallbackSize.width);
  const pageHeightSv = useSharedValue(fallbackSize.height);
  const sourceRectSv = useSharedValue<PageShotRect>({ x: 0, y: 0, width: 0, height: 0 });
  const sourceRadiusSv = useSharedValue(0);
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  const fade = useSharedValue(1);
  const scrollOffsetYSv = useSharedValue(0);
  const closeScrollStartYSv = useSharedValue(0);
  const closeProgressStartSv = useSharedValue(1);
  const closeScrollArmedSv = useSharedValue(false);
  const pages = usePageStack(reduceMotion);
  /** iOS 26+ 系统栈页（push / pop 动画由 UINavigationController 承担）。 */
  const [nativeStack, setNativeStack] = useState<string[]>([]);
  /** 无标题根页 floating · 仅在有 push 后才挂 `PageShotNativeStack`，避免每次展开落位根树互换导致浮层关闭钮玻璃态不一致。 */
  const [nativeStackEngaged, setNativeStackEngaged] = useState(false);
  const stack = native ? nativeStack : pages.stack;
  const [nativeBarHeight, setNativeBarHeight] = useState(0);
  const measureHost = (event: LayoutChangeEvent) => {
    if (native) return;
    const { width, height } = event.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    pageWidthSv.value = width;
    pageHeightSv.value = height;
    pendingHostSizeRef.current = { width, height };
    if (openSettledSv.value) {
      setHostSize((prev) => (prev?.width === width && prev?.height === height ? prev : { width, height }));
    }
  };
  /** 展开 spring 落位前 · 避免原生栏高 / inset 在入场中重排。 */
  const [openSettled, setOpenSettled] = useState(false);
  const openSettledSv = useSharedValue(false);
  /** 收回飞行中 · 关闭钮随整页缩回，不提前撤下。 */
  const [closing, setClosing] = useState(false);
  const closingSv = useSharedValue(false);
  /** 根页内容波浪时钟 · 展开越过正文起点后起播，每场只播一次。 */
  const waveActive = contentWave && !reduceMotion;
  const rootRevealMs = useSharedValue(0);
  const rootRevealStartedSv = useSharedValue(false);
  useAnimatedReaction(
    () => progress.value >= pageShotBodyInStartRatio && !closingSv.value,
    (reached) => {
      if (!reached || rootRevealStartedSv.value) return;
      rootRevealStartedSv.value = true;
      rootRevealMs.value = withTiming(EG_PAGE_CONTENT_REVEAL_FULL_MS, {
        duration: EG_PAGE_CONTENT_REVEAL_FULL_MS,
        easing: Easing.linear,
      });
    },
  );
  const rootRevealClock = useMemo<EgPageContentRevealClock>(
    () => ({ elapsedMs: rootRevealMs, reduceMotion: false }),
    [rootRevealMs],
  );
  /** 各页滚动区是否停在顶部（键 -1 = 根页）· 未上报视为顶部。 */
  const [atTopByPage, setAtTopByPage] = useState<Record<number, boolean>>({});
  const topInset = native && nativeBarHeight > 0 ? nativeBarHeight : egNavBarScrollContentReserve(insets.top);
  /** 呈现中的触发元素 — 收回完成后仍保留到 Modal 隐藏，避免末帧几何 / 内容回退。 */
  const [shown, setShown] = useState<EgEdsAnimaPageShotSource | null>(source);
  /** 收回落位已交还触发元素：`morph` 外观与原位触发元素同一次提交切换，不叠帧（半透明触发元素叠两层会闪）。 */
  const [handedOff, setHandedOff] = useState(false);
  /** 收起前重量的触发元素 frame（覆盖 `shown.rect`）。 */
  const [landRect, setLandRect] = useState<PageShotRect | null>(null);
  const [chromeSession, setChromeSession] = useState(0);
  /** 与 `chromeSession` 同轨 · 展开 spring 回调只认当前场次，避免关页后陈旧回调把 `openSettled` 顶真。 */
  const chromeSessionSv = useSharedValue(0);
  if (source && source !== shown) {
    setShown(source);
    setHandedOff(false);
    setLandRect(null);
    setClosing(false);
    closingSv.value = false;
    scrollOffsetYSv.value = 0;
    closeScrollArmedSv.value = false;
    closeScrollStartYSv.value = 0;
    const nextChromeSession = chromeSession + 1;
    chromeSessionSv.value = nextChromeSession;
    setChromeSession(nextChromeSession);
    setOpenSettled(false);
    openSettledSv.value = false;
    setNativeBarHeight(0);
    setNativeStack([]);
    setNativeStackEngaged(false);
    progress.value = 0;
    fade.value = 1;
    drag.value = 0;
    rootRevealMs.value = 0;
    rootRevealStartedSv.value = false;
  }

  useEffect(() => {
    if (openSettled && pendingHostSizeRef.current && !native) {
      const { width, height } = pendingHostSizeRef.current;
      setHostSize((prev) => (prev?.width === width && prev?.height === height ? prev : { width, height }));
    }
  }, [native, openSettled]);

  useEffect(() => {
    if (!source) {
      setOpenSettled(false);
      openSettledSv.value = false;
      setClosing(false);
      closingSv.value = false;
      setNativeBarHeight(0);
      drag.value = 0;
      progress.value = 0;
      return;
    }
    setClosing(false);
    closingSv.value = false;
    closeScrollArmedSv.value = false;
    closeScrollStartYSv.value = 0;
    scrollOffsetYSv.value = 0;
    pageWidthSv.value = hostSize?.width ?? fallbackSize.width;
    pageHeightSv.value = hostSize?.height ?? fallbackSize.height;
    drag.value = 0;
    if (reduceMotion) {
      progress.value = 1;
      fade.value = 0;
      fade.value = withTiming(1, { duration: REDUCED_FADE_MS });
      setOpenSettled(true);
      openSettledSv.value = true;
      return;
    }
    fade.value = 1;
    progress.value = 0;
    setOpenSettled(false);
    openSettledSv.value = false;
    const sessionAtOpen = chromeSession;
    chromeSessionSv.value = chromeSession;
    progress.value = withSpring(1, pageShotOpenSpringConfig, (finished) => {
      'worklet';
      if (finished && chromeSessionSv.value === sessionAtOpen) {
        openSettledSv.value = true;
        scheduleOnRN(setOpenSettled, true);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, chromeSession]);

  useEffect(() => {
    if (nativeStack.length > 0) setNativeStackEngaged(true);
  }, [nativeStack.length]);

  const presented = shown !== null;
  useEffect(() => (toolbar && presented ? toolbar.cover() : undefined), [presented, toolbar]);

  /**
   * 先恢复原位触发元素（外壳此刻与其重合），同一次提交撤下 `morph` 外观；隔两帧再撤 Modal，避免中间帧空缺 / 回退。
   */
  const finishClose = () => {
    onCoveringChange(false);
    setHandedOff(true);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        pages.reset();
        setNativeStack([]);
        setAtTopByPage({});
        drag.value = 0;
        closeScrollArmedSv.value = false;
        closeScrollStartYSv.value = 0;
        scrollOffsetYSv.value = 0;
        setOpenSettled(false);
        openSettledSv.value = false;
        setNativeStackEngaged(false);
        setShown(null);
        onClosed();
        requestAnimationFrame(() => {
          setClosing(false);
          closingSv.value = false;
        });
      }),
    );
  };

  const armCloseScrollSync = () => {
    const y = scrollOffsetYSv.value;
    if (y > 0.5) {
      closeScrollStartYSv.value = y;
      closeProgressStartSv.value = Math.max(1e-4, progress.value);
      closeScrollArmedSv.value = true;
    } else {
      closeScrollArmedSv.value = false;
    }
  };

  const close = (velocity = 0) => {
    armCloseScrollSync();
    drag.value = 0;
    closingSv.value = true;
    setClosing(true);
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(finishClose);
    };
    if (reduceMotion) {
      fade.value = withTiming(0, { duration: REDUCED_FADE_MS }, done);
      return;
    }
    const flyBack = () => {
      progress.value = withSpring(
        0,
        { ...pageShotCloseSpringConfig, velocity: Math.min(velocity, -pageShotCloseLaunchVelocity) },
        done,
      );
    };
    if (!shown?.remeasure) {
      flyBack();
      return;
    }
    shown.remeasure((next) => {
      if (next.width > 0 && next.height > 0) {
        const staged = toStage(next);
        sourceRectSv.value = staged;
        setLandRect(staged);
      }
      flyBack();
    });
  };

  const push = (pageKey: string) => {
    if (!renderPage) return;
    if (!native) {
      pages.push(pageKey);
      return;
    }
    setNativeStack((prev) => (prev.length >= PAGE_STACK_MAX_DEPTH ? prev : [...prev, pageKey]));
  };
  const back = () => (native ? setNativeStack((prev) => prev.slice(0, -1)) : pages.back());

  const depth = stack.length;
  useEffect(() => {
    setAtTopByPage((prev) => {
      const kept = Object.entries(prev).filter(([key]) => Number(key) < depth);
      return kept.length === Object.keys(prev).length ? prev : Object.fromEntries(kept);
    });
  }, [depth]);
  const topScrollIndex = stack.length === 0 ? -1 : stack.length - 1;
  const scrollAtTopSv = useSharedValue(true);
  const topScrollIndexRef = useRef(topScrollIndex);
  topScrollIndexRef.current = topScrollIndex;
  const setAtTop = useCallback(
    (index: number, atTop: boolean) => {
      if (index === topScrollIndexRef.current) {
        scrollAtTopSv.value = atTop;
      }
      setAtTopByPage((prev) => (prev[index] === atTop ? prev : { ...prev, [index]: atTop }));
    },
    [scrollAtTopSv],
  );
  useEffect(() => {
    scrollAtTopSv.value = atTopByPage[topScrollIndex] ?? true;
  }, [atTopByPage, topScrollIndex, scrollAtTopSv]);
  const [hostScrollEdge, setHostScrollEdge] = useState<Record<number, EgNavBarScrollEdgeEffect>>({});
  const hostOf = useCallback(
    (index: number, settled = true): EgNavBarScrollEdgeHost => ({
      setEdge: (effect) => {
        setHostScrollEdge((prev) => (prev[index] === effect ? prev : { ...prev, [index]: effect }));
      },
      setAtTop: (atTop) => setAtTop(index, atTop),
      settled,
    }),
    [setAtTop],
  );
  const rootHostEdge = hostScrollEdge[PAGE_SHOT_ROOT_SCROLL_HOST_INDEX] ?? 'hidden';
  const [nativeRootTopEdge, setNativeRootTopEdge] = useState<EgNavBarScrollEdgeEffect>('hidden');
  useEffect(() => {
    if (rootHostEdge !== 'hidden') {
      setNativeRootTopEdge(rootHostEdge);
      return undefined;
    }
    const timer = setTimeout(
      () => setNativeRootTopEdge('hidden'),
      EG_NAV_BAR_NATIVE_SCROLL_EDGE_HIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [rootHostEdge]);
  useEffect(() => {
    if (!shown) setHostScrollEdge({});
  }, [shown]);

  const enabled = shown !== null && !reduceMotion;
  const scrollNative = useMemo(() => Gesture.Native(), []);
  const dragRange = pageHeight * 0.35;
  const dismissDistance = pageHeight * 0.15;

  const followDown = (translationY: number) => {
    'worklet';
    drag.value = Math.min(1, Math.max(0, translationY / dragRange));
  };
  const releaseDown = (translationY: number, velocityY: number) => {
    'worklet';
    const shouldDismiss = translationY > dismissDistance;
    if (shouldDismiss) {
      scheduleOnRN(close, -velocityY / pageHeight);
    } else {
      drag.value = withSpring(0, pageShotOpenSpringConfig);
    }
  };

  const buildDismissDown = useCallback(
    (scrollGesture: GestureType, allowPageShotDismiss: boolean, withLongPress: boolean) => {
      const pullDown = Gesture.Pan()
        .enabled(enabled && allowPageShotDismiss)
        .activeOffsetY(PULL_ACTIVE_Y)
        .failOffsetY(-PULL_FAIL_UP_Y)
        .failOffsetX([-24, 24])
        .simultaneousWithExternalGesture(scrollGesture)
        .onUpdate((event) => {
          'worklet';
          if (!openSettledSv.value || !scrollAtTopSv.value || event.translationY <= 0) return;
          followDown(event.translationY);
        })
        .onEnd((event) => {
          'worklet';
          if (!openSettledSv.value || !scrollAtTopSv.value) return;
          releaseDown(event.translationY, event.velocityY);
        });

      /** 全屏 / 任意滚动位置 · 长按后下滑关页（不要求停顶）；轻扫下拉仍仅停顶。 */
      const longPressDrag = Gesture.Pan()
        .enabled(enabled && allowPageShotDismiss)
        .activateAfterLongPress(LONG_PRESS_DRAG_MS)
        .failOffsetY(-PULL_FAIL_UP_Y)
        .simultaneousWithExternalGesture(scrollGesture)
        .onStart(() => {
          'worklet';
          if (!openSettledSv.value) return;
          scheduleOnRN(triggerGlassPressHaptic);
        })
        .onUpdate((event: { translationY: number }) => {
          'worklet';
          if (!openSettledSv.value) return;
          followDown(event.translationY);
        })
        .onEnd((event: { translationY: number; velocityY: number }) => {
          'worklet';
          if (!openSettledSv.value) return;
          releaseDown(event.translationY, event.velocityY);
        });

      return (withLongPress ? Gesture.Exclusive(longPressDrag, pullDown) : pullDown) as unknown as GestureType;
    },
    // `followDown` / `releaseDown` / `close` 有意每帧闭包 · 与展开前实现一致。
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, openSettledSv, scrollAtTopSv],
  );

  const allowPageShotDismiss = stack.length === 0;
  /** 非 Scroll 区（Hero / 栏空白）· 与内容区同套长按，不并联 scrollNative。 */
  const longPressDismissShell = useMemo(() => {
    const pan = Gesture.Pan()
      .enabled(enabled && allowPageShotDismiss)
      .activateAfterLongPress(LONG_PRESS_DRAG_MS)
      .failOffsetX([-24, 24])
      .onStart(() => {
        'worklet';
        if (!openSettledSv.value) return;
        scheduleOnRN(triggerGlassPressHaptic);
      })
      .onUpdate((event: { translationY: number }) => {
        'worklet';
        if (!openSettledSv.value) return;
        followDown(event.translationY);
      })
      .onEnd((event: { translationY: number; velocityY: number }) => {
        'worklet';
        if (!openSettledSv.value) return;
        releaseDown(event.translationY, event.velocityY);
      });
    return pan;
  }, [allowPageShotDismiss, enabled, openSettledSv]);
  const dismissDownShell = useMemo(
    () => buildDismissDown(scrollNative, allowPageShotDismiss, false),
    [allowPageShotDismiss, buildDismissDown, scrollNative],
  );
  const dismissDownScroll = useMemo(
    () => buildDismissDown(scrollNative, allowPageShotDismiss, longPressDismiss),
    [allowPageShotDismiss, buildDismissDown, longPressDismiss, scrollNative],
  );

  const rootEdgeSwipe = useMemo(
    () =>
      Gesture.Pan()
        .enabled(enabled && stack.length === 0)
        .hitSlop({ left: 0, width: EDGE_SWIPE_WIDTH })
        .activeOffsetX(10)
        .failOffsetY([-12, 12])
        .onUpdate((event) => {
          'worklet';
          if (!openSettledSv.value) return;
          drag.value = Math.min(1, Math.max(0, event.translationX / (pageWidth * 0.5)));
        })
        .onEnd((event) => {
          'worklet';
          if (!openSettledSv.value) return;
          if (event.translationX + event.velocityX * 0.2 > pageWidth * 0.25) {
            scheduleOnRN(close, -event.velocityX / pageWidth);
          } else {
            drag.value = withSpring(0, pageShotOpenSpringConfig);
          }
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, openSettledSv, pageWidth, stack.length],
  );

  /** 壳层手势常挂 · 展开阶段在 worklet 内读 `openSettledSv`，避免 React `openSettled` 未提交时误用 `Gesture.Native()`。 */
  const shotShellGestures = useMemo(
    () =>
      allowPageShotDismiss && enabled
        ? longPressDismiss
          ? Gesture.Simultaneous(longPressDismissShell, dismissDownShell, rootEdgeSwipe)
          : Gesture.Simultaneous(dismissDownShell, rootEdgeSwipe)
        : Gesture.Native(),
    [
      allowPageShotDismiss,
      dismissDownShell,
      enabled,
      longPressDismiss,
      longPressDismissShell,
      rootEdgeSwipe,
    ],
  );

  const rect = landRect ?? (shown ? toStage(shown.rect) : { x: 0, y: 0, width: pageWidth, height: pageHeight });
  const radius = shown?.radius ?? 0;
  useEffect(() => {
    sourceRectSv.value = rect;
    sourceRadiusSv.value = radius;
  }, [rect, radius, sourceRadiusSv, sourceRectSv]);
  const hasMorph = shown?.morph != null;
  const shotFrame = useDerivedValue(() =>
    pageShotFrame(
      progress.value,
      drag.value,
      sourceRectSv.value,
      pageWidthSv.value,
      pageHeightSv.value,
      sourceRadiusSv.value,
      closingSv.value,
    ),
  );
  const shotFrameAtProgress = useDerivedValue(() =>
    pageShotFrame(
      progress.value,
      0,
      sourceRectSv.value,
      pageWidthSv.value,
      pageHeightSv.value,
      sourceRadiusSv.value,
      closingSv.value,
    ),
  );
  const pageColor = colors.page as string;
  const shellBackground =
    typeof background === 'function'
      ? shown
        ? background(shown)
        : 'transparent'
      : (background ?? pageColor);

  const frameStyle = useAnimatedStyle(() => {
    const frame = shotFrame.value;
    return {
      left: frame.left,
      top: frame.top,
      width: frame.width,
      height: frame.height,
      borderRadius: frame.borderRadius,
      opacity: fade.value,
      transform: [{ scale: frame.scale }],
    };
  });
  const contentStyle = useAnimatedStyle(() => {
    const scale = shotFrameAtProgress.value.contentScale;
    const pw = pageWidthSv.value;
    const ph = pageHeightSv.value;
    return {
      transform: [
        { translateX: (-pw * (1 - scale)) / 2 },
        { translateY: (-ph * (1 - scale)) / 2 },
        { scale },
      ],
    };
  });
  const bodyStyle = useAnimatedStyle(() => ({
    opacity: 1,
  }));
  const rootBarStyle = useAnimatedStyle(() => {
    if (closingSv.value) {
      // 收回：关闭钮随整页缩回，落位前消失。
      return { opacity: progress.value >= pageShotMorphProgressRatio ? 1 : 0 };
    }
    return { opacity: progress.value >= pageShotBodyInStartRatio ? 1 : 0 };
  });
  /** 触发元素外观按触发元素原尺寸排版、居中于外壳，只做 transform · 飞行中不随外壳宽高逐帧重排。 */
  const morphStyle = useAnimatedStyle(() => ({
    opacity: 1 - pageShotMorphT(progress.value, closingSv.value),
    transform: [{ scale: shotFrameAtProgress.value.land }],
  }));
  /** 有 morph 时外壳底色 + 页面内容与触发元素外观交叉淡化：进度 0 时外壳即触发元素本身。 */
  const pageLayerStyle = useAnimatedStyle(() => ({
    opacity: hasMorph ? pageShotMorphT(progress.value, closingSv.value) : 1,
  }));
  /** 业务侧元素交叉淡化（与 morph 窗同一 token）· 不依赖触发器 `morph` 快照。 */
  const sourceFaceStyle = useAnimatedStyle(() => ({
    opacity: 1 - pageShotMorphT(progress.value, closingSv.value),
  }));
  const pageFaceStyle = useAnimatedStyle(() => ({
    opacity: pageShotMorphT(progress.value, closingSv.value),
  }));
  const dimStyle = useAnimatedStyle(() => ({
    opacity: shotFrameAtProgress.value.dim * fade.value,
  }));

  const dimColor = colors['material-same-black'] as string;

  const closeAction: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-close',
    accessibilityLabel: '关闭',
    onPress: () => close(),
    size: 'md',
  };
  const backAction: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-arrow-left-ios',
    accessibilityLabel: '返回',
    onPress: back,
    size: 'md',
  };
  const titleOf = (pageKey: string | null) => (shown && title ? title(shown, pageKey) : undefined);
  const rootTitle = titleOf(null)?.trim();
  /** iOS 26+ 根页一律浮层 NavBar（无标题：玻璃关闭钮；有标题：EgNavBar + 关闭）。系统栈仅在有 push 后接管子页。 */
  const rootUsesOverlayBar = native;
  const resolvedTopInset =
    rootUsesOverlayBar || !native ? egNavBarScrollContentReserve(insets.top) : topInset;
  const insetApi = {
    topInset: resolvedTopInset,
    scrollTopInset: 0,
    contentInsetAdjustmentBehavior: 'never' as const,
  };
  const pullBridge = useMemo(
    () => ({
      pageShotProgressSv: progress,
      scrollOffsetYSv,
      closeScrollStartYSv,
      closeProgressStartSv,
      closeScrollArmedSv,
      scrollAtTopSv,
      openSettledSv,
      scrollNative,
      scrollDismissDown: dismissDownScroll as unknown as GestureType,
      closingSv,
      chromeSession,
    }),
    [
      chromeSession,
      dismissDownScroll,
      closeProgressStartSv,
      closeScrollArmedSv,
      closeScrollStartYSv,
      progress,
      scrollAtTopSv,
      scrollNative,
      scrollOffsetYSv,
      closingSv,
      openSettledSv,
    ],
  );
  const rootApi = (current: EgEdsAnimaPageShotSource): EgEdsAnimaPageShotRootApi => ({
    source: current,
    push,
    close: () => close(),
    bodyStyle,
    sourceFaceStyle,
    pageFaceStyle,
    ...insetApi,
  });
  const pageApi = (current: EgEdsAnimaPageShotSource, pageKey: string, index: number): EgEdsAnimaPageShotPageApi => ({
    source: current,
    pageKey,
    depth: index,
    canPush: stack.length < PAGE_STACK_MAX_DEPTH,
    push,
    back,
    close: () => close(),
    ...insetApi,
  });
  const waveRoot = (node: ReactNode) => (
    <EgPageContentRevealClockProvider clock={waveActive ? rootRevealClock : null}>{node}</EgPageContentRevealClockProvider>
  );
  const wavePage = (node: ReactNode) => <PageShotPageWave active={waveActive}>{node}</PageShotPageWave>;
  const rnBar = (pageKey: string | null) => (
    <EgNavBar
      key={`page-shot-eg-nav-bar-${chromeSession}-${pageKey ?? 'root'}`}
      title={titleOf(pageKey)}
      showLeft={pageKey !== null && !toolbar}
      left={backAction}
      showRight={pageKey === null && !toolbar}
      right={pageKey === null ? closeAction : undefined}
      background={pageKey === null ? 'hidden' : 'auto'}
      scrollEdgeEffect={pageKey === null ? nativeRootTopEdge : 'automatic'}
      topInset={insets.top}
      manageStatusBar={false}
      mode={mode}
      chromeContext="overlay"
    />
  );

  const useNativeGlassRootOverlay =
    native && !rootTitle && shouldUseEgGlassCapsuleNativeStack();
  const showNativeStack = native && openSettled && nativeStackEngaged;
  /** 关闭钮挂在整页内容层，随 frame 缩放 / 收回；落位后才用原生玻璃，避免飞行中缩放玻璃。 */
  const floatingRootBarChrome =
    shown && stack.length === 0 && (rootUsesOverlayBar || !native) && !(toolbar && !rootTitle) ? (
      useNativeGlassRootOverlay && !toolbar && openSettled && !closing ? (
        <Animated.View
          key={`page-shot-native-glass-bar-${chromeSession}`}
          pointerEvents="box-none"
          style={[
            styles.bar,
            rootBarStyle,
            {
              paddingTop: insets.top + EG_NAV_BAR_PADDING_TOP,
              paddingHorizontal: EG_NAV_BAR_PADDING_HORIZONTAL,
              paddingBottom: EG_NAV_BAR_PADDING_BOTTOM,
            },
          ]}
        >
          <View style={styles.barActionsRow}>
            <GlassContainer morph={false}>
              <EgNavBarActionView
                key={`page-shot-close-glass-${chromeSession}`}
                action={closeAction}
                mode={mode}
              />
            </GlassContainer>
          </View>
        </Animated.View>
      ) : (
        <Animated.View
          key={`page-shot-root-bar-${chromeSession}`}
          pointerEvents="box-none"
          style={[styles.bar, rootBarStyle]}
        >
          {rnBar(null)}
        </Animated.View>
      )
    ) : null;

  return (
    <EgEdsAnimaOverlayModal
      visible={shown !== null}
      presentationKey={chromeSession}
      onRequestClose={() => (stack.length > 0 ? back() : close())}
      onShow={() => onCoveringChange(true)}
    >
      <GestureHandlerRootView style={styles.fill}>
        <View
          pointerEvents="box-none"
          style={[styles.stage, toolbar ? { [toolbar.edge]: toolbarWidth } : null]}
        >
        <View
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          onLayout={measureHost}
        />
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: dimColor }, dimStyle]}
        />
        <EgPageShotPullBridgeProvider value={pullBridge}>
          <GestureDetector gesture={shotShellGestures}>
            <Animated.View style={[styles.shot, frameStyle]}>
            <Animated.View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: shellBackground }, pageLayerStyle]}
            />
            <Animated.View
              pointerEvents={openSettled ? 'auto' : 'none'}
              style={[{ width: pageWidth, height: pageHeight }, contentStyle, pageLayerStyle]}
            >
              {showNativeStack ? (
                <PageShotNativeStack
                  key={`page-shot-native-stack-${chromeSession}`}
                  mode={mode}
                  pageKeys={shown ? stack : []}
                  rootBackground={shellBackground}
                  pageBackground={pageColor}
                  titleOf={titleOf}
                  backAction={backAction}
                  closeAction={closeAction}
                  onDismissed={(count) => setNativeStack((prev) => prev.slice(0, Math.max(0, prev.length - count)))}
                  onBarHeight={(height) => setNativeBarHeight((prev) => Math.max(prev, height))}
                  rootSettled={openSettled}
                  closing={closing}
                  chromeSession={chromeSession}
                  floatingRoot={rootUsesOverlayBar}
                  toolbarActions={toolbar != null}
                  scrollEdgeEffect={scrollEdgeEffect}
                  rootTopScrollEdge={nativeRootTopEdge}
                  hostOf={hostOf}
                  renderRoot={() => (
                    <EgInputControlAccessoryScreenHost>
                      {shown ? waveRoot(renderRoot(rootApi(shown))) : null}
                    </EgInputControlAccessoryScreenHost>
                  )}
                  renderPage={(pageKey, index) => (
                    <EgInputControlAccessoryScreenHost>
                      {shown && renderPage ? wavePage(renderPage(pageApi(shown, pageKey, index))) : null}
                    </EgInputControlAccessoryScreenHost>
                  )}
                />
              ) : (
                <>
                  <View style={styles.fill}>
                    <EgNavBarScrollEdgeContext.Provider value={hostOf(-1, openSettled)}>
                      <EgInputControlAccessoryScreenHost>
                        {shown ? waveRoot(renderRoot(rootApi(shown))) : null}
                      </EgInputControlAccessoryScreenHost>
                    </EgNavBarScrollEdgeContext.Provider>
                  </View>
                  {shown && renderPage
                    ? pages.stack.map((pageKey, index) => (
                        <PageStackLayer
                          key={index}
                          enter={pages.enters[index]!}
                          cover={pages.coverOf(index)}
                          coverLeaving={pages.coverLeavingOf(index)}
                          leaving={pages.leaves[index]!}
                          width={pageWidth}
                          isTop={index === pages.stack.length - 1}
                          edgeSwipe
                          reduceMotion={reduceMotion}
                          background={pageColor}
                          dimColor={dimColor}
                          onSwipeEnd={pages.finishSwipe}
                        >
                          <EgNavBarScrollEdgeContext.Provider value={hostOf(index)}>
                            <EgInputControlAccessoryScreenHost>
                              {wavePage(renderPage(pageApi(shown, pageKey, index)))}
                            </EgInputControlAccessoryScreenHost>
                          </EgNavBarScrollEdgeContext.Provider>
                          <View
                            key={`page-shot-stack-bar-${chromeSession}-${pageKey}`}
                            pointerEvents="box-none"
                            style={styles.bar}
                          >
                            {rnBar(pageKey)}
                          </View>
                        </PageStackLayer>
                      ))
                    : null}
                </>
              )}
            {floatingRootBarChrome}
            </Animated.View>
            {shown?.morph && !handedOff ? (
              <View pointerEvents="none" style={styles.morph}>
                <Animated.View style={[{ width: rect.width, height: rect.height }, morphStyle]}>
                  {shown.morph}
                </Animated.View>
              </View>
            ) : null}
            </Animated.View>
          </GestureDetector>
        </EgPageShotPullBridgeProvider>
        </View>
        {toolbar && shown && !closing ? (
          <Animated.View
            key={`page-shot-toolbar-${chromeSession}`}
            pointerEvents="box-none"
            style={[styles.toolbarStrip, { [toolbar.edge]: 0, width: toolbarWidth }, bodyStyle]}
          >
            <EgSideToolbarColumn
              edge={toolbar.edge}
              width={toolbarWidth}
              insets={toolbar.insets}
              actions={stack.length > 0 ? [backAction] : [closeAction]}
              mode={mode}
            />
          </Animated.View>
        ) : null}
      </GestureHandlerRootView>
    </EgEdsAnimaOverlayModal>
  );
}

/** 弹层内子页内容波浪 · 推入挂载即播（与 motion-page 转场同起）。 */
function PageShotPageWave({ active, children }: { active: boolean; children: ReactNode }) {
  const elapsedMs = useSharedValue(active ? 0 : EG_PAGE_CONTENT_REVEAL_FULL_MS);
  useEffect(() => {
    if (!active) return;
    elapsedMs.value = withTiming(EG_PAGE_CONTENT_REVEAL_FULL_MS, {
      duration: EG_PAGE_CONTENT_REVEAL_FULL_MS,
      easing: Easing.linear,
    });
  }, [active, elapsedMs]);
  const clock = useMemo<EgPageContentRevealClock>(() => ({ elapsedMs, reduceMotion: false }), [elapsedMs]);
  return <EgPageContentRevealClockProvider clock={active ? clock : null}>{children}</EgPageContentRevealClockProvider>;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  stage: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  toolbarStrip: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  shot: {
    position: 'absolute',
    overflow: 'hidden',
    borderCurve: 'continuous',
    ...(Platform.OS === 'android' ? { renderToHardwareTextureAndroid: true, collapsable: false } : null),
  },
  morph: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  barActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: '100%',
  },
});

/**
 * iOS 26+ · 弹层内页面栈交给系统 `UINavigationController`：系统 `UINavigationBar`（Liquid Glass · scroll edge）、
 * 系统 push / pop 与侧滑返回；栏项为 EDS 玻璃钮（同 `egNavBarNativeStackScreenOptions`）。
 */
function PageShotNativeStack({
  mode,
  pageKeys,
  rootBackground,
  pageBackground,
  titleOf,
  backAction,
  closeAction,
  onDismissed,
  onBarHeight,
  rootSettled,
  closing,
  chromeSession,
  floatingRoot,
  toolbarActions,
  scrollEdgeEffect,
  rootTopScrollEdge,
  hostOf: layerHostOf,
  renderRoot,
  renderPage,
}: {
  mode: ThemeMode;
  pageKeys: string[];
  rootBackground: string;
  pageBackground: string;
  titleOf: (pageKey: string | null) => string | undefined;
  backAction: EgNavBarAction;
  closeAction: EgNavBarAction;
  onDismissed: (count: number) => void;
  onBarHeight: (height: number) => void;
  /** 根页展开已落位（飞行中滚动区为临时留白，scroll edge 暂不跟随）。 */
  rootSettled: boolean;
  /** 收回中 · 关闭钮随整页缩回。 */
  closing: boolean;
  /** 与 `PageShotLayer` `chromeSession` 同步 · 系统栏钮 key。 */
  chromeSession: number;
  /** 卡片等无系统标题根页 · 内容顶满、仅 RN 浮栏，不走根 `ScreenStackItem`（避免 iOS 26+ 栏把内容顶下去）。 */
  floatingRoot: boolean;
  /** 关闭 / 返回已移入宿主侧边工具栏 · 系统栏不再绘制。 */
  toolbarActions: boolean;
  scrollEdgeEffect: EgNavBarScrollEdgeEffect | undefined;
  /** iOS 26+ 根页顶缘 scroll edge（静止 hidden · 滚入 soft，含收顶延迟）。 */
  rootTopScrollEdge: EgNavBarScrollEdgeEffect;
  hostOf: (index: number, settled?: boolean) => EgNavBarScrollEdgeHost;
  renderRoot: () => ReactNode;
  renderPage: (pageKey: string, index: number) => ReactNode;
}) {
  const header = (pageKey: string | null) => {
    const title = titleOf(pageKey);
    if (!title?.trim()) {
      return {
        hidden: true,
        title: ' ',
        titleColor: 'transparent',
        backgroundColor: 'transparent',
        translucent: true,
        hideShadow: true,
        hideBackButton: true,
        disableBackButtonMenu: true,
        disableTopInsetApplication: true,
        experimental_userInterfaceStyle: mode === 'dark' ? ('dark' as const) : ('light' as const),
      };
    }
    const isStackPage = pageKey !== null;
    const options = egNavBarNativeStackOptions({
      title,
      mode,
      showTitle: true,
      showLeft: isStackPage && !toolbarActions,
      left: isStackPage && !toolbarActions ? backAction : undefined,
      showRight: false,
      background: isStackPage ? 'auto' : 'hidden',
      scrollEdgeEffect: isStackPage ? 'automatic' : scrollEdgeEffect ?? 'hidden',
      deferScrollEdgeToScrollHandler: isStackPage,
    });
    return {
      title: options.title,
      titleColor: options.headerTitleStyle.color,
      titleFontFamily: options.headerTitleStyle.fontFamily,
      titleFontSize: options.headerTitleStyle.fontSize,
      titleFontWeight: '600',
      backgroundColor: 'transparent',
      translucent: true,
      hideShadow: true,
      hideBackButton: true,
      disableBackButtonMenu: true,
      experimental_userInterfaceStyle: mode === 'dark' ? ('dark' as const) : ('light' as const),
      children: (
        <>
          {pageKey !== null && !toolbarActions ? (
            <ScreenStackHeaderLeftView hidesSharedBackground>
              <EgNavBarActionView action={backAction} mode={mode} />
            </ScreenStackHeaderLeftView>
          ) : null}
          {pageKey === null && !toolbarActions ? (
            <ScreenStackHeaderRightView key={`page-shot-native-close-${chromeSession}`} hidesSharedBackground>
              {shouldUseEgGlassCapsuleNativeStack() ? (
                <GlassContainer morph={false}>
                  <EgNavBarActionView action={closeAction} mode={mode} />
                </GlassContainer>
              ) : (
                <EgNavBarActionView action={closeAction} mode={mode} />
              )}
            </ScreenStackHeaderRightView>
          ) : null}
        </>
      ),
    };
  };
  const edgesOf = (pageKey: string | null) =>
    pageKey !== null
      ? egNavBarNativeScrollEdgeEffects('hidden')
      : ({
          top: rootTopScrollEdge,
          bottom: 'hidden',
          left: 'hidden',
          right: 'hidden',
        } as const);

  const useFloatingRoot = floatingRoot || !titleOf(null)?.trim();
  const pushedScreens = (
    <>
      {pageKeys.map((pageKey, index) => (
        <ScreenStackItem
          key={`${chromeSession}-${pageKey}-${index}`}
          screenId={`eg-page-shot-${chromeSession}-${index}`}
          activityState={index === pageKeys.length - 1 ? 2 : 0}
          style={StyleSheet.absoluteFill}
          contentStyle={{ backgroundColor: pageBackground }}
          gestureEnabled
          scrollEdgeEffects={edgesOf(pageKey)}
          onDismissed={(event) => onDismissed(event.nativeEvent.dismissCount)}
          headerConfig={header(pageKey)}
        >
          <EgNavBarScrollEdgeContext.Provider value={layerHostOf(index, true)}>
            {renderPage(pageKey, index)}
          </EgNavBarScrollEdgeContext.Provider>
        </ScreenStackItem>
      ))}
    </>
  );

  if (useFloatingRoot) {
    return (
      <View style={styles.fill}>
        <View style={[styles.fill, { backgroundColor: rootBackground }]}>
          <EgNavBarScrollEdgeContext.Provider value={layerHostOf(PAGE_SHOT_ROOT_SCROLL_HOST_INDEX, rootSettled)}>
            {renderRoot()}
          </EgNavBarScrollEdgeContext.Provider>
        </View>
        {pageKeys.length > 0 ? (
          <ScreenStack style={StyleSheet.absoluteFill} nativeContainerStyle={styles.transparent}>
            {pushedScreens}
          </ScreenStack>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.fill}>
      <ScreenStack style={styles.fill} nativeContainerStyle={styles.transparent}>
        <ScreenStackItem
          key={`eg-page-shot-root-${chromeSession}`}
          screenId={`eg-page-shot-root-${chromeSession}`}
          activityState={2}
          style={StyleSheet.absoluteFill}
          contentStyle={{ backgroundColor: rootBackground }}
          gestureEnabled={false}
          scrollEdgeEffects={edgesOf(null)}
          onHeaderHeightChange={(event) => {
            const height = Math.round(event.nativeEvent.headerHeight);
            if (height > 0) onBarHeight(height);
          }}
          headerConfig={header(null)}
        >
          <EgNavBarScrollEdgeContext.Provider value={layerHostOf(PAGE_SHOT_ROOT_SCROLL_HOST_INDEX, rootSettled)}>
            {renderRoot()}
          </EgNavBarScrollEdgeContext.Provider>
        </ScreenStackItem>
        {pushedScreens}
      </ScreenStack>
    </View>
  );
}
