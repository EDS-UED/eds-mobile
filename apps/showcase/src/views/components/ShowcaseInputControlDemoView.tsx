import {
  EgInput,
  EgInputControl,
  EgInputControlAccessory,
  EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
  EgLink,
  mobileTheme,
  scheduleEgFieldFocus,
} from '@eds/mobile-components';
import { Stack, useLocalSearchParams } from 'expo-router';
import { createRef, useCallback, useMemo, useState } from 'react';
import { Keyboard, Platform, ScrollView, StyleSheet, View } from 'react-native';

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

/** 多字段 — 单条 accessory + `scheduleEgFieldFocus` 导航（不依赖 Scope 壳，避免 Metro 未构建时 undefined）。 */
export function ShowcaseInputControlDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const colors = useShowcaseColors();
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
        createRef<null | { focus: () => void }>(),
      ),
    [placeholders.length],
  );

  const [focusedIndex, setFocusedIndex] = useState(0);

  const focusField = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, placeholders.length - 1));
      setFocusedIndex(clamped);
      scheduleEgFieldFocus(fieldRefs[clamped]!);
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
        <View style={[styles.screen, { backgroundColor: background }]}>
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
          ) : null}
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
  chromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});