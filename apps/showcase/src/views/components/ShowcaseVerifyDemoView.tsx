import {
  createEgPagePopNavigator,
  EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK,
  EgVerifyPage,
  egVerifyScreenOptions,
  getEgVerifyTypePreset,
  type EgVerifyState,
  type ThemeMode,
} from '@eds/mobile-components';
import { VERIFY_RING_VERIFYING_DWELL_MS } from '@eds/mobile-animations';
import {
  DefaultTheme,
  NavigationContainer,
  NavigationIndependentTree,
} from '@react-navigation/native';
import type { StackScreenProps } from '@react-navigation/stack';
import { Stack as RouterStack, useLocalSearchParams, useNavigation } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import {
  parseVerifyDemoParams,
  type VerifyDemoParams,
} from '@/data/components/verifyDemoParams';
import { showcaseVerifyDemoScreenOptions } from '@/navigation/showcaseVerifyDemoStackOptions';

type StackParams = { Launcher: undefined; Verify: undefined };

const Stack = createEgPagePopNavigator<StackParams>();

const ExitContext = createContext<() => void>(() => {});
const OverlayReadyContext = createContext(true);

type VerifyDemoBody = {
  mode: ThemeMode;
  type: VerifyDemoParams['type'];
  state: EgVerifyState;
  failureCount: number;
  value: string;
  verification: VerifyDemoParams['verification'];
  countdownSeconds: VerifyDemoParams['countdownSeconds'];
  title: string;
  onChangeText: (text: string) => void;
  onConfirm: (text: string) => void;
};

const VerifyBodyContext = createContext<VerifyDemoBody | null>(null);

/** Showcase 演示用口令 · 六位 `111111` 成功，其余失败。 */
const SHOWCASE_VERIFY_DEMO_SECRET = '111111';

/** 透明底页 · 浮层真正出现后再推入 Verify，避免入场在看不见时跑完。 */
function LauncherScreen({ navigation }: StackScreenProps<StackParams, 'Launcher'>) {
  const overlayReady = useContext(OverlayReadyContext);
  useEffect(() => {
    if (!overlayReady) return;
    let pushed = false;
    const pushVerify = () => {
      if (pushed) return;
      pushed = true;
      navigation.push('Verify');
    };

    const offEnd = navigation.addListener('transitionEnd', (event) => {
      if (event.data.closing) return;
      pushVerify();
    });

    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(pushVerify);
    });

    return () => {
      offEnd();
      cancelAnimationFrame(outerFrame);
      cancelAnimationFrame(innerFrame);
    };
  }, [navigation, overlayReady]);
  return null;
}

function VerifyScreen({ navigation, route }: StackScreenProps<StackParams, 'Verify'>) {
  const body = useContext(VerifyBodyContext);
  const exit = useContext(ExitContext);
  useEffect(() => {
    return navigation.addListener('transitionEnd', (event) => {
      if (!event.data.closing) return;
      if (navigation.getState().routes.some((item) => item.key === route.key)) return;
      exit();
    });
  }, [exit, navigation, route.key]);
  if (body == null) return null;
  return (
    <EgVerifyPage
      key={body.type}
      mode={body.mode}
      onDismiss={() => navigation.goBack()}
      type={body.type}
      state={body.state}
      failureCount={body.failureCount}
      value={body.value}
      onChangeText={body.onChangeText}
      onConfirm={body.onConfirm}
      verification={body.verification}
      countdownSeconds={body.countdownSeconds}
      title={body.title}
    />
  );
}

/** 业务同款 `EgVerifyPage` + `egVerifyScreenOptions` 内层栈。 */
export function ShowcaseVerifyDemoStack({
  demo,
  onExit,
  ready = true,
}: {
  demo: VerifyDemoParams;
  onExit: () => void;
  ready?: boolean;
}) {
  const mode = demo.mode as ThemeMode;
  const preset = getEgVerifyTypePreset(demo.type);
  const [verifyState, setVerifyState] = useState<EgVerifyState>(demo.state);
  const [value, setValue] = useState(demo.defaultValue ?? '');
  const [failureCount, setFailureCount] = useState(0);
  const dwellTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (dwellTimer.current != null) {
        clearTimeout(dwellTimer.current);
      }
    },
    [],
  );

  const handleConfirm = useCallback((text: string) => {
    if (dwellTimer.current != null) {
      clearTimeout(dwellTimer.current);
    }
    setVerifyState('verifying');
    const ok = text === SHOWCASE_VERIFY_DEMO_SECRET;
    dwellTimer.current = setTimeout(() => {
      if (ok) {
        setFailureCount(0);
        setVerifyState('success');
      } else {
        setFailureCount((prev) => {
          const nextFailures = prev + 1;
          if (nextFailures >= EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK) {
            setVerifyState('locked');
          } else {
            setVerifyState('error');
          }
          return nextFailures;
        });
      }
      dwellTimer.current = null;
    }, VERIFY_RING_VERIFYING_DWELL_MS);
  }, []);

  const body: VerifyDemoBody = {
    mode,
    type: demo.type,
    state: verifyState,
    failureCount,
    value,
    verification: demo.verification,
    countdownSeconds: demo.countdownSeconds,
    title: preset.title,
    onChangeText: setValue,
    onConfirm: handleConfirm,
  };

  return (
    <GestureHandlerRootView style={styles.fill}>
      <ExitContext.Provider value={onExit}>
        <VerifyBodyContext.Provider value={body}>
          <OverlayReadyContext.Provider value={ready}>
            <NavigationIndependentTree>
              <NavigationContainer
                theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent' } }}
              >
                <Stack.Navigator
                  {...({ detachInactiveScreens: false } as object)}
                  screenOptions={egVerifyScreenOptions(mode)}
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
                    name="Verify"
                    component={VerifyScreen}
                    options={{ headerShown: false } as object}
                  />
                </Stack.Navigator>
              </NavigationContainer>
            </NavigationIndependentTree>
          </OverlayReadyContext.Provider>
        </VerifyBodyContext.Provider>
      </ExitContext.Provider>
    </GestureHandlerRootView>
  );
}

/** EgVerify 全屏演示路由 — 深链入口；详情预览改走 OverlayModal。 */
export function ShowcaseVerifyDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const demo = parseVerifyDemoParams(params);
  const parentNavigation = useNavigation();
  const closeParent = useCallback(() => parentNavigation.goBack(), [parentNavigation]);

  return (
    <>
      <RouterStack.Screen options={showcaseVerifyDemoScreenOptions() as never} />
      <ShowcaseVerifyDemoStack demo={demo} onExit={closeParent} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
