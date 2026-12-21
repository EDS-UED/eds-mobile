import { EdsSemanticAnima } from '@eds/mobile-animations';
import {
  EgInput,
  EgInputControl,
  EgInputControlAccessory,
  EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
  EgLink,
  mobileTheme,
} from '@eds/mobile-components';
import { Stack, useLocalSearchParams } from 'expo-router';
import { createRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { parseInputControlDemoParams } from '@/data/components/inputControlDemoParams';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';
import { edsSpacing } from '@/views/shared/resolveEdsTheme';
import { showcaseDetailScreenBackgroundColor } from '@/views/shared/showcaseTheme';

const DEMO_TITLE = 'Input Control 演示';

const FIELD_PLACEHOLDERS = [
  '字段一 · 生态环境',
  '字段二 · 法典条目',
  '字段三 · 附则说明',
  '字段四 · 附则说明',
];

/** 多字段 — 单条 `InputAccessoryView`（共用 `nativeID`）· 字段 `inputControl={false}`。 */
export function ShowcaseInputControlDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const colors = useShowcaseColors();
  const insets = useSafeAreaInsets();
  const parsed = parseInputControlDemoParams(params);
  const {
    mode,
    valueText: defaultValueText,
    showNavigation,
    showTrailing,
    useCustomTrailing,
    previousDisabled: previousDisabledProp,
    nextDisabled: nextDisabledProp,
    doneDisabled,
    fieldCount,
  } = parsed;
  const placeholders = FIELD_PLACEHOLDERS.slice(0, fieldCount);
  const background = showcaseDetailScreenBackgroundColor(colors);
  const { stackScreenOptions, rnNavBar, nativeStackNav, rnScrollPaddingTop } =
    useShowcaseStackNav(DEMO_TITLE);
  const scrollPaddingTop = nativeStackNav
    ? edsSpacing('spacing-4')
    : rnScrollPaddingTop + edsSpacing('spacing-4');

  const fieldRefs = useMemo(
    () =>
      Array.from({ length: placeholders.length }, () =>
        createRef<{ focus: () => void } | null>(),
      ),
    [placeholders.length],
  );

  const [focusedIndex, setFocusedIndex] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [screenHeight, setScreenHeight] = useState(0);

  const restEdge = edsSpacing('spacing-5');
  const keyboardEdge = edsSpacing('spacing-3');
  const inputEdge = edsSpacing('spacing-3');
  const idleBottom = Math.max(insets.bottom, restEdge);
  const offsetSpring = useMemo(() => EdsSemanticAnima('offset').springConfig, []);
  const translateY = useSharedValue(0);
  const appliedShift = useRef<number | null>(null);
  const raster = useSharedValue(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const shift = useMemo(() => {
    if (keyboardHeight <= 0 || screenHeight <= 0) {
      return 0;
    }
    return idleBottom - keyboardHeight - keyboardEdge;
  }, [idleBottom, keyboardEdge, keyboardHeight, screenHeight]);

  useEffect(() => {
    if (appliedShift.current === shift) return;
    const first = appliedShift.current === null;
    appliedShift.current = shift;
    if (first) {
      translateY.value = shift;
      return;
    }
    raster.value = true;
    translateY.value = withSpring(shift, offsetSpring, (finished) => {
      if (finished) raster.value = false;
    });
  }, [offsetSpring, raster, shift, translateY]);

  const dockStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    shouldRasterizeIOS: raster.value,
    renderToHardwareTextureAndroid: raster.value,
  }));

  const focusField = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, placeholders.length - 1));
      setFocusedIndex(clamped);
      fieldRefs[clamped]?.current?.focus();
    },
    [fieldRefs, placeholders.length],
  );

  const valueText = defaultValueText || placeholders[focusedIndex] || 'Input';
  const previousDisabled = previousDisabledProp || focusedIndex <= 0;
  const nextDisabled = nextDisabledProp || focusedIndex >= placeholders.length - 1;

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const controlBar = (
    <EgInputControl
      docked
      mode={mode}
      valueText={valueText}
      showValueText
      showNavigation={showNavigation}
      showTrailing={showTrailing && !useCustomTrailing}
      previousDisabled={previousDisabled}
      nextDisabled={nextDisabled}
      doneDisabled={doneDisabled}
      onPressPrevious={() => focusField(focusedIndex - 1)}
      onPressNext={() => focusField(focusedIndex + 1)}
      onPressDone={dismissKeyboard}
      trailing={
        useCustomTrailing ? (
          <EgLink size="sm" tone="brand" label="完成" onPress={dismissKeyboard} />
        ) : undefined
      }
      testID="input-control-demo-bar"
      style={styles.chromeReset}
    />
  );

  const accessoryNativeId = EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID;

  return (
    <ShowcaseStackScreen>
      <Stack.Screen options={stackScreenOptions} />
      {rnNavBar}
      <ShowcaseNavBlurBackdrop>
        <View
          style={[styles.screen, { backgroundColor: background }]}
          onLayout={(event) => setScreenHeight(event.nativeEvent.layout.height)}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentInsetAdjustmentBehavior={nativeStackNav ? 'automatic' : 'never'}
            contentContainerStyle={[styles.fieldScroll, { paddingTop: scrollPaddingTop }]}
            style={styles.fieldScrollHost}
          >
            <View style={styles.fieldList}>
              {placeholders.map((placeholder, index) => (
                <EgInput
                  key={placeholder}
                  mode={mode}
                  size="md"
                  placeholder={placeholder}
                  testID={`input-control-demo-field-${index}`}
                  inputRef={fieldRefs[index]}
                  inputControl={false}
                  onFocus={() => setFocusedIndex(index)}
                  inputAccessoryViewID={
                    Platform.OS === 'ios' ? accessoryNativeId : undefined
                  }
                />
              ))}
            </View>
          </ScrollView>

          {Platform.OS === 'ios' ? (
            <EgInputControlAccessory nativeID={accessoryNativeId}>
              {controlBar}
            </EgInputControlAccessory>
          ) : (
            <Animated.View
              collapsable={false}
              pointerEvents={keyboardHeight > 0 ? 'auto' : 'none'}
              style={[
                styles.dock,
                {
                  paddingBottom: idleBottom,
                  paddingHorizontal: keyboardHeight > 0 ? inputEdge : restEdge,
                  opacity: keyboardHeight > 0 ? 1 : 0,
                },
                dockStyle,
              ]}
            >
              {controlBar}
            </Animated.View>
          )}
        </View>
      </ShowcaseNavBlurBackdrop>
    </ShowcaseStackScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'visible',
  },
  fieldScrollHost: {
    flex: 1,
  },
  fieldScroll: {
    paddingHorizontal: edsSpacing('spacing-5'),
    paddingBottom: edsSpacing('spacing-6'),
  },
  fieldList: {
    alignSelf: 'stretch',
    gap: mobileTheme.spacing['spacing-3'] as number,
  },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    overflow: 'visible',
  },
  chromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});