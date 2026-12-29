import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { useEgSideToolbarWindow } from '../../../shared/sideToolbar.js';
import { getThemeColors, type ThemeMode } from '../../../theme/index.js';
import { egTabBarTextNativeTriggerProps } from '../_shared/egTabBarTextNativeAppearance.js';
import { egTabBarNativeActiveTintColor } from '../_shared/tabBarSelectionAccent.js';
import { tabBarTextNativeLabelStyle } from '../_shared/tabBarTypography.js';
import { useEgTabBarMode } from '../_shared/useEgTabBarMode.js';
import type {
  EgTabBarNativeLayoutProps,
  EgTabBarNativeTriggerIcon,
} from './EgTabBarNativeLayout.types.js';

function resolveNativeTabsSfProp(
  sf: EgTabBarNativeTriggerIcon['sf'],
): string | { default: string; selected: string } | undefined {
  if (sf == null) {
    return undefined;
  }
  if (typeof sf === 'string') {
    return sf;
  }
  if (sf.default === sf.selected) {
    return sf.default;
  }
  return sf;
}

/**
 * iOS 26+ EgTabBar 原生栈 — 动效 / 位置 / 交互由系统 Tab 条（Expo NativeTabs）负责。
 * 须在 Expo Router 根 `_layout` 使用，与文件路由并列，不可作浮动 overlay。
 */
export function EgTabBarNativeLayout({
  tabs,
  mode: modeProp,
  hidden = false,
  tintColor: tintColorProp,
  selectionAccent = 'brand',
  minimizeBehavior = 'onScrollDown',
  itemPresentation = 'icon',
}: EgTabBarNativeLayoutProps) {
  const mode: ThemeMode = useEgTabBarMode(modeProp);
  const colors = getThemeColors(mode);
  const tintColor =
    tintColorProp ?? egTabBarNativeActiveTintColor(colors, selectionAccent);
  const textOnly = itemPresentation === 'text';
  const textNativeTriggerProps = textOnly ? egTabBarTextNativeTriggerProps() : null;
  const triggerNativeProps = {
    ios: {
      ...((textNativeTriggerProps?.unstable_nativeProps.ios as Record<string, unknown> | undefined) ??
        {}),
      experimental_userInterfaceStyle: mode,
    },
  };
  const sideToolbar = useEgSideToolbarWindow();

  return (
    <NativeTabs
      key={mode}
      hidden={hidden}
      minimizeBehavior={sideToolbar ? 'never' : minimizeBehavior}
      tintColor={tintColor}
      unstable_nativeProps={{ colorScheme: mode }}
      {...(textOnly
        ? {
            labelStyle: {
              default: tabBarTextNativeLabelStyle(),
              selected: tabBarTextNativeLabelStyle(),
            } as never,
          }
        : null)}
    >
      {tabs.map((tab) => (
        <NativeTabs.Trigger
          key={tab.routeName}
          name={tab.routeName}
          hidden={tab.hidden}
          unstable_nativeProps={triggerNativeProps as never}
        >
          {textOnly ? null : tab.icon?.src ? (
            <NativeTabs.Trigger.Icon
              src={tab.icon.src as never}
              renderingMode="template"
              md={tab.icon.md as never}
            />
          ) : tab.icon ? (
            <NativeTabs.Trigger.Icon
              sf={resolveNativeTabsSfProp(tab.icon.sf) as never}
              md={tab.icon.md as never}
            />
          ) : null}
          <NativeTabs.Trigger.Label
            selectedStyle={textOnly ? (tabBarTextNativeLabelStyle() as never) : undefined}
          >
            {tab.label}
          </NativeTabs.Trigger.Label>
          {tab.badge != null && tab.badge !== '' ? (
            <NativeTabs.Trigger.Badge>{tab.badge}</NativeTabs.Trigger.Badge>
          ) : null}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
