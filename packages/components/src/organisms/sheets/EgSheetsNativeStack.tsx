import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import {
  ScreenStack,
  ScreenStackHeaderLeftView,
  ScreenStackHeaderRightView,
  ScreenStackItem,
} from 'react-native-screens';

import { GlassContainer } from '../../atoms/glass/GlassContainer.js';
import { shouldUseEgGlassCapsuleNativeStack } from '../../molecules/button/button-glass/EgGlassCapsule.js';
import { EgNavBarActionView } from '../tab-bar/nav-bar/EgNavBarActionView.js';
import type { EgNavBarAction, EgNavBarScrollEdgeEffect } from '../tab-bar/nav-bar/EgNavBar.types.js';
import {
  egNavBarNativeScrollEdgeEffects,
  egNavBarNativeStackOptions,
} from '../tab-bar/nav-bar/egNavBarNativeStackOptions.js';
import { mobileTheme } from '../../theme/index.js';
import { getThemeColors, type ThemeMode } from '../../theme/index.js';
import type { EgSheetsStackPage } from './EgSheetsPageStack.js';

/** 系统栏不吃屏幕安全区：Sheet 卡片自己定位，Lg 贴顶时栏项不得再被顶下去。 */
const SHEETS_STACK_SAFE_AREA_EDGES = { top: false, right: false, bottom: false, left: false } as const;

/**
 * iOS 26+ · EgSheets 壳内 Stack 交给系统 `UINavigationController`：
 * 系统 `UINavigationBar`（Liquid Glass · scroll edge）、系统 push / pop 与侧滑返回；
 * 栏项为 EDS 玻璃钮（同 page-shot 弹层内页面栈）。根页仍走 Sheet RN 顶栏。
 * 占位根须在首次 push 前挂上，否则首层会整栈落位、没有系统推进。
 */
