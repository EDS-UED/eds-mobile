import { EgSplitPage, getThemeColors, type EgSplitPageResolvedLayout, type ThemeMode } from '@eds/mobile-components';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { ShowcaseSansText } from '@/components/ShowcaseSansText';
import {
  SPLIT_PAGE_PREVIEW_DEVICES,
  buildSplitPageDemoParams,
  splitPageDemoNavBarsOf,
  splitPagePreviewControlSideOf,
  splitPagePreviewDeviceOf,
  splitPagePreviewSafeAreaInsets,
  splitPagePropsFromCustomize,
} from '@/data/components/splitPageCustomizeModel';
import { useSplitPageDemoPanes } from '@/views/components/splitPage/useSplitPageDemoPanes';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseTheme } from '@/views/shared/showcaseTheme';
import { SplitPageCustomBackdrop } from '@/views/components/splitPage/SplitPageCustomBackdrop';

type ShowcaseEgSplitPagePreviewProps = Record<string, unknown> & {
  mode?: ThemeMode;
};

function describeLayout(layout: EgSplitPageResolvedLayout | null): string {
  if (!layout) return '—';
  const posture = layout.posture === 'halfOpened' ? '半折 · ' : '';
  if (layout.mode === 'single') {
    return `${posture}单列 · 内容宽 ${Math.round(layout.primary.contentWidth)}`;
  }
  if (layout.mode === 'overlay' && layout.overlay) {
    const pane = layout.overlay.pane === 'primary' ? '主视图' : '辅视图';
    return layout.overlay.collapsed
      ? `${posture}叠放 · ${pane}浮层已收起`
      : `${posture}叠放 · ${pane}浮层 ${Math.round(layout.overlay.width)}×${Math.round(layout.overlay.height)}`;
  }
  if (layout.axis === 'vertical') {
    return `${posture}上下分栏 · 辅视图高 ${Math.round(layout.auxiliary.contentHeight)} · 主视图高 ${Math.round(layout.primary.contentHeight)}`;
  }
  return `${posture}左右分栏 · 辅视图 ${Math.round(layout.auxiliary.contentWidth)} · 主视图 ${Math.round(layout.primary.contentWidth)}`;
}

/** EgSplitPage 详情 — 「预览」进真实全屏；下方模拟设备逻辑尺寸渲染真实组件，按画布宽等比缩放。 */
export function ShowcaseEgSplitPagePreview({ mode = 'light', ...props }: ShowcaseEgSplitPagePreviewProps) {
  const colors = getThemeColors(mode);
  const device = SPLIT_PAGE_PREVIEW_DEVICES[splitPagePreviewDeviceOf(props)];
  const controlSide = splitPagePreviewControlSideOf(props);
  const { customBackground, ...splitProps } = splitPagePropsFromCustomize(props);
  const safeAreaInsets = useMemo(() => splitPagePreviewSafeAreaInsets(controlSide), [controlSide]);
  const { singlePane, tabBar, auxiliaryNavBar, primaryNavBar, renderAuxiliary, renderPrimary } = useSplitPageDemoPanes({
    mode,
    ...splitPageDemoNavBarsOf(props),
  });

  const [hostWidth, setHostWidth] = useState(0);
  const [resolved, setResolved] = useState<EgSplitPageResolvedLayout | null>(null);

  const onHostLayout = useCallback((event: LayoutChangeEvent) => {
    setHostWidth(event.nativeEvent.layout.width);
  }, []);

  const openFullScreen = useCallback(() => {
    router.push({
      pathname: '/(components)/split-page-demo',
      params: buildSplitPageDemoParams({ mode, ...props }),
    });
  }, [mode, props]);

  const scale = hostWidth > 0 ? Math.min(1, hostWidth / device.width) : 0;
  const frameWidth = device.width * scale;
  const frameHeight = device.height * scale;
  const textSecondary = colors['text-base-secondary'] as string;

  return (
    <View style={styles.host} testID={typeof props.testID === 'string' ? props.testID : undefined}>
      <ShowcaseCardRow title="预览" hint="真实全屏 · 当前设备宽高与安全区" onPress={openFullScreen} />
      <View style={styles.simulator} onLayout={onHostLayout}>
        {scale > 0 ? (
          <View
            style={[
              styles.frame,
              { width: frameWidth, height: frameHeight, borderColor: colors['stroke-base-secondary'] as string },
            ]}
          >
            <View
              style={{
                position: 'absolute',
                width: device.width,
                height: device.height,
                left: (frameWidth - device.width) / 2,
                top: (frameHeight - device.height) / 2,
                transform: [{ scale }],
              }}
            >
              <EgSplitPage
                mode={mode}
                {...splitProps}
                background={customBackground ? <SplitPageCustomBackdrop mode={mode} /> : undefined}
                singlePane={singlePane}
                safeAreaInsets={safeAreaInsets}
                onLayoutResolved={setResolved}
                tabBar={{ ...tabBar, forceRnImplementation: true }}
                auxiliaryNavBar={auxiliaryNavBar}
                primaryNavBar={primaryNavBar}
                auxiliary={renderAuxiliary}
                primary={renderPrimary}
              />
            </View>
          </View>
        ) : null}
        <ShowcaseSansText weight="400" style={[styles.caption, { color: textSecondary }]}>
          {`模拟 ${device.label} ${device.width}×${device.height} · ${describeLayout(resolved)}`}
        </ShowcaseSansText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    gap: showcaseTheme.layout.cardGap,
  },
  simulator: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: showcaseTheme.layout.cardGap,
  },
  frame: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    ...showcaseTheme.smoothRadius.xl,
  },
  caption: {
    ...showcaseTheme.font.rowHint,
    textAlign: 'center',
  },
});
