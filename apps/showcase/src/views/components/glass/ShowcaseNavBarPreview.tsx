import { shouldUseEgNavBarNativeStack } from '@eds/mobile-components';
import { EgNavBarRn } from '@eds/mobile-components/preview/rn';
import type { EgNavBarAction, EgNavBarBackground, ThemeMode } from '@eds/mobile-components';
import { catalogPreviewCanvasStyle } from '@eds/mobile-components/catalog';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import {
  ShowcasePreviewLaunchBlock,
  ShowcasePreviewSplitHost,
  ShowcasePreviewSplitUpper,
} from '@/views/shared/ShowcasePreviewSplitLayout';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

type ShowcaseNavBarPreviewProps = Record<string, unknown> & {
  mode?: ThemeMode;
  title?: string;
  showLeft?: boolean;
  showTitle?: boolean;
  showRight?: boolean;
  rightIconCount?: 1 | 2 | string;
  background?: EgNavBarBackground;
  /** iOS 26+ scroll edge；`follow` = 按 background 映射。 */
  scrollEdgeEffect?: string;
  statusBarZone?: boolean;
};

/** 详情画布居中且 Inspect 包裹层按内容定宽 — 舞台按画布可用宽度显式给宽。 */
const STAGE_HORIZONTAL_CHROME =
  2 * (showcaseTheme.layout.cardPaddingHorizontal + catalogPreviewCanvasStyle.padding);

/**
 * 组件详情 — 卡片内为 Figma 对照（RN）；真实平台栈见「打开交互」。
 */
export function ShowcaseNavBarPreview(props: ShowcaseNavBarPreviewProps) {
  const {
    mode = 'light',
    title = '标题',
    showLeft = true,
    showTitle = true,
    showRight = true,
    rightIconCount = 1,
    background = 'auto',
    scrollEdgeEffect = 'follow',
    statusBarZone = true,
  } = props;

  const colors = useShowcaseColors();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  const stageWidth = windowWidth - STAGE_HORIZONTAL_CHROME;
  const resolvedRightCount: 1 | 2 = Number(rightIconCount) === 2 ? 2 : 1;
  const right: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-list-lattice-mobile',
    iconCount: resolvedRightCount,
    iconAlt: 'eds-add',
    accessibilityLabel: '更多',
  };

  const openFullScreenDemo = () =>
    router.push({
      pathname: '/(components)/nav-bar-demo',
      params: {
        title,
        showLeft: showLeft ? '1' : '0',
        showTitle: showTitle ? '1' : '0',
        showRight: showRight ? '1' : '0',
        rightIconCount: String(resolvedRightCount),
        background,
        scrollEdgeEffect,
      },
    });

  const hint = shouldUseEgNavBarNativeStack()
    ? '真实状态栏 · 系统导航栏（Liquid Glass）'
    : '真实状态栏 · EgNavBar（RN）';

  return (
    <ShowcasePreviewSplitHost style={{ width: stageWidth }}>
      <ShowcasePreviewSplitUpper style={styles.upperFlush}>
        <View style={[styles.stage, { backgroundColor: colors.page as string }]}>
          <EgNavBarRn
            mode={mode}
            title={title}
            showLeft={showLeft}
            showTitle={showTitle}
            showRight={showRight}
            right={right}
            background={background}
            topInset={statusBarZone ? insets.top : 0}
            manageStatusBar={false}
            style={styles.inFlowBar}
          />
        </View>
      </ShowcasePreviewSplitUpper>
      <ShowcasePreviewLaunchBlock title="打开交互" hint={hint} onPress={openFullScreenDemo} />
    </ShowcasePreviewSplitHost>
  );
}

const styles = StyleSheet.create({
  upperFlush: {
    paddingHorizontal: 0,
  },
  stage: {
    overflow: 'hidden',
    ...showcaseTheme.blockRadius,
  },
  inFlowBar: {
    position: 'relative',
  },
});