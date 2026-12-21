import { StyleSheet, Text, View } from 'react-native';

import { EgButton } from '../../../button/button/EgButton.js';
import { edsFontStyle } from '../../../../shared/fontFamily.js';
import { getThemeColors, mobileTheme } from '../../../../theme/index.js';
import type { EgMenuConfirmationContent } from '../EgMenu.types.js';
import {
  egMenuConfirmationButtonGapPx,
  egMenuConfirmationButtonsTopGapPx,
  egMenuConfirmationContainerPaddingPx,
  egMenuConfirmationTextGapPx,
} from './egMenuConfirmationMetrics.js';

type EgMenuConfirmationPanelProps = {
  confirmation: EgMenuConfirmationContent;
  mode: 'light' | 'dark';
  onConfirm: () => void;
};

export function countEgMenuConfirmationRevealRows(
  confirmation?: EgMenuConfirmationContent,
): number {
  if (!confirmation) {
    return 0;
  }
  let rows = 0;
  if (confirmation.showPrimaryText !== false && (confirmation.primaryText?.length ?? 0) > 0) {
    rows += 1;
  }
  if (confirmation.showSecondaryText !== false && (confirmation.secondaryText?.length ?? 0) > 0) {
    rows += 1;
  }
  if (confirmation.showButtons !== false) {
    rows += 1;
  }
  return rows;
}

export function EgMenuConfirmationPanel({
  confirmation,
  mode,
  onConfirm,
}: EgMenuConfirmationPanelProps) {
  const colors = getThemeColors(mode);
  const typoBase = mobileTheme.typography.base;
  const showPrimary =
    confirmation.showPrimaryText !== false && (confirmation.primaryText?.length ?? 0) > 0;
  const showSecondary =
    confirmation.showSecondaryText !== false && (confirmation.secondaryText?.length ?? 0) > 0;
  const showButtons = confirmation.showButtons !== false;

  const pad = egMenuConfirmationContainerPaddingPx();

  return (
    <View style={[styles.root, { padding: pad }]}>
      {showPrimary ? (
        <Text
          style={[
            styles.primary,
            {
              color: colors['text-base-primary'] as string,
              fontSize: typoBase['size-body-large'] as number,
              lineHeight: typoBase['line-height-body-large'] as number,
              ...edsFontStyle(String(typoBase['weight-medium']) as '500'),
            },
          ]}
        >
          {confirmation.primaryText}
        </Text>
      ) : null}
      {showSecondary ? (
        <Text
          style={[
            styles.secondary,
            {
              color: colors['text-base-secondary'] as string,
              fontSize: typoBase['size-footnote'] as number,
              lineHeight: typoBase['line-height-footnote'] as number,
              ...edsFontStyle(String(typoBase['weight-regular']) as '400'),
              marginTop: showPrimary ? egMenuConfirmationTextGapPx() : 0,
            },
          ]}
        >
          {confirmation.secondaryText}
        </Text>
      ) : null}
      {showButtons ? (
        <View
          style={[
            styles.buttons,
            {
              marginTop: showPrimary || showSecondary ? egMenuConfirmationButtonsTopGapPx() : 0,
              gap: egMenuConfirmationButtonGapPx(),
            },
          ]}
        >
          <EgButton
            tone="subtle"
            figmaType="secondary"
            labelStyle="danger"
            size="md"
            mode={mode}
            onPress={onConfirm}
            testID="eg-menu-confirmation-confirm"
            style={styles.buttonFullWidth}
          >
            {confirmation.confirmLabel ?? '确定'}
          </EgButton>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
  },
  primary: {
    textAlign: 'left',
  },
  secondary: {
    textAlign: 'left',
  },
  buttons: {
    alignSelf: 'stretch',
  },
  buttonFullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
});