import type { EgKeyBoardType, ThemeMode } from '@eds/mobile-components';

import { keyboardCustomizeDefaults } from './keyboardCustomizeModel.js';

export type KeyBoardDemoParams = {
  mode: ThemeMode;
  type: EgKeyBoardType;
  submitLabel: string;
  showSubmit: boolean;
  showDecimal: boolean;
  pressHapticEnabled: boolean;
  disabled: boolean;
};

function flag(value: unknown): boolean {
  return value === true || value === '1' || value === 'true';
}

function readParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function buildKeyBoardDemoParams(state: Record<string, unknown>): Record<string, string> {
  const merged = { ...keyboardCustomizeDefaults, ...state };
  const submitLabel =
    typeof merged.submitLabel === 'string' && merged.submitLabel.length > 0
      ? merged.submitLabel
      : String(keyboardCustomizeDefaults.submitLabel);
  return {
    mode: merged.mode === 'dark' ? 'dark' : 'light',
    type: 'number',
    submitLabel,
    showSubmit: merged.showSubmit === false ? '0' : '1',
    showDecimal: merged.showDecimal === false ? '0' : '1',
    pressHapticEnabled: merged.pressHapticEnabled === false ? '0' : '1',
    disabled: flag(merged.disabled) ? '1' : '0',
  };
}

export function parseKeyBoardDemoParams(
  params: Record<string, string | string[] | undefined>,
): KeyBoardDemoParams {
  const submitLabelRaw = readParam(params.submitLabel);
  return {
    mode: readParam(params.mode) === 'dark' ? 'dark' : 'light',
    type: 'number',
    submitLabel:
      submitLabelRaw && submitLabelRaw.length > 0
        ? submitLabelRaw
        : String(keyboardCustomizeDefaults.submitLabel),
    showSubmit: readParam(params.showSubmit) !== '0',
    showDecimal: readParam(params.showDecimal) !== '0',
    pressHapticEnabled: readParam(params.pressHapticEnabled) !== '0',
    disabled: flag(readParam(params.disabled)),
  };
}
