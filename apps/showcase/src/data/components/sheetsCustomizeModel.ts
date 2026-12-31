import type {
  EgNavBarScrollEdgeEffect,
  EgSheetsActionsBlankCompensation,
  EgSheetsDetent,
} from '@eds/mobile-components';

import { buildRnSelfClosingSnippet } from './buildRnUsageSnippet.js';
import { SHOWCASE_SHEETS_DETENT_SIZE_OPTIONS } from './showcaseSizeOptions.js';
import type { DocCustomizeControl } from './types.js';

const DETENT_KEYS: { detent: EgSheetsDetent; key: string }[] = [
  { detent: 'small', key: 'detentSmall' },
  { detent: 'medium', key: 'detentMedium' },
  { detent: 'large', key: 'detentLarge' },
  { detent: 'adaptive', key: 'detentAdaptive' },
];

const SCROLL_EDGE_EFFECTS: EgNavBarScrollEdgeEffect[] = ['automatic', 'hard', 'soft', 'hidden'];

/** scroll edge effect 选项（iOS 26 同名）— EgSheets / EgNavBar 定制共用。 */
export const SCROLL_EDGE_EFFECT_OPTIONS = [
  { value: 'soft', label: 'soft · 渐变淡出 · 无底线' },
  { value: 'hard', label: 'hard · 渐变更实 · 有底线' },
  { value: 'automatic', label: 'automatic · 页面 soft / Sheet hard' },
  { value: 'hidden', label: 'hidden · 无效果' },
];

export function parseScrollEdgeEffect(value: unknown): EgNavBarScrollEdgeEffect | undefined {
  return SCROLL_EDGE_EFFECTS.find((item) => item === value);
}

export const sheetsCustomizeDefaults: Record<string, unknown> = {
  title: '标题',
  showTitle: true,
  showLeft: false,
  showRight: true,
  detentSmall: false,
  detentMedium: true,
  detentLarge: true,
  detentAdaptive: false,
  initialDetent: 'medium',
  dismissible: true,
  showDragIndicator: false,
  scrollEdgeEffect: 'soft',
  interaction: 'slot',
  showActions: true,
  actionsBlankCompensation: '',
  flushToEdges: false,
};

const ACTIONS_BLANK_COMPENSATION_KEYS = [
  'spacing-1',
  'spacing-2',
  'spacing-3',
  'spacing-4',
  'spacing-5',
  'spacing-6',
  'spacing-8',
  'spacing-10',
  'spacing-12',
  'spacing-14',
  'spacing-16',
] as const satisfies readonly EgSheetsActionsBlankCompensation[];

export const ACTIONS_BLANK_COMPENSATION_OPTIONS = [
  { value: '', label: '不设置（默认）' },
  ...ACTIONS_BLANK_COMPENSATION_KEYS.map((value) => ({
    value,
    label: `${value} · 扣减对应 px`,
  })),
];

export function parseActionsBlankCompensation(
  value: unknown,
): EgSheetsActionsBlankCompensation | undefined {
  if (value == null || value === '') {
    return undefined;
  }
  const key = String(value);
  return ACTIONS_BLANK_COMPENSATION_KEYS.find((item) => item === key);
}

export type SheetsInteractionKind = 'slot' | 'scroll' | 'expand' | 'nested' | 'stack';

const SHEETS_INTERACTION_KINDS: SheetsInteractionKind[] = [
  'slot',
  'scroll',
  'expand',
  'nested',
  'stack',
];

export const sheetsCustomizeControls: DocCustomizeControl[] = [
  { kind: 'text', key: 'title', label: '标题', placeholder: '标题' },
  { kind: 'boolean', key: 'showTitle', label: '显示标题' },
  { kind: 'boolean', key: 'showLeft', label: '左侧返回', row: 2 },
  { kind: 'boolean', key: 'showRight', label: '右侧关闭', row: 2 },
  { kind: 'heading', key: 'detentHeading', label: '档位' },
  { kind: 'boolean', key: 'detentSmall', label: 'sm 28%', row: 3 },
  { kind: 'boolean', key: 'detentMedium', label: 'md 50%', row: 3 },
  { kind: 'boolean', key: 'detentLarge', label: 'lg 0', row: 3 },
  { kind: 'boolean', key: 'detentAdaptive', label: '自适应', row: 4 },
  {
    kind: 'select',
    key: 'initialDetent',
    label: '初始档位',
    options: [
      ...SHOWCASE_SHEETS_DETENT_SIZE_OPTIONS,
      { value: 'adaptive', label: '自适应' },
    ],
  },
  { kind: 'boolean', key: 'flushToEdges', label: '贴边' },
  { kind: 'boolean', key: 'dismissible', label: '遮罩 / 下拉收起' },
  { kind: 'boolean', key: 'showDragIndicator', label: '拖拽指示条' },
  {
    kind: 'select',
    key: 'scrollEdgeEffect',
    label: '顶栏 scroll edge（滚入栏下显现）',
    options: SCROLL_EDGE_EFFECT_OPTIONS,
  },
  {
    kind: 'select',
    key: 'interaction',
    label: '交互形态',
    options: [
      { value: 'slot', label: 'Slot（插槽占位）' },
      { value: 'scroll', label: 'Scroll（长文本滚动）' },
      { value: 'expand', label: 'Expand（壳内展开）' },
      { value: 'nested', label: 'Nested（下级 Sheet）' },
      { value: 'stack', label: 'Stack（壳内页面栈）' },
    ],
  },
  { kind: 'boolean', key: 'showActions', label: '底部 Action' },
  {
    kind: 'select',
    key: 'actionsBlankCompensation',
    label: '留白补偿（仅 Action + adaptive）',
    options: ACTIONS_BLANK_COMPENSATION_OPTIONS,
  },
];

