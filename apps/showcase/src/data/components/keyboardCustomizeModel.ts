import type { EgKeyBoardType } from '@eds/mobile-components';

import type { DocCustomizeControl } from './types.js';

export const keyboardCustomizeDefaults: Record<string, unknown> = {
  type: 'number' satisfies EgKeyBoardType,
  submitLabel: '继续',
  showSubmit: true,
  showDecimal: true,
  pressHapticEnabled: true,
  disabled: false,
};

export const keyboardCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'type',
    label: '类型',
    options: [{ value: 'number', label: '数字' }],
  },
  { kind: 'text', key: 'submitLabel', label: '按钮文案' },
  { kind: 'boolean', key: 'showSubmit', label: '显示按钮' },
  { kind: 'boolean', key: 'showDecimal', label: '小数点' },
  { kind: 'boolean', key: 'pressHapticEnabled', label: '点按震动' },
  { kind: 'boolean', key: 'disabled', label: '禁用' },
];
