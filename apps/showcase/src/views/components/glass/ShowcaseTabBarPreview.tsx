import {
  CREGIS_TAB_BAR_ITEMS,
  EgCregisTabBar,
  EgTabBar,
  GlassBlurScope,
  shouldUseEgTabBarNativeStack,
} from '@eds/mobile-components';
import { catalogPreviewCanvasStyle } from '@eds/mobile-components/catalog';
import { router } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { edsTokenFont } from '@/views/shared/resolveEdsTheme';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import {
  ShowcasePreviewLaunchBlock,
  ShowcasePreviewSplitHost,
  ShowcasePreviewSplitUpper,
} from '@/views/shared/ShowcasePreviewSplitLayout';
import { showcaseTheme } from '@/views/shared/showcaseTheme';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import { GLASS_BOX_BACKDROP_ORB_PX } from '@/views/tokens/glassBoxPreviewMetrics';

/** 详情画布居中且 Inspect 包裹层按内容定宽 — 须显式给宽。 */
const STAGE_HORIZONTAL_CHROME =
  2 * (showcaseTheme.layout.cardPaddingHorizontal + catalogPreviewCanvasStyle.padding);

export type ShowcaseTabBarVariant = 'base' | 'cregis';

type ShowcaseTabBarPreviewProps = {
  mode?: 'light' | 'dark';
  testID?: string;
  defaultSelectedIndex?: number | string;
  selectedIndex?: number;
  disabled?: boolean;
  variant?: ShowcaseTabBarVariant;
};

/**
 * 组件详情 — 卡片内为 Figma 对照（RN · pill + glass）；真实平台栈见「打开交互」。
 */
export function ShowcaseTabBarPreview({
  mode = 'light',
  testID,
  defaultSelectedIndex,
  selectedIndex,
  disabled,
  variant = 'base',
}: ShowcaseTabBarPreviewProps & Record<string, unknown>) {
  const colors = useShowcaseColors();
  const { width: windowWidth } = useWindowDimensions();
  const railWidth = windowWidth - STAGE_HORIZONTAL_CHROME;

  const resolvedDefaultIndex =
    defaultSelectedIndex !== undefined && defaultSelectedIndex !== ''
      ? Number(defaultSelectedIndex)
      : 0;

  const previewBackdrop = (
    <View pointerEvents="none" style={styles.previewBackdrop}>
      <GlassBoxPreviewBackdropGradient colors={colors} />
    </View>
  );

  const barProps = {
    mode,
    defaultSelectedIndex: resolvedDefaultIndex,
    selectedIndex,
    disabled,
    edgeToEdge: true,
    previewBackdrop,
  };

  const openFullScreenDemo = () =>
    router.push({
      pathname: '/(components)/tab-bar-demo',
      params: {
        variant,
        defaultSelectedIndex: String(resolvedDefaultIndex),
        disabled: disabled ? '1' : '0',
      },
    });

  const nativeTabBarHint =
    'iOS 26+ 底部使用系统 NativeTabs（滑动选中由系统 Tab 条负责）。卡片内不绘制 RN 浮条 · 见「打开交互」。';

  const hint = shouldUseEgTabBarNativeStack()
    ? 'egNavBarNativeStackOptions + EgTabBarNativeView（EgNavBar / EgTabBar 原生栈）'
    : `EgNavBar + ${variant === 'cregis' ? 'EgCregisTabBar' : 'EgTabBar'}（RN）`;

  return (
    <ShowcasePreviewSplitHost style={{ width: railWidth, alignSelf: 'stretch' }} testID={testID}>
      <ShowcasePreviewSplitUpper>
        {shouldUseEgTabBarNativeStack() ? (
          <Text
            style={[
              styles.nativeHint,
              { color: colors['text-base-secondary'] as string },
            ]}
          >
            {nativeTabBarHint}
          </Text>
        ) : (
          <GlassBlurScope>
            <View style={styles.stageWrap}>
              {variant === 'cregis' ? (
                <EgCregisTabBar
                  {...barProps}
                  items={CREGIS_TAB_BAR_ITEMS}
                  testID={testID ?? 'tab-bar-cregis'}
                />
              ) : (
                <EgTabBar {...barProps} testID={testID ?? 'tab-bar-base'} />
              )}
            </View>
          </GlassBlurScope>
        )}
      </ShowcasePreviewSplitUpper>
      <ShowcasePreviewLaunchBlock title="打开交互" hint={hint} onPress={openFullScreenDemo} />
    </ShowcasePreviewSplitHost>
  );
}

const styles = StyleSheet.create({
  stageWrap: {
    alignItems: 'stretch',
    minHeight: GLASS_BOX_BACKDROP_ORB_PX,
    justifyContent: 'center',
    overflow: 'visible',
  },
  previewBackdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  nativeHint: {
    ...edsTokenFont('body-medium', '400'),
    textAlign: 'center',
    paddingVertical: showcaseTheme.layout.cardPaddingVertical,
  },
});