export function EgSheetsNativeStack({
  mode,
  pages,
  background,
  backAction,
  closeAction,
  showClose,
  showTitle,
  scrollEdgeEffect,
  chromeInsetHorizontal,
  edgeShift,
  pointerEvents = 'box-none',
  onDismissed,
  onHeaderHeightChange,
  renderPage,
}: {
  mode: ThemeMode;
  pages: readonly EgSheetsStackPage[];
  background: string;
  backAction: EgNavBarAction;
  closeAction: EgNavBarAction;
  showClose: boolean;
  showTitle: boolean;
  scrollEdgeEffect: EgNavBarScrollEdgeEffect;
  /** 浮动卡片 inset；贴边为 0。系统栏按钮水平补这一档，对齐根页 RN 顶栏。 */
  chromeInsetHorizontal: number;
  /** 贴边过程中卡片外扩量；按钮随之外移，距卡片边与默认档相同。 */
  edgeShift: SharedValue<number>;
  pointerEvents?: 'box-none' | 'none';
  onDismissed: (count: number) => void;
  onHeaderHeightChange?: (height: number) => void;
  renderPage: (page: EgSheetsStackPage, isTop: boolean) => ReactNode;
}) {
  const topIndex = pages.length - 1;
  const titleColor = getThemeColors(mode)['text-base-primary'] as string;
  /**
   * 浮动卡片时系统栏按屏边排钮，比 RN 顶栏少一档卡片 inset；
   * 水平补 `sheetLayoutInset`，顶边补 `spacing-3`，与根页按钮同一位置。
   * 顶距写在栏项内部：系统栏子视图的 padding 会在 push 落位后再提交，整页下跳。
   */
  const headerButtonPadH = chromeInsetHorizontal;
  const headerButtonPadTop = mobileTheme.spacing['spacing-3'] as number;
  const leadingShiftStyle = useAnimatedStyle(
    () => ({ transform: [{ translateX: -edgeShift.value }] }),
    [edgeShift],
  );
  const trailingShiftStyle = useAnimatedStyle(
    () => ({ transform: [{ translateX: edgeShift.value }] }),
    [edgeShift],
  );
  return (
    <View style={styles.fill} pointerEvents={pointerEvents}>
      <ScreenStack style={StyleSheet.absoluteFill} nativeContainerStyle={styles.transparent}>
        {/*
          UINavigationController 不能 pop 根控制器；透明占位根让末页返回仍走系统 pop。
          占位栏保持显示但全透明：iOS 26+ 从 hidden 栏推进时，系统会在转场末尾单独挪栏，标题和按钮整段下跳。
        */}
        <ScreenStackItem
          key="eg-sheets-stack-root"
          screenId="eg-sheets-stack-root"
          activityState={2}
          style={StyleSheet.absoluteFill}
          contentStyle={styles.transparent}
          gestureEnabled={false}
          scrollEdgeEffects={egNavBarNativeScrollEdgeEffects('hidden')}
          unstable_safeAreaEdges={SHEETS_STACK_SAFE_AREA_EDGES}
          headerConfig={{
            hidden: false,
            title: ' ',
            titleColor: 'transparent',
            backgroundColor: 'transparent',
            translucent: true,
            hideShadow: true,
            hideBackButton: true,
            disableBackButtonMenu: true,
            disableTopInsetApplication: true,
            disableLeftInsetApplication: true,
            disableRightInsetApplication: true,
            disableBottomInsetApplication: true,
            experimental_userInterfaceStyle: mode === 'dark' ? 'dark' : 'light',
          }}
        >
          <View style={styles.fill} pointerEvents="none" />
        </ScreenStackItem>
        {pages.map((page, index) => {
          const isTop = index === topIndex;
          // NativeStack 禁止把已激活屏的 activityState 降回 0；栈内各页保持 2，由系统管顶层。
          const options = egNavBarNativeStackOptions({
            title: page.title,
            mode,
            showTitle,
            showLeft: true,
            left: backAction,
            showRight: showClose,
            right: showClose ? closeAction : undefined,
            background: 'auto',
            scrollEdgeEffect: isTop ? scrollEdgeEffect : 'hidden',
          });
          return (
            <ScreenStackItem
              key={page.key}
              screenId={`eg-sheets-stack-${page.key}`}
              activityState={2}
              style={StyleSheet.absoluteFill}
              contentStyle={{ backgroundColor: background }}
              gestureEnabled
              scrollEdgeEffects={egNavBarNativeScrollEdgeEffects(isTop ? scrollEdgeEffect : 'hidden')}
              unstable_safeAreaEdges={SHEETS_STACK_SAFE_AREA_EDGES}
              onDismissed={(event) => onDismissed(event.nativeEvent.dismissCount)}
              onHeaderHeightChange={
                isTop
                  ? (event) => {
                      const height = Math.round(event.nativeEvent.headerHeight);
                      if (height > 0) {
                        onHeaderHeightChange?.(height);
                      }
                    }
                  : undefined
              }
              headerConfig={{
                title: options.title,
                titleColor: showTitle ? titleColor : 'transparent',
                titleFontFamily: options.headerTitleStyle.fontFamily,
                titleFontSize: options.headerTitleStyle.fontSize,
                titleFontWeight: '600',
                backgroundColor: 'transparent',
                translucent: true,
                hideShadow: true,
                hideBackButton: true,
                disableBackButtonMenu: true,
                disableTopInsetApplication: true,
                disableLeftInsetApplication: true,
                disableRightInsetApplication: true,
                disableBottomInsetApplication: true,
                experimental_userInterfaceStyle: mode === 'dark' ? 'dark' : 'light',
                children: (
                  <>
                    <ScreenStackHeaderLeftView
                      hidesSharedBackground
                      style={{ paddingLeft: headerButtonPadH }}
                    >
                      <Animated.View style={[{ paddingTop: headerButtonPadTop }, leadingShiftStyle]}>
                        <EgNavBarActionView action={backAction} mode={mode} />
                      </Animated.View>
                    </ScreenStackHeaderLeftView>
                    {showClose ? (
                      <ScreenStackHeaderRightView
                        hidesSharedBackground
                        style={{ paddingRight: headerButtonPadH }}
                      >
                        <Animated.View style={[{ paddingTop: headerButtonPadTop }, trailingShiftStyle]}>
                          {shouldUseEgGlassCapsuleNativeStack() ? (
                            <GlassContainer morph={false}>
                              <EgNavBarActionView action={closeAction} mode={mode} />
                            </GlassContainer>
                          ) : (
                            <EgNavBarActionView action={closeAction} mode={mode} />
                          )}
                        </Animated.View>
                      </ScreenStackHeaderRightView>
                    ) : null}
                  </>
                ),
              }}
            >
              {renderPage(page, isTop)}
            </ScreenStackItem>
          );
        })}
      </ScreenStack>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
});
