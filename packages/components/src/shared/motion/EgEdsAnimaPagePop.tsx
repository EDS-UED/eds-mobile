import type { ParamListBase } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import type { ComponentType, ReactElement } from 'react';
import { Animated, Platform } from 'react-native';

import { EgInputControlAccessoryScreenHost } from '../../molecules/button/link/input-control/egInputControlAccessoryOutlet.js';
import { EgNavBar } from '../../organisms/tab-bar/nav-bar/EgNavBar.js';
import type { EgNavBarScrollEdgeEffect } from '../../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import { markEgNavBarScrollEdgeFixed } from '../../organisms/tab-bar/nav-bar/useEgNavBarScroll.js';
import { getThemeColors, type ThemeMode } from '../../theme/index.js';
import {
  pagePopDimOpacity,
  pagePopFlightRadius,
  pagePopInSpringConfig,
  pagePopOffsetRatio,
  pagePopOutSpringConfig,
  pagePopUnderRadius,
  pagePopUnderScale,
} from './pagePopMotion.js';

type EdsPagePopCardInterpolationProps = {
  current: { progress: Animated.AnimatedInterpolation<number> };
  next?: { progress: Animated.AnimatedInterpolation<number> };
  layouts: { screen: { width: number; height: number } };
};

type PageNavigation = { goBack: () => void };

type RnStackHeaderProps = {
  options: { title?: string };
  back?: unknown;
  navigation: PageNavigation;
};

export type EgEdsAnimaPagePopOptions = {
  /**
   * 自屏幕底缘下拉关闭。默认 false。
   * Android 恒关闭：整页 Pan 与原生 ScrollView 争抢触摸。
   */
  dragDismiss?: boolean;
  mode?: ThemeMode;
  scrollEdgeEffect?: EgNavBarScrollEdgeEffect;
  /** 栈内是否绘制 `EgNavBar` header。默认 `inline`。 */
  stackHeader?: 'inline' | 'none';
};

function springSpec(config: Record<string, number>) {
  return {
    animation: 'spring' as const,
    config: {
      stiffness: config.stiffness ?? 158,
      damping: config.damping ?? 24,
      mass: config.mass ?? 1,
      overshootClamping: true,
      restDisplacementThreshold: 0.5,
      restSpeedThreshold: 0.5,
    },
  };
}

const pagePopTransitionSpec = {
  open: springSpec(pagePopInSpringConfig),
  close: springSpec(pagePopOutSpringConfig),
};

/**
 * motion-page-pop · 整页自屏底外升起 / 落回；顶圆角随行程收平；下层后退成圆角卡片并压暗。
 * 入场与离场共用同一条 progress 路径，下拉跟手不换轨。
 */
function pagePopInterpolator({
  current,
  next,
  layouts: { screen },
}: EdsPagePopCardInterpolationProps) {
  if (next) {
    const underRadius = next.progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, pagePopUnderRadius],
      extrapolate: 'clamp',
    });
    return {
      cardStyle: {
        overflow: 'hidden' as const,
        borderRadius: underRadius,
        borderCurve: 'continuous' as const,
        transform: [
          {
            scale: next.progress.interpolate({
              inputRange: [0, 1],
              outputRange: [1, pagePopUnderScale],
              extrapolate: 'clamp',
            }),
          },
        ],
      },
    };
  }

  const offset = screen.height * pagePopOffsetRatio;
  const translateY = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offset, 0],
    extrapolate: 'clamp',
  });
  const topRadius = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [pagePopFlightRadius, 0],
    extrapolate: 'clamp',
  });
  return {
    cardStyle: {
      overflow: 'hidden' as const,
      borderTopLeftRadius: topRadius,
      borderTopRightRadius: topRadius,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      borderCurve: 'continuous' as const,
      transform: [{ translateY }],
    },
    overlayStyle: {
      opacity: current.progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, pagePopDimOpacity],
        extrapolate: 'clamp',
      }),
    },
  };
}

type StackScreenLayoutProps = {
  children: ReactElement;
  route: unknown;
  navigation: unknown;
  options: unknown;
  theme: unknown;
};

type StackNavigatorHostProps = {
  screenLayout?: (props: StackScreenLayoutProps) => ReactElement;
};

function wrapEgInputControlNavigator<Props extends StackNavigatorHostProps>(
  BaseNavigator: ComponentType<Props>,
): ComponentType<Props> {
  function EgInputControlNavigator(props: Props) {
    const { screenLayout } = props;
    return (
      <BaseNavigator
        {...props}
        screenLayout={(layoutProps) => (
          <EgInputControlAccessoryScreenHost>
            {screenLayout ? screenLayout(layoutProps) : layoutProps.children}
          </EgInputControlAccessoryScreenHost>
        )}
      />
    );
  }
  EgInputControlNavigator.displayName = `EgInputControlNavigator(${
    BaseNavigator.displayName ?? BaseNavigator.name ?? 'Navigator'
  })`;
  return EgInputControlNavigator;
}

/**
 * motion-page-pop 页面栈 · 全平台 `@react-navigation/stack`（不用 iOS 26+ native-stack）。
 * 各页只传 `options={{ title }}`。
 */
export function createEgEdsAnimaPagePopNavigator<ParamList extends ParamListBase>() {
  const stack = createStackNavigator<ParamList>() as unknown as ReturnType<
    typeof createStackNavigator<ParamList>
  > & {
    Navigator: ComponentType<StackNavigatorHostProps>;
  };
  return {
    ...stack,
    Navigator: wrapEgInputControlNavigator(stack.Navigator),
  } as unknown as ReturnType<typeof createStackNavigator<ParamList>>;
}

/**
 * motion-page-pop · `createEgEdsAnimaPagePopNavigator` 的 `screenOptions`。
 * 全平台 RN：`EdsSemanticAnima('page-pop')` · 整页自屏底升起 / 落回 + RN `EgNavBar`。
 */
export function EgEdsAnimaPagePop({
  dragDismiss = false,
  mode = 'light',
  scrollEdgeEffect,
  stackHeader = 'inline',
}: EgEdsAnimaPagePopOptions = {}) {
  const hideStackHeader = stackHeader === 'none';
  const pageBackground = getThemeColors(mode)['box-page'] as string;
  return ({ navigation }: { navigation: PageNavigation }) => {
    if (scrollEdgeEffect != null && scrollEdgeEffect !== 'automatic') {
      markEgNavBarScrollEdgeFixed(navigation, true);
    }
    const motion = {
      gestureEnabled: dragDismiss && Platform.OS !== 'android',
      gestureDirection: 'vertical' as const,
      cardOverlayEnabled: true,
      cardStyle: { backgroundColor: pageBackground },
      transitionSpec: pagePopTransitionSpec,
      cardStyleInterpolator: pagePopInterpolator,
    };
    if (hideStackHeader) {
      return {
        headerShown: false,
        ...motion,
      };
    }
    return {
      ...motion,
      headerMode: 'screen' as const,
      header: ({ options, back, navigation: nav }: RnStackHeaderProps) => (
        <EgNavBar
          title={options.title}
          showLeft={back != null}
          left={{
            kind: 'icon',
            icon: 'eds-arrow-left-ios',
            accessibilityLabel: '返回',
            onPress: () => nav.goBack(),
          }}
          background="visible"
          mode={mode}
          chromeContext="overlay"
        />
      ),
    };
  };
}
