import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import {
  pageBackSpringConfig,
  pagePushSpringConfig,
  pageTimingConfig,
} from '../../shared/motion/pageMotion.js';
import { PageStackLayer, type PageProgress } from '../../shared/motion/pageStack.js';
import type { EgSheetsStackPushInput } from './egSheetsContext.js';

const REDUCED_FADE_MS = 180;

export type EgSheetsStackPage = {
  key: string;
  title?: string;
  children: ReactNode;
};

/**
 * EgSheets 内容插槽 Stack · 壳内页面栈。
 * 推入 / 返回走 Semantic `page` / Recipe `page-back` 几何：新页自右进入，下层视差左移并压暗；返回整页同速推回。
 * 壳内关闭弹簧，走 Recipe `motion-duration-page` timing。只驱动栈顶一层进度，深度不设上限。
 * 落位后若仍有推入页，进度回到 1，避免新栈顶把 0 当成离场。
 * `instant`：iOS 26+ 系统栈接管 push / pop，本 hook 只维护页列表。
 */
export function useEgSheetsPageStack(reduceMotion: boolean, spring = false, instant = false) {
  const [pages, setPages] = useState<EgSheetsStackPage[]>([]);
  const progress = useSharedValue(0);
  const leaving = useSharedValue(0);
  const none = useSharedValue(0);
  const covered = useSharedValue(1);
  const nextKeyRef = useRef(1);
  const pagesRef = useRef(pages);
  const busyRef = useRef(false);
  pagesRef.current = pages;

  const clearBusy = useCallback(() => {
    busyRef.current = false;
  }, []);

  const removeTop = useCallback(() => {
    leaving.value = 0;
    busyRef.current = false;
    setPages((prev) => prev.slice(0, -1));
  }, [leaving]);

  const animateIn = useCallback(
    (velocity = 0, clearLeaving = false) => {
      busyRef.current = true;
      const done = (finished?: boolean) => {
        'worklet';
        if (finished && clearLeaving) {
          leaving.value = 0;
        }
        if (finished) {
          scheduleOnRN(clearBusy);
        }
      };
      progress.value = reduceMotion
        ? withTiming(1, { duration: REDUCED_FADE_MS }, done)
        : spring
          ? withSpring(1, { ...pagePushSpringConfig, velocity }, done)
          : withTiming(1, pageTimingConfig, done);
    },
    [clearBusy, leaving, progress, reduceMotion, spring],
  );

  const animateOut = useCallback(
    (velocity = 0) => {
      busyRef.current = true;
      leaving.value = 1;
      const done = (finished?: boolean) => {
        'worklet';
        if (finished) {
          scheduleOnRN(removeTop);
        }
      };
      progress.value = reduceMotion
        ? withTiming(0, { duration: REDUCED_FADE_MS }, done)
        : spring
          ? withSpring(0, { ...pageBackSpringConfig, velocity }, done)
          : withTiming(0, pageTimingConfig, done);
    },
    [leaving, progress, reduceMotion, removeTop, spring],
  );

  const enterAfterMountRef = useRef(false);

  const pushPage = useCallback(
    (input: EgSheetsStackPushInput) => {
      if (!instant && busyRef.current) {
        return;
      }
      const key = input.key ?? `sheets-stack-${nextKeyRef.current++}`;
      if (instant) {
        progress.value = 1;
        leaving.value = 0;
        setPages((prev) => [...prev, { key, title: input.title, children: input.children }]);
        return;
      }
      busyRef.current = true;
      progress.value = 0;
      leaving.value = 0;
      enterAfterMountRef.current = true;
      setPages((prev) => [...prev, { key, title: input.title, children: input.children }]);
    },
    [instant, leaving, progress],
  );

  const popPage = useCallback(() => {
    if (pagesRef.current.length === 0) {
      return false;
    }
    if (instant) {
      setPages((prev) => prev.slice(0, -1));
      return true;
    }
    if (busyRef.current) {
      return true;
    }
    animateOut();
    return true;
  }, [animateOut, instant]);

  const dismissNative = useCallback((count: number) => {
    if (count <= 0) {
      return;
    }
    setPages((prev) => prev.slice(0, Math.max(0, prev.length - count)));
  }, []);

  const finishSwipe = useCallback(
    (commit: boolean, velocity: number) => {
      if (pagesRef.current.length === 0) {
        return;
      }
      if (commit) {
        animateOut(velocity);
        return;
      }
      animateIn(velocity, true);
    },
    [animateIn, animateOut],
  );

  const reset = useCallback(() => {
    busyRef.current = false;
    progress.value = 0;
    leaving.value = 0;
    setPages([]);
  }, [leaving, progress]);

  const prevDepthRef = useRef(0);
  /**
   * 返回落位后栈顶改挂到剩余页：先卸离场页（progress 仍为 0），再在 paint 前把进度拉回 1，
   * 避免离场页在卸前被拉回，也避免新栈顶把 0 当成离场。
   */
  useLayoutEffect(() => {
    const prev = prevDepthRef.current;
    prevDepthRef.current = pages.length;
    if (pages.length === 0) {
      enterAfterMountRef.current = false;
      progress.value = 0;
      leaving.value = 0;
      return;
    }
    if (pages.length < prev) {
      progress.value = 1;
      leaving.value = 0;
      return;
    }
    /** 新页挂上后再开推入，避免动画在页面尚未提交时先跑掉一截。 */
    if (enterAfterMountRef.current && pages.length > prev) {
      enterAfterMountRef.current = false;
      animateIn();
    }
  }, [animateIn, leaving, pages.length, progress]);

  const beginSwipe = useCallback(() => {
    busyRef.current = true;
  }, []);

  return {
    pages,
    progress,
    leaving,
    none,
    covered,
    pushPage,
    popPage,
    dismissNative,
    finishSwipe,
    beginSwipe,
    reset,
    depth: pages.length,
    top: pages[pages.length - 1],
  };
}

