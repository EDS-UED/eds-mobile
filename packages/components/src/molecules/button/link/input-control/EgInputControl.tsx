import type { ReactNode } from 'react';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { EgGlass } from '../../../../atoms/glass/EgGlass.js';
import { EgSymbolAction } from '../../../button/button-symbol/EgSymbolAction.js';
import { mobileTheme } from '../../../../theme/index.js';
import { EdsSansText } from '../../../../shared/EdsSansText.js';
import { inputControlValueTypography } from '../../../../shared/typographyStyles.js';
import { resolveColor } from '../../../../shared/resolveColor.js';
import { getThemeColors } from '../../../../theme/index.js';
import { EG_INPUT_CONTROL_GLASS } from './egInputControlGlass.js';
import {
  EG_INPUT_CONTROL_ICON_HIT_SIZE,
  EG_INPUT_CONTROL_MARGIN_BOTTOM,
  EG_INPUT_CONTROL_MARGIN_RIGHT,
  EG_INPUT_CONTROL_MARGIN_TOP,
  EG_INPUT_CONTROL_NAV_GAP,
  EG_INPUT_CONTROL_ROW_GAP,
  EG_INPUT_CONTROL_ROW_PADDING,
} from './egInputControlMetrics.js';
import type { EgInputControlProps } from './EgInputControl.types.js';

const RADIUS_FULL = mobileTheme.spacing['radius-full'] as number;
const VALUE_TEXT_OPACITY = 0.4;
const ICON_PREVIOUS = 'eds-arrow-up-ios';
const ICON_NEXT = 'eds-arrow-down-ios';
const ICON_DONE = 'eds-tick';

const SYMBOL_ACTION_SIZE = 'md' as const;
const SYMBOL_ACTION_TONE = 'plain' as const;

/**
 * 键盘附加条 · 条体 {@link EG_INPUT_CONTROL_GLASS}（Glass Box `interactive`）· 圆钮 {@link EgSymbolAction} `plain`。
 */
export function EgInputControl({
  mode = 'light',
  valueText = '',
  showValueText = false,
  showNavigation = true,
  previousDisabled = false,
  nextDisabled = false,
  doneDisabled = false,
  onPressPrevious,
  onPressNext,
  onPressDone,
  trailing,
  showTrailing = true,
  testID = 'input-control',
  style,
  docked = false,
  previewBackdrop,
}: EgInputControlProps) {
  const colors = getThemeColors(mode);
  const valueTypography = inputControlValueTypography();
  const valueColor = resolveColor(colors, 'text-base-primary');

  /** 仅右侧完成（勾）收键盘 · 条体与其它钮不收。 */
  const handleDonePress = useCallback(() => {
    if (doneDisabled) {
      return;
    }
    onPressDone?.();
  }, [doneDisabled, onPressDone]);

  const resolvedTrailing =
    trailing ??
    (showTrailing ? (
      <EgSymbolAction
        size={SYMBOL_ACTION_SIZE}
        tone={SYMBOL_ACTION_TONE}
        mode={mode}
        icon={ICON_DONE}
        disabled={doneDisabled}
        onPress={handleDonePress}
        retainPressUntilTouchEnd={false}
        testID={`${testID}-done`}
        accessibilityLabel="完成"
      />
    ) : null);

  return (
    <View
      testID={testID}
      style={[
        styles.host,
        docked
          ? null
          : {
              marginTop: EG_INPUT_CONTROL_MARGIN_TOP,
              marginBottom: EG_INPUT_CONTROL_MARGIN_BOTTOM,
              marginRight: EG_INPUT_CONTROL_MARGIN_RIGHT,
            },
        style,
      ]}
    >
      <EgGlass
        {...EG_INPUT_CONTROL_GLASS}
        mode={mode}
        previewBackdrop={previewBackdrop}
        borderRadiusOverride={RADIUS_FULL}
        testID={testID ? `${testID}-glass` : undefined}
        style={styles.glassHost}
      >
        <View
          pointerEvents="box-none"
          style={[
            styles.row,
            {
              padding: EG_INPUT_CONTROL_ROW_PADDING,
              gap: EG_INPUT_CONTROL_ROW_GAP,
            },
          ]}
        >
          {showNavigation ? (
            <View style={styles.navGroup} pointerEvents="box-none">
              <EgSymbolAction
                size={SYMBOL_ACTION_SIZE}
                tone={SYMBOL_ACTION_TONE}
                mode={mode}
                icon={ICON_PREVIOUS}
                disabled={previousDisabled}
                disabledStrokeColorToken="status-disable-base"
                onPress={onPressPrevious}
                retainPressUntilTouchEnd={false}
                testID={`${testID}-previous`}
                accessibilityLabel="上一个输入框"
              />
              <EgSymbolAction
                size={SYMBOL_ACTION_SIZE}
                tone={SYMBOL_ACTION_TONE}
                mode={mode}
                icon={ICON_NEXT}
                disabled={nextDisabled}
                disabledStrokeColorToken="status-disable-base"
                onPress={onPressNext}
                retainPressUntilTouchEnd={false}
                style={{ marginStart: EG_INPUT_CONTROL_NAV_GAP }}
                testID={`${testID}-next`}
                accessibilityLabel="下一个输入框"
              />
            </View>
          ) : (
            <View style={styles.navPlaceholder} pointerEvents="none" />
          )}

          <View style={styles.center} pointerEvents="none">
            {showValueText ? (
              <EdsSansText
                weight="regular"
                numberOfLines={1}
                style={[
                  valueTypography,
                  styles.valueText,
                  { color: valueColor, opacity: VALUE_TEXT_OPACITY },
                ]}
              >
                {valueText}
              </EdsSansText>
            ) : null}
          </View>

          <View style={styles.trailing} pointerEvents="box-none">
            {resolvedTrailing}
          </View>
        </View>
      </EgGlass>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    width: '100%',
    overflow: 'visible',
  },
  glassHost: {
    alignSelf: 'stretch',
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navPlaceholder: {
    width: EG_INPUT_CONTROL_ICON_HIT_SIZE,
  },
  center: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    textAlign: 'center',
    width: '100%',
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: EG_INPUT_CONTROL_ICON_HIT_SIZE,
  },
});
