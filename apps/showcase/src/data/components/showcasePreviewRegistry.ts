import { resolvePreviewComponent } from '@eds/mobile-components/catalog';
import type { ComponentType } from 'react';

type ShowcasePreviewLoader = () => ComponentType<Record<string, unknown>>;

/** 按需 require · 避免详情页一次性拉齐全部自定义 Preview。 */
const showcasePreviewLoaders: Record<string, ShowcasePreviewLoader> = {
  EgButton: () => require('@/views/components/ShowcaseButtonPreview').ShowcaseButtonPreview,
  EgBrandButton: () => require('@/views/components/ShowcaseButtonPreview').ShowcaseButtonPreview,
  EgDecorButton: () => require('@/views/components/ShowcaseButtonPreview').ShowcaseButtonPreview,
  EgDangerButton: () => require('@/views/components/ShowcaseButtonPreview').ShowcaseButtonPreview,
  EgOptionButton: () => require('@/views/components/ShowcaseButtonPreview').ShowcaseButtonPreview,
  ShowcaseEgGlassPreview: () => require('@/views/components/glass/ShowcaseGlassPreviews').ShowcaseEgGlassPreview,
  ShowcaseEgScrollEdgePreview: () =>
    require('@/views/components/glass/ShowcaseGlassPreviews').ShowcaseEgScrollEdgePreview,
  ShowcaseGlassControlShellPreview: () =>
    require('@/views/components/glass/ShowcaseGlassPreviews').ShowcaseGlassControlShellPreview,
  EgTabBar: () => require('@/views/components/glass/ShowcaseTabBarPreview').ShowcaseTabBarPreview,
  EgCregisTabBar: () => require('@/views/components/glass/ShowcaseCregisTabBarPreview').ShowcaseCregisTabBarPreview,
  EgGlassCapsule: () => require('@/views/components/glass/ShowcaseGlassButtonPreview').ShowcaseGlassButtonPreview,
  EgSymbolAction: () => require('@/views/components/ShowcaseSymbolActionPreview').ShowcaseSymbolActionPreview,
  EgMessage: () => require('@/views/components/ShowcaseMessagePreview').ShowcaseMessagePreview,
  EgStatusCard: () => require('@/views/components/ShowcaseEgStatusCardPreview').ShowcaseEgStatusCardPreview,
  EgToast: () => require('@/views/components/ShowcaseEgToastPreview').ShowcaseEgToastPreview,
  EgNavBar: () => require('@/views/components/glass/ShowcaseNavBarPreview').ShowcaseNavBarPreview,
  EgSheets: () => require('@/views/components/ShowcaseSheetsPreview').ShowcaseSheetsPreview,
  EgVerify: () => require('@/views/components/ShowcaseVerifyPreview').ShowcaseVerifyPreview,
  EgPage: () => require('@/views/components/ShowcaseEgPagePreview').ShowcaseEgPagePreview,
  EgPagePop: () => require('@/views/components/ShowcaseEgPagePopPreview').ShowcaseEgPagePopPreview,
  EgPageShot: () => require('@/views/components/ShowcaseEgPageShotPreview').ShowcaseEgPageShotPreview,
  EgSplitPage: () => require('@/views/components/ShowcaseEgSplitPagePreview').ShowcaseEgSplitPagePreview,
  EgSwitch: () => require('@/views/components/ShowcaseEgSwitchPreview').ShowcaseEgSwitchPreview,
  EgDataList: () => require('@/views/components/ShowcaseEgDataListPreview').ShowcaseEgDataListPreview,
  EgItem: () => require('@/views/components/ShowcaseEgItemPreview').ShowcaseEgItemPreview,
  EgKeyBoard: () => require('@/views/components/ShowcaseEgKeyBoardPreview').ShowcaseEgKeyBoardPreview,
  EgDivider: () => require('@/views/components/ShowcaseDividerPreview').ShowcaseDividerPreview,
  EgDividerEnd: () =>
    require('@/views/components/ShowcaseDividerEndPreview').ShowcaseDividerEndPreview,
  EgSearch: () => require('@/views/components/ShowcaseEgSearchPreview').ShowcaseEgSearchPreview,
  EgInput: () => require('@/views/components/ShowcaseEgInputPreview').ShowcaseEgInputPreview,
  EgLocate: () => require('@/views/components/ShowcaseEgLocatePreview').ShowcaseEgLocatePreview,
  EgPopovers: () => require('@/views/components/ShowcaseEgPopoversPreview').ShowcaseEgPopoversPreview,
  EgTab: () => require('@/views/components/ShowcaseEgTabPreview').ShowcaseEgTabPreview,
  EgSegmentedControl: () =>
    require('@/views/components/ShowcaseEgSegmentedControlPreview').ShowcaseEgSegmentedControlPreview,
  EgMenuConfirmation: () =>
    require('@/views/components/ShowcaseEgMenuConfirmationPreview').ShowcaseEgMenuConfirmationPreview,
  EgInputControl: () =>
    require('@/views/components/ShowcaseEgInputControlPreview').ShowcaseEgInputControlPreview,
  EgToggle: () => require('@/views/components/ShowcaseEgTogglePreview').ShowcaseEgTogglePreview,
  EgTabBarText: () => require('@/views/components/ShowcaseEgTabBarTextPreview').ShowcaseEgTabBarTextPreview,
  EgSymbol: () => require('@/views/components/ShowcaseSymbolPreview').ShowcaseSymbolPreview,
  EgAvatar: () => require('@/views/components/ShowcaseAvatarPreview').ShowcaseAvatarPreview,
  EgAvatarPreset0: () => require('@/views/components/ShowcaseAvatarPreview').ShowcaseAvatarPreset0Preview,
  EgAvatarPreset1: () => require('@/views/components/ShowcaseAvatarPreview').ShowcaseAvatarPreset1Preview,
};

export function resolveShowcasePreviewComponent(
  exportName: string,
): ComponentType<Record<string, unknown>> | null {
  const loader = showcasePreviewLoaders[exportName];
  if (loader) {
    return loader();
  }
  return resolvePreviewComponent(exportName);
}
