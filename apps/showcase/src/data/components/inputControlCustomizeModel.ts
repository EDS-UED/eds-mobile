import type { DocCustomizeControl } from './types.js';

export const inputControlCustomizeDefaults: Record<string, unknown> = {
  valueText: 'Input',
  showValueText: false,
  showNavigation: true,
  showTrailing: true,
  useCustomTrailing: false,
  previousDisabled: false,
  nextDisabled: false,
  doneDisabled: false,
  fieldCount: '3',
  activeFieldIndex: '1',
};

export const inputControlCustomizeControls: DocCustomizeControl[] = [
  { kind: 'boolean', key: 'showValueText', label: '中间 placeholder' },
  {
    kind: 'text',
    key: 'valueText',
    label: '中间文案',
    visibleWhen: (state) => state.showValueText === true,
  },
  { kind: 'boolean', key: 'showNavigation', label: '上一项 / 下一项' },
  { kind: 'boolean', key: 'showTrailing', label: '右侧（默认勾）' },
  { kind: 'boolean', key: 'useCustomTrailing', label: '右侧插槽（EgLink）' },
  { kind: 'boolean', key: 'previousDisabled', label: '禁用上一项' },
  { kind: 'boolean', key: 'nextDisabled', label: '禁用下一项' },
  { kind: 'boolean', key: 'doneDisabled', label: '禁用完成' },
  {
    kind: 'select',
    key: 'fieldCount',
    label: '演示字段数',
    options: [
      { value: '2', label: '2' },
      { value: '3', label: '3' },
      { value: '4', label: '4' },
    ],
  },
  {
    kind: 'select',
    key: 'activeFieldIndex',
    label: '当前聚焦字段',
    options: [
      { value: '0', label: '第 1 项' },
      { value: '1', label: '第 2 项' },
      { value: '2', label: '第 3 项' },
      { value: '3', label: '第 4 项' },
    ],
  },
];