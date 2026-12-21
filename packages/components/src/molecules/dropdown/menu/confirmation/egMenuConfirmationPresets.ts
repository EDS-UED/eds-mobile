import type { EgMenuConfirmationContent } from '../EgMenu.types.js';

export const EG_MENU_CONFIRMATION_DEFAULT_PRIMARY_TEXT = '确认删除？';
export const EG_MENU_CONFIRMATION_DEFAULT_SECONDARY_TEXT = '删除后无法恢复。';
export const EG_MENU_CONFIRMATION_DEFAULT_CONFIRM_LABEL = '确定';
export const EG_MENU_CONFIRMATION_DEFAULT_CANCEL_LABEL = '取消';

export const EG_MENU_CONFIRMATION_CONTENT_DEFAULTS = {
  primaryText: EG_MENU_CONFIRMATION_DEFAULT_PRIMARY_TEXT,
  secondaryText: EG_MENU_CONFIRMATION_DEFAULT_SECONDARY_TEXT,
  showPrimaryText: true,
  showSecondaryText: true,
  showButtons: true,
  confirmLabel: EG_MENU_CONFIRMATION_DEFAULT_CONFIRM_LABEL,
  cancelLabel: EG_MENU_CONFIRMATION_DEFAULT_CANCEL_LABEL,
} satisfies EgMenuConfirmationContent;