export function EgSheetsPageStack({
  width,
  reduceMotion,
  background,
  dimColor,
  progress,
  leaving,
  none,
  covered,
  pages,
  finishSwipe,
  beginSwipe,
  renderRoot,
  renderPage,
}: {
  width: number;
  reduceMotion: boolean;
  background: string;
  dimColor: string;
  progress: PageProgress;
  leaving: PageProgress;
  none: PageProgress;
  covered: PageProgress;
  pages: readonly EgSheetsStackPage[];
  finishSwipe: (commit: boolean, velocity: number) => void;
  beginSwipe: () => void;
  renderRoot: () => ReactNode;
  renderPage: (page: EgSheetsStackPage, isTop: boolean) => ReactNode;
}) {
  const depth = pages.length;
  const [hostWidth, setHostWidth] = useState(width);
  const travel = hostWidth > 0 ? hostWidth : width;
  return (
    <View
      style={styles.host}
      pointerEvents="box-none"
      onLayout={(event) => {
        const next = Math.round(event.nativeEvent.layout.width);
        if (next > 0) {
          setHostWidth((prev) => (prev === next ? prev : next));
        }
      }}
    >
      <PageStackLayer
        enter="static"
        cover={depth === 0 ? none : depth === 1 ? progress : covered}
        coverLeaving={depth === 1 ? leaving : none}
        leaving={null}
        width={travel}
        isTop={depth === 0}
        edgeSwipe={false}
        reduceMotion={reduceMotion}
        background={background}
        dimColor={dimColor}
        onSwipeEnd={finishSwipe}
        onSwipeStart={beginSwipe}
      >
        <View style={styles.fill}>{renderRoot()}</View>
      </PageStackLayer>
      {pages.map((page, index) => {
        const isTop = index === depth - 1;
        return (
          <PageStackLayer
            key={page.key}
            enter={isTop ? progress : 'static'}
            cover={index === depth - 2 ? progress : index < depth - 1 ? covered : none}
            coverLeaving={index === depth - 2 ? leaving : none}
            leaving={isTop ? leaving : null}
            width={travel}
            isTop={isTop}
            edgeSwipe={isTop}
            edgeSwipeWidth={48}
            reduceMotion={reduceMotion}
            background={background}
            dimColor={dimColor}
            onSwipeEnd={finishSwipe}
            onSwipeStart={beginSwipe}
          >
            <View style={styles.fill}>{renderPage(page, isTop)}</View>
          </PageStackLayer>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  fill: {
    ...StyleSheet.absoluteFill,
  },
});
