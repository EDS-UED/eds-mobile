import {
  createEgPagePopNavigator,
  EgEdsAnimaPress,
  EgPagePop,
  egNavBarScrollContentReserve,
  egPagePopScreenOptions,
  useEgNavBarScroll,
} from '@eds/mobile-components';
import { PageStackDemoPage } from '@eds/mobile-components/preview/motion';
import {
  DefaultTheme,
  NavigationContainer,
  NavigationIndependentTree,
} from '@react-navigation/native';
import type { StackScreenProps } from '@react-navigation/stack';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { ShowcasePagePopOverlay } from '@/views/animations/ShowcasePagePopOverlay';
import { edsTokenFont } from '@/views/shared/resolveEdsTheme';
import { showcaseTheme as theme } from '@/views/shared/showcaseTheme';

type PageParams = { title: string; depth: number };
type StackParams = { Launcher: undefined; Page: PageParams };

const Stack = createEgPagePopNavigator<StackParams>();
const MAX_DEPTH = 3;
const ROOT_ROWS = ['订单详情', '回调记录', '操作日志'];

const ExitContext = createContext<() => void>(() => {});
const OverlayReadyContext = createContext(false);

/** 透明底页 · 浮层真正出现后再推入根页，避免入场在看不见时跑完。 */
function LauncherScreen({ navigation }: StackScreenProps<StackParams, 'Launcher'>) {
  const overlayReady = useContext(OverlayReadyContext);
  useEffect(() => {
    if (!overlayReady) return;
    let pushed = false;
    const pushRoot = () => {
      if (pushed) return;
      pushed = true;
      navigation.push('Page', { title: '验证入口', depth: 0 });
    };

    const offEnd = navigation.addListener('transitionEnd', (event) => {
      if (event.data.closing) return;
      pushRoot();
    });

    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(pushRoot);
    });

    return () => {
      offEnd();
      cancelAnimationFrame(outerFrame);
      cancelAnimationFrame(innerFrame);
    };
  }, [navigation, overlayReady]);
  return null;
}

function PageScreen({ navigation, route }: StackScreenProps<StackParams, 'Page'>) {
  const insets = useSafeAreaInsets();
  const scrollTopInset = egNavBarScrollContentReserve(insets.top);
  const navScroll = useEgNavBarScroll({ nativeScrollEdge: false });
  const { title, depth } = route.params;
  const exit = useContext(ExitContext);
  useEffect(() => {
    if (depth !== 0) return;
    return navigation.addListener('transitionEnd', (event) => {
      if (!event.data.closing) return;
      if (navigation.getState().routes.some((item) => item.key === route.key)) return;
      exit();
    });
  }, [depth, exit, navigation, route.key]);

  const rows = depth >= MAX_DEPTH - 1 ? [] : depth === 0 ? ROOT_ROWS : [`${title} · 下一层`];

  return (
    <PageStackDemoPage
      Page={EgPagePop}
      mode="light"
      title={title}
      backLabel="返回"
      topInset={scrollTopInset}
      contentInsetAdjustmentBehavior="never"
      showHeader={false}
      rows={rows}
      onScroll={navScroll.onScroll}
      scrollEventThrottle={navScroll.scrollEventThrottle}
      onBack={() => navigation.goBack()}
      onPush={(next) => navigation.push('Page', { title: next, depth: depth + 1 })}
    />
  );
}

/**
 * EgPagePop · `createEgPagePopNavigator` + `egPagePopScreenOptions` · 全平台 RN 整页自屏底升起 / 落回。
 * 演示挂在 `ShowcasePagePopOverlay`；RN 栈须 `detachInactiveScreens={false}`。
 */
export function ShowcasePagePopNavigationDemo({
  dragDismiss = false,
  showTrigger = true,
  open: openProp,
  onOpenChange,
}: {
  dragDismiss?: boolean;
  showTrigger?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const colors = useShowcaseColors();
  const [innerOpen, setInnerOpen] = useState(false);
  const [overlayReady, setOverlayReady] = useState(false);
  const open = openProp ?? innerOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) {
        setInnerOpen(next);
      }
      onOpenChange?.(next);
    },
    [onOpenChange, openProp],
  );
  const close = useCallback(() => setOpen(false), [setOpen]);
  const pageBackground = { backgroundColor: colors.page as string };

  useEffect(() => {
    if (!open) setOverlayReady(false);
  }, [open]);

  return (
    <View style={showTrigger ? styles.root : styles.rootHeadless}>
      {showTrigger ? (
        <EgEdsAnimaPress
          onPress={() => setOpen(true)}
          style={[styles.trigger, { backgroundColor: colors.brand as string }]}
        >
          <Text style={[styles.triggerLabel, { color: colors['text-same-white'] as string }]}>
            打开全屏弹页
          </Text>
        </EgEdsAnimaPress>
      ) : null}

      <ShowcasePagePopOverlay
        visible={open}
        onShow={() => setOverlayReady(true)}
        onRequestClose={close}
      >
        <GestureHandlerRootView style={styles.overlayFill}>
          <ExitContext.Provider value={close}>
            <OverlayReadyContext.Provider value={overlayReady}>
              <NavigationIndependentTree>
                <NavigationContainer
                  theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent' } }}
                >
                  <Stack.Navigator
                    {...({ detachInactiveScreens: false } as object)}
                    screenOptions={egPagePopScreenOptions({
                      dragDismiss,
                      mode: 'light',
                    })}
                  >
                    <Stack.Screen
                      name="Launcher"
                      options={
                        {
                          headerShown: false,
                          animationEnabled: false,
                          cardOverlayEnabled: false,
                          gestureEnabled: false,
                          contentStyle: { backgroundColor: 'transparent' },
                          cardStyle: { backgroundColor: 'transparent' },
                        } as object
                      }
                    >
                      {(props: StackScreenProps<StackParams, 'Launcher'>) => <LauncherScreen {...props} />}
                    </Stack.Screen>
                    <Stack.Screen
                      name="Page"
                      component={PageScreen}
                      options={({ route }: { route: { params: PageParams } }) =>
                        ({
                          title: route.params.title,
                          contentStyle: pageBackground,
                          cardStyle: pageBackground,
                        }) as object
                      }
                    />
                  </Stack.Navigator>
                </NavigationContainer>
              </NavigationIndependentTree>
            </OverlayReadyContext.Provider>
          </ExitContext.Provider>
        </GestureHandlerRootView>
      </ShowcasePagePopOverlay>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  rootHeadless: {
    width: 0,
    height: 0,
    overflow: 'hidden',
  },
  overlayFill: {
    flex: 1,
  },
  trigger: {
    paddingHorizontal: theme.layout.cardPaddingHorizontal,
    paddingVertical: theme.layout.cardPaddingVertical,
    borderRadius: theme.radius.full,
  },
  triggerLabel: {
    ...edsTokenFont('body-large', '600'),
  },
});
