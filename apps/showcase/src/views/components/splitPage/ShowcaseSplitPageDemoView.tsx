import { EgSplitPage, EgTabBarNativeView, shouldUseEgTabBarNativeStack, type ThemeMode } from '@eds/mobile-components';
import { Stack, router, useLocalSearchParams } from 'expo-router';

import {
  parseSplitPageDemoParams,
  splitPageDemoNavBarsOf,
  splitPagePropsFromCustomize,
} from '@/data/components/splitPageCustomizeModel';
import {
  SPLIT_PAGE_DEMO_NATIVE_TABS,
  useSplitPageDemoPanes,
} from '@/views/components/splitPage/useSplitPageDemoPanes';
import { SplitPageCustomBackdrop } from '@/views/components/splitPage/SplitPageCustomBackdrop';

/**
 * EgSplitPage 真实全屏预览 — 当前设备宽高 + 系统安全区，旋转 / 折叠 / 分屏即时重排。
 * 常驻 Tab：iOS 26+ 由 `EgTabBarNativeView` 系统 Tab 承载（系统按设备侧置）；其余平台 EgSplitPage 绘制。
 */
export function ShowcaseSplitPageDemoView() {
  const params = useLocalSearchParams<Record<string, string>>();
  const state = parseSplitPageDemoParams(params);
  const mode: ThemeMode = state.mode === 'dark' ? 'dark' : 'light';
  const { customBackground, ...splitProps } = splitPagePropsFromCustomize(state);
  const { singlePane, tabBar, tabIndex, setTabIndex, auxiliaryNavBar, primaryNavBar, renderAuxiliary, renderPrimary } =
    useSplitPageDemoPanes({
      mode,
      ...splitPageDemoNavBarsOf(state),
      onClose: () => router.back(),
    });

  const page = (
    <EgSplitPage
      mode={mode}
      {...splitProps}
      background={customBackground ? <SplitPageCustomBackdrop mode={mode} /> : undefined}
      singlePane={singlePane}
      tabBar={tabBar}
      auxiliaryNavBar={auxiliaryNavBar}
      primaryNavBar={primaryNavBar}
      auxiliary={renderAuxiliary}
      primary={renderPrimary}
    />
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {shouldUseEgTabBarNativeStack() ? (
        <EgTabBarNativeView
          mode={mode}
          tabs={SPLIT_PAGE_DEMO_NATIVE_TABS}
          selectedIndex={tabIndex}
          onSelectedIndexChange={setTabIndex}
          minimizeBehavior="never"
          renderScreen={(_tab, index) => (index === tabIndex ? page : null)}
        />
      ) : (
        page
      )}
    </>
  );
}
