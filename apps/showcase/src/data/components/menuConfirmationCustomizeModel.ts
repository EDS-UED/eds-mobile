import type { DocCustomizeControl } from './types.js';

export const menuConfirmationButtonPresetStandard = 'standard';
export const menuConfirmationButtonPresetCustom = 'custom';

export const menuConfirmationCustomizeDefaults: Record<string, unknown> = {
  primaryText: '确认删除？',
  secondaryText: '删除后无法恢复。',
  showPrimaryText: true,
  showSecondaryText: true,
  showButtons: true,
  buttonPreset: menuConfirmationButtonPresetStandard,
  confirmLabel: '确定',
  triggerSlotLabel: '打开确认菜单',
  placement: 'bottom',
  align: 'start',
  forceRnImplementation: false,
};

export const menuConfirmationCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'text',
    key: 'triggerSlotLabel',
    label: '触发器（插槽）',
  },
  {
    kind: 'boolean',
    key: 'showPrimaryText',
    label: '主文本',
  },
  {
    kind: 'text',
    key: 'primaryText',
    label: '主文案',
    visibleWhen: (state) => state.showPrimaryText !== false,
  },
  {
    kind: 'boolean',
    key: 'showSecondaryText',
    label: '副文本',
  },
  {
    kind: 'text',
    key: 'secondaryText',
    label: '副文案',
    visibleWhen: (state) => state.showSecondaryText !== false,
  },
  {
    kind: 'boolean',
    key: 'showButtons',
    label: '确定按钮',
  },
  {
    kind: 'select',
    key: 'buttonPreset',
    label: '按钮文案',
    options: [
      {
        value: menuConfirmationButtonPresetStandard,
        label: '标准（浅底 · 危险字色 · Md · 通栏）',
      },
      { value: menuConfirmationButtonPresetCustom, label: '自定义' },
    ],
    visibleWhen: (state) => state.showButtons !== false,
  },
  {
    kind: 'text',
    key: 'confirmLabel',
    label: '确定按钮文案',
    visibleWhen: (state) =>
      state.showButtons !== false && state.buttonPreset === menuConfirmationButtonPresetCustom,
  },
];