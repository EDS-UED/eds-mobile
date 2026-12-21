import { useMemo } from 'react';
import type { ViewProps } from 'react-native';

import { EgMenu } from '../EgMenu.js';
import type { EgMenuConfirmationContent } from '../EgMenu.types.js';
import { EG_MENU_CONFIRMATION_CONTENT_DEFAULTS } from './egMenuConfirmationPresets.js';
import type { EgMenuConfirmationProps } from './EgMenuConfirmation.types.js';

/** Drop-Down · Confirmation 场景 — 主/副文案 + 底栏按钮；显隐 preset 见 {@link EG_MENU_CONFIRMATION_CONTENT_DEFAULTS}。 */
export function EgMenuConfirmation(props: EgMenuConfirmationProps & Pick<ViewProps, 'style'>) {
  const {
    primaryText = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.primaryText,
    secondaryText = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.secondaryText,
    showPrimaryText = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.showPrimaryText,
    showSecondaryText = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.showSecondaryText,
    showButtons = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.showButtons,
    confirmLabel = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.confirmLabel,
    cancelLabel = EG_MENU_CONFIRMATION_CONTENT_DEFAULTS.cancelLabel,
    onConfirm,
    onCancel,
    style,
    ...menuProps
  } = props;

  const confirmation = useMemo<EgMenuConfirmationContent>(
    () => ({
      primaryText,
      secondaryText,
      showPrimaryText,
      showSecondaryText,
      showButtons,
      confirmLabel,
      cancelLabel,
      onConfirm,
      onCancel,
    }),
    [
      cancelLabel,
      confirmLabel,
      onCancel,
      onConfirm,
      primaryText,
      secondaryText,
      showButtons,
      showPrimaryText,
      showSecondaryText,
    ],
  );

  return (
    <EgMenu {...menuProps} size="md" style={style} sections={[]} confirmation={confirmation} />
  );
}