export type SheetsPreviewProps = {
  title: string;
  showTitle: boolean;
  showLeft: boolean;
  showRight: boolean;
  detents: EgSheetsDetent[];
  initialDetent: EgSheetsDetent;
  dismissible: boolean;
  showDragIndicator: boolean;
  scrollEdgeEffect: EgNavBarScrollEdgeEffect;
  interaction: SheetsInteractionKind;
  showActions: boolean;
  actionsBlankCompensation?: EgSheetsActionsBlankCompensation;
  flushToEdges: boolean;
};

export function buildSheetsPropsFromCustomize(state: Record<string, unknown>): SheetsPreviewProps {
  const merged = { ...sheetsCustomizeDefaults, ...state };
  const interaction =
    SHEETS_INTERACTION_KINDS.find((item) => item === merged.interaction) ?? 'slot';
  const picked = DETENT_KEYS.filter(({ key }) => Boolean(merged[key])).map(({ detent }) => detent);
  let detents: EgSheetsDetent[] = picked.length > 0 ? picked : ['medium', 'large'];
  let initialDetent: EgSheetsDetent;
  if (interaction === 'expand') {
    detents = ['adaptive', 'large'];
    initialDetent = 'adaptive';
  } else {
    const initialRaw = String(merged.initialDetent) as EgSheetsDetent;
    initialDetent = detents.includes(initialRaw) ? initialRaw : detents[0]!;
  }
  return {
    title: String(merged.title ?? ''),
    showTitle: Boolean(merged.showTitle),
    showLeft: Boolean(merged.showLeft),
    showRight: Boolean(merged.showRight),
    detents,
    initialDetent,
    dismissible: Boolean(merged.dismissible),
    showDragIndicator: Boolean(merged.showDragIndicator),
    scrollEdgeEffect: parseScrollEdgeEffect(merged.scrollEdgeEffect) ?? 'soft',
    interaction,
    showActions: Boolean(merged.showActions),
    actionsBlankCompensation: parseActionsBlankCompensation(merged.actionsBlankCompensation),
    flushToEdges: Boolean(merged.flushToEdges),
  };
}

export function buildSheetsUsageSnippet(state: Record<string, unknown>): string {
  const props = buildSheetsPropsFromCustomize(state);
  const defaults = buildSheetsPropsFromCustomize({});
  const { interaction, showActions, ...rest } = props;
  const snippet = buildRnSelfClosingSnippet(
    'EgSheets',
    {
      ...rest,
      detents: props.detents.join() === defaults.detents.join() ? undefined : props.detents,
      initialDetent: props.initialDetent === defaults.initialDetent ? undefined : props.initialDetent,
    },
    {
      defaults: {
        title: '',
        showTitle: true,
        showLeft: false,
        showRight: true,
        dismissible: true,
        showDragIndicator: false,
        scrollEdgeEffect: 'soft',
      },
    },
  );
  const actionsProp = showActions
    ? '\n  // actions 缺省为 EgBrandButton「确认」；传入即替换（按钮数量 / 样式 / 组合自定义）'
    : '\n  showActions={false}';
  const pageProp =
    interaction === 'nested'
      ? '\n  // 下级：另写 <EgSheets visible={sub} onDismiss={() => setSub(false)}>，呈现时本 Sheet 隐藏、下级显示（默认 adaptive）'
      : interaction === 'stack'
        ? '\n  // 壳内栈：插槽内 useEgSheets().pushPage({ title, children }) 推进下一页；返回 / 左缘侧滑回到上一页'
        : '';
  const slot =
    interaction === 'expand'
      ? '{/* EgEdsAnimaDeformSwap · useEgSheetsExpandContentActive() · expand() → lg · detents adaptive+large */}'
      : interaction === 'stack'
        ? '{/* Stack · useEgSheets().pushPage() / popPage() */}'
        : '{/* 内容插槽 */}';
  return snippet
    .replace(
      '<EgSheets',
      `<EgSheets\n  visible={open}\n  onDismiss={() => setOpen(false)}${pageProp}${actionsProp}`,
    )
    .replace(/\s*\/>\s*$/, `\n>\n  ${slot}\n</EgSheets>`);
}
