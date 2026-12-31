import {
  AVATAR_NATIVE_PALETTE_SIZE,
  EG_SWITCH_DEFAULT_SIZE,
  EG_TOGGLE_MARK_DEFAULT_SIZE,
  formatAvatarPaletteName,
} from '@eds/mobile-components';

import {
  defaultBlurGlassCustomizeState,
  defaultScrollEdgeCustomizeState,
  blurGlassCustomizeControls,
  scrollEdgeCustomizeControls,
  readGlassBlurTier,
  readGlassFaceTier,
  readGlassBoxRadiusToken,
  readGlassPressLightTier,
  readGlassPressScaleTier,
  readGlassShadowTier,
  readNativeLiquidGlassStyle,
  resolveScrollEdgeStyle,
} from '@/data/tokens/glassEffectCustomizeModel';
import { glassBoxRadiusTokenPx } from '@/views/tokens/glassBoxPreviewMetrics';
import { SHOWCASE_SCROLL_EDGE_EG_SLUG } from '@/data/components/showcaseInfraCatalog';
import {
  inputCodeCustomizeControls,
  inputCodeCustomizeDefaults,
} from './inputCodeCustomizeModel.js';

import type { DocCustomizeControl, DocPropRow } from './types.js';
import { buildRnSelfClosingSnippet } from './buildRnUsageSnippet.js';
import {
  buildMenuSectionsFromCustomize,
  menuCustomizeControls,
  menuCustomizeDefaults,
  resolveMenuDefaultSelectedId,
  stripMenuCustomizeMeta,
} from './menuCustomizeModel.js';
import {
  menuConfirmationCustomizeControls,
  menuConfirmationCustomizeDefaults,
} from './menuConfirmationCustomizeModel.js';
import {
  inputControlCustomizeControls,
  inputControlCustomizeDefaults,
} from './inputControlCustomizeModel.js';
import {
  buildSheetsUsageSnippet,
  SCROLL_EDGE_EFFECT_OPTIONS,
  sheetsCustomizeControls,
  sheetsCustomizeDefaults,
} from './sheetsCustomizeModel.js';
import {
  buildVerifyPageUsageSnippet,
  verifyCustomizeControls,
  verifyCustomizeDefaults,
} from './verifyCustomizeModel.js';
import {
  dataListComponentCustomizeControls,
  dataListCustomizeDefaults,
  dataListSlotCustomizeCards,
  isDataListRowCountBusiness,
  readDataListRowCount,
} from './dataListCustomizeModel.js';
import {
  itemComponentCustomizeControls,
  itemCustomizeDefaults,
  itemSlotCustomizeControls,
} from './itemCustomizeModel.js';
import {
  keyboardCustomizeControls,
  keyboardCustomizeDefaults,
} from './keyboardCustomizeModel.js';
import { tagCustomizeControls, tagCustomizeDefaults } from './tagCustomizeModel.js';
import {
  buildEgSegmentedControlPreviewSegments,
  buildEgTogglePreviewItems,
  buildEgTabPreviewItems,
  readTabSegmentCount,
  segmentedControlCustomizeControls,
  segmentedControlCustomizeDefaults,
  stripTabSlideCustomizeMeta,
  tabSlideCustomizeControls,
  tabSlideCustomizeDefaults,
} from './tabCustomizeModel.js';
import {
  buildTabBarTextDefaultSelectedOptions,
  readTabBarTextTabCount,
  stripTabBarTextCustomizeMeta,
  tabBarTextCustomizeControls,
  tabBarTextCustomizeDefaults,
} from './tabBarTextCustomizeModel.js';
import {
  pageBodyCustomizeControls,
  pageBodyCustomizeDefaults,
  pageBodyCustomizeSummary,
} from './pageBodyCustomizeModel.js';
import {
  splitPageCustomizeControls,
  splitPageCustomizeDefaults,
  splitPageDemoNavBarsOf,
  splitPagePropsFromCustomize,
} from './splitPageCustomizeModel.js';
import { switchCustomizeControls, switchCustomizeDefaults } from './switchCustomizeModel.js';
import {
  toggleMarkCustomizeControls,
  toggleMarkCustomizeDefaults,
} from './toggleMarkCustomizeModel.js';
import {
  BUTTON_OPTION_LABEL_STYLES,
  BUTTON_SHOWCASE_SIZES,
  BUTTON_SHOWCASE_TONES,
  BUTTON_SHOWCASE_VARIANTS,
  BUTTON_SHOWCASE_WIDTHS,
  buttonShowcaseDefaults,
  buttonShowcaseExportForTone,
  buttonShowcaseVariantToFigmaType,
  resolveButtonShowcaseVariantOptions,
  LINK_BUTTON_SHOWCASE_TONES,
  type ButtonShowcaseTone,
} from './buttonShowcaseModel.js';
import {
  buttonGlassIconSizeCustomizeControls,
  buttonGlassIconSizeCustomizeDefaults,
} from './buttonGlassCustomizeModel.js';
import {
  SHOWCASE_AVATAR_SIZE_OPTIONS,
  SHOWCASE_AVATAR_SIZE_OPTIONS_TO_2XL,
  SHOWCASE_GLASS_TEXT_SIZE_OPTIONS,
  SHOWCASE_INPUT_SIZE_OPTIONS,
  SHOWCASE_LINK_SIZE_OPTIONS,
  SHOWCASE_SYMBOL_ACTION_SIZE_OPTIONS,
  SHOWCASE_SYMBOL_SIZE_OPTIONS,
  SHOWCASE_TAG_SIZE_OPTIONS,
} from './showcaseSizeOptions.js';

export type RnDocConfig = {
  componentTag: string;
  /** Catalog preview slug (playground ComponentDetailScreen). */
  previewSlug: string;
  previewMode?: 'slug' | 'family';
  family?: string;
  importCode: string;
  customizeDefaults: Record<string, unknown>;
  customizeControls: DocCustomizeControl[];
  /** 插槽定制（如 EgDataList）· 独立「插槽」卡片。 */
  customizeSlotControls?: DocCustomizeControl[];
  /** 插槽 / 内容 — 多张子卡片 · 优先于 `customizeSlotControls` 单卡。 */
  customizeSlotCards?: DocCustomizeControl[][];
  /** 多卡区块 DocSection 标题 · 默认「插槽」。 */
  customizeSlotSectionTitle?: string;
  /** Menu — 分组切换 + 添加分组，而非一次展示全部组。 */
  customizeLayout?: 'menu-sections';
  propRows: DocPropRow[];
  buildUsageSnippet?: (state: Record<string, unknown>) => string;
  propQueryKeys?: string[];
};

const FIELD_EVENTS = [
  { value: 'default', label: '默认' },
  { value: 'entering', label: '输入中' },
  { value: 'done', label: '已完成' },
  { value: 'tap', label: '点击' },
  { value: 'disable', label: '禁用' },
] as const;

const CONTROL_SIZES = SHOWCASE_INPUT_SIZE_OPTIONS;

const fieldCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'size',
    label: '尺寸',
    options: [...CONTROL_SIZES],
  },
  {
    kind: 'select',
    key: 'event',
    label: '状态',
    options: [...FIELD_EVENTS],
  },
  { kind: 'text', key: 'placeholder', label: '占位符' },
  { kind: 'boolean', key: 'disabled', label: '禁用' },
];

const fieldCustomizeDefaults = {
  size: 'xl',
  event: 'default',
  placeholder: 'Input',
  disabled: false,
} as const;

const fieldPropRows: DocPropRow[] = [
  { name: 'size', type: "'xl' | 'lg' | 'md' | 'sm' | 'xs'", defaultValue: "'xl'", description: '控件尺寸' },
  { name: 'event', type: 'FieldEvent', defaultValue: 'undefined', description: '视觉状态' },
  { name: 'placeholder', type: 'string', defaultValue: 'undefined', description: '占位文案' },
  { name: 'value', type: 'string', defaultValue: 'undefined', description: '受控值' },
  { name: 'defaultValue', type: 'string', defaultValue: 'undefined', description: '非受控初始值' },
  { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
  { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
];

const menuCustomizeDefaultsSnapshot = { ...menuCustomizeDefaults };

function menuConfirmationDoc(): RnDocConfig {
  const defaults = { ...menuConfirmationCustomizeDefaults };
  return {
    componentTag: 'EgMenuConfirmation',
    previewSlug: 'dropdown-confirmation',
    importCode: `import { EgMenuConfirmation } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: menuConfirmationCustomizeControls,
    propRows: [
      { name: 'primaryText', type: 'string', defaultValue: '确认删除？', description: '主文本' },
      { name: 'secondaryText', type: 'string', defaultValue: '删除后无法恢复。', description: '副文本' },
      { name: 'showPrimaryText', type: 'boolean', defaultValue: 'true', description: '显示主文本' },
      { name: 'showSecondaryText', type: 'boolean', defaultValue: 'true', description: '显示副文本' },
      { name: 'showButtons', type: 'boolean', defaultValue: 'true', description: '显示按钮组' },
      {
        name: 'confirmLabel',
        type: 'string',
        defaultValue: '确定',
        description: '确定文案 · subtle 浅底 + labelStyle danger · Md 通栏',
      },
      { name: 'onConfirm', type: '() => void', defaultValue: 'undefined', description: '确定回调' },
      {
        name: 'trigger',
        type: 'ReactNode | (ctx) => ReactNode',
        defaultValue: '业务插槽',
        description: '触发器插槽（Showcase 演示壳）',
      },
      { name: 'placement', type: "'top' | 'bottom'", defaultValue: "'bottom'", description: '出现方向' },
      { name: 'align', type: "'start' | 'center' | 'end'", defaultValue: "'start'", description: '水平对齐' },
      { name: 'forceRnImplementation', type: 'boolean', defaultValue: 'false', description: '强制 RN 浮层' },
    ],
    propQueryKeys: [
      'showPrimaryText',
      'showSecondaryText',
      'showButtons',
      'primaryText',
      'secondaryText',
      'buttonPreset',
      'confirmLabel',
      'triggerSlotLabel',
      'placement',
      'align',
    ],
    buildUsageSnippet: (state) => {
      const merged = { ...defaults, ...state };
      return buildRnSelfClosingSnippet('EgMenuConfirmation', merged, { defaults });
    },
  };
}

function menuBodyDoc(): RnDocConfig {
  const defaults = { ...menuCustomizeDefaultsSnapshot };
  return {
    componentTag: 'EgMenu',
    previewSlug: 'menu-body',
    importCode: `// 触发器：默认 EgGlassCapsule 胶囊，或 trigger 插槽
import { EgMenu } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: menuCustomizeControls,
    customizeLayout: 'menu-sections',
    propRows: [
      { name: 'sections', type: 'EgMenuSection[]', defaultValue: '—', description: '分组 · title? + items' },
      { name: 'items', type: 'EgMenuItem[]', defaultValue: '—', description: '单段菜单（兼容）' },
      { name: 'trigger', type: 'ReactNode | (ctx) => ReactNode', defaultValue: 'EgGlassCapsule 胶囊', description: '触发器插槽' },
      { name: 'triggerIcon', type: 'string', defaultValue: "'eds-more-ios'", description: '默认玻璃胶囊 symbol' },
      { name: 'selectedId', type: 'string', defaultValue: 'undefined', description: '受控选中 id' },
      { name: 'size', type: "'xl' | 'lg' | 'md' | 'sm' | 'xs'", defaultValue: "'md'", description: '默认玻璃触发器尺寸' },
      { name: 'forceRnImplementation', type: 'boolean', defaultValue: 'false', description: '强制 RN 浮层（跳过 iOS 系统 Menu）' },
      { name: 'placement', type: "'top' | 'bottom'", defaultValue: "'bottom'", description: '出现方向 · 盖住触发器' },
      { name: 'align', type: "'start' | 'center' | 'end'", defaultValue: "'start'", description: '水平对齐' },
      { name: 'menuWidth', type: 'number', defaultValue: '268', description: '浮层宽度 (px)' },
      { name: 'menuMaxHeight', type: 'number', defaultValue: '580', description: '浮层最大高度 (px)' },
    ],
    propQueryKeys: [
      'triggerVariant',
      'triggerSlotLabel',
      'size',
      'triggerIcon',
      'disabled',
      'placement',
      'align',
      'forceRnImplementation',
      'menuWidth',
      'menuMaxHeight',
      'sectionCount',
      'showItemIcon',
    ],
    buildUsageSnippet: (state) => {
      const merged = { ...defaults, ...state };
      const sections = buildMenuSectionsFromCustomize(merged);
      const preview = stripMenuCustomizeMeta({
        ...merged,
        sections,
        defaultSelectedId: resolveMenuDefaultSelectedId(merged, sections),
      });
      return buildRnSelfClosingSnippet('EgMenu', preview, {
        defaults: stripMenuCustomizeMeta(defaults),
      });
    },
  };
}

function verifyBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgVerify',
    previewSlug: 'verify-body',
    importCode: `// 业务全屏路由 · EgVerifyPage + egVerifyScreenOptions（EgPagePop · motion-page-pop · 与 Showcase verify-demo 一致）
import { EgVerifyPage, createEgPagePopNavigator, egVerifyScreenOptions } from '@eds/mobile-components';
// 详情内联 preview 才用 EgVerify layout="embedded"`,
    customizeDefaults: { ...verifyCustomizeDefaults },
    customizeControls: verifyCustomizeControls,
    propRows: [
      { name: 'type', type: 'EgVerifyType', defaultValue: "'trade-password'", description: '验证方式 · Passkey / 交易密码 / Google / 邮箱 / 2FA' },
      { name: 'state', type: 'EgVerifyState', defaultValue: "'idle'", description: '环点阵 + 输入区状态 · idle / verifying / success / error' },
      { name: 'value', type: 'string', defaultValue: 'undefined', description: '受控口令 / 密码' },
      { name: 'defaultValue', type: 'string', defaultValue: "''", description: '非受控初始值' },
      { name: 'verification', type: 'string', defaultValue: 'undefined', description: '验证 · 副文本说明（缺省走类型 preset）' },
      {
        name: 'failureCount',
        type: 'number',
        defaultValue: 'undefined',
        description: '已连续失败次数 · 自剩余 2 次起吐司预警 · 共 5 次机会',
      },
      {
        name: 'passwordErrorText',
        type: 'string',
        defaultValue: "'密码有误，请重试'",
        description: '交易密码失败 · 输入框下行内（typography-body-medium-strong · status-danger）',
      },
      {
        name: 'countdownSeconds',
        type: 'number | null',
        defaultValue: '60',
        description: '邮箱重发倒计时初值（秒）· 底栏「Ns｜粘贴」',
      },
      { name: 'onResend', type: '() => void', defaultValue: 'undefined', description: '邮箱验证码重发' },
      { name: 'resendLabel', type: 'string', defaultValue: "'重发'", description: '倒计时结束后左侧操作文案' },
      { name: 'onConfirm', type: '(value) => void', defaultValue: 'undefined', description: '确定 · 通常在 success 后可用' },
      { name: 'onForgot', type: '() => void', defaultValue: 'undefined', description: '忘记密码' },
      { name: 'onSwitch', type: '() => void', defaultValue: 'undefined', description: '切换验证方式' },
      { name: 'onRetry', type: '() => void', defaultValue: 'undefined', description: '验证码失败重试' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      {
        name: 'onDismiss',
        type: '() => void',
        defaultValue: '—',
        description: '全屏 `EgVerifyPage` 关闭 · 栈屏配 `egVerifyScreenOptions`',
      },
    ],
    propQueryKeys: Object.keys(verifyCustomizeDefaults),
    buildUsageSnippet: buildVerifyPageUsageSnippet,
  };
}

function sheetsBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgSheets',
    previewSlug: 'sheets-body',
    importCode: `// 卡片 EgGlass glass-sheets-box · 遮罩 effect-sheets-background-shallow / deep · EgNavBar · EdsSemanticAnima('sheets')
import { EgSheets, useEgSheets } from '@eds/mobile-components';`,
    customizeDefaults: { ...sheetsCustomizeDefaults },
    customizeControls: sheetsCustomizeControls,
    propRows: [
      { name: 'visible', type: 'boolean', defaultValue: '—', description: '是否呈现' },
      { name: 'onDismiss', type: '() => void', defaultValue: '—', description: '收起动画结束后回调' },
      { name: 'detents', type: "('small' | 'medium' | 'adaptive' | 'large')[]", defaultValue: "['medium', 'large']", description: '档位 · 小 28% / 中 50% · 自适应 = 顶栏 + 内容（上限同 large）· 大 = 顶边贴系统条（safe area top）spacing-0 · 下级 Sheet 默认 [\'adaptive\']' },
      { name: 'initialDetent', type: "'small' | 'medium' | 'adaptive' | 'large'", defaultValue: "'medium'", description: '打开时档位' },
      { name: 'detent', type: "'small' | 'medium' | 'adaptive' | 'large'", defaultValue: 'undefined', description: '受控档位 · 变化即弹簧吸附' },
      { name: 'onDetentChange', type: '(detent) => void', defaultValue: 'undefined', description: '拖拽吸附到新档位' },
      { name: 'title', type: 'string', defaultValue: 'undefined', description: '顶部 EgNavBar 标题 · 顶栏悬浮于内容上，背景 auto（滚动时显现）' },
      { name: 'showTitle', type: 'boolean', defaultValue: 'true', description: '显示标题' },
      { name: 'showLeft', type: 'boolean', defaultValue: 'false', description: '显示左侧返回 · 按钮由 EDS 锁定（eds-arrow-left-ios），业务侧禁止修改 / 替换 · 下级 Sheet 默认显示' },
      { name: 'onBack', type: '() => void', defaultValue: 'undefined', description: '左侧返回点击回调 · 下级 Sheet 缺省为收起自身、回到上级' },
      { name: 'showRight', type: 'boolean', defaultValue: 'true', description: '显示右侧关闭 · 按钮由 EDS 锁定（eds-close，点击收起），业务侧禁止修改 / 替换' },
      {
        name: 'flushToEdges',
        type: 'boolean',
        defaultValue: 'false',
        description: '贴边 · 开启后各档位左右及底外边距为 0（默认关 · 浮动 inset）',
      },
      { name: 'dismissible', type: 'boolean', defaultValue: 'true', description: '遮罩点击 / 下拉 / 系统返回可收起' },
      { name: 'showDragIndicator', type: 'boolean', defaultValue: 'false', description: '顶部拖拽指示条 · 叠在卡片顶缘，不侵占 NavBar 顶边距' },
      { name: 'scrollEdgeEffect', type: "'automatic' | 'hard' | 'soft' | 'hidden'", defaultValue: "'soft'", description: '顶栏 scroll edge · 静止 hidden，内容滚入栏下后用此样式（默认 soft）· iOS 26+ 系统 Scroll Edge · iOS 26 以下遮罩浅 · Android 遮罩深 · automatic 按 Sheet 解析为 hard' },
      { name: 'children', type: 'ReactNode', defaultValue: 'undefined', description: '内容插槽 · 顶栏下方滚动区；最高档可滚动，自适应档按其高度定档。Stack：插槽内 useEgSheets().pushPage() 推进下一页，返回 / 左缘侧滑回到上一页。iOS 26+ 推入页系统 NavBar' },
      { name: 'useEgSheets().pushPage', type: '(page: { key?: string; title?: string; children: ReactNode }) => void', defaultValue: '—', description: '壳内页面栈 · 推进下一页 · Semantic page 几何、弹簧关。iOS 26+ 系统 NavBar 与系统 push / pop' },
      { name: 'useEgSheets().popPage', type: '() => void', defaultValue: '—', description: '壳内页面栈 · 返回上一页 · Recipe page-back' },
      { name: 'useEgSheets().stackDepth', type: 'number', defaultValue: '0', description: '壳内页面栈 · 已推入层数 · 根页为 0' },
      { name: 'actions', type: 'ReactNode', defaultValue: 'undefined', description: '底部 action 插槽 · 始终贴当前档位底边；缺省一个 EgBrandButton「确认」（点击收起），传入即替换，按钮数量 / 样式 / 组合由业务自定义' },
      { name: 'showActions', type: 'boolean', defaultValue: 'true', description: '显示底部 action 插槽' },
      {
        name: 'actionsBlankCompensation',
        type: 'EgSheetsActionsBlankCompensation',
        defaultValue: 'undefined',
        description:
          '留白补偿 · `showActions` 且 detents 含 `adaptive` 时从自适应高度扣减对应 spacing（px）；未传则保持既有算法',
      },
      { name: 'contentStyle', type: 'StyleProp<ViewStyle>', defaultValue: 'undefined', description: '内容插槽容器样式（默认左右 / 底部 spacing-5）' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: Object.keys(sheetsCustomizeDefaults),
    buildUsageSnippet: buildSheetsUsageSnippet,
  };
}

function pageBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgPage',
    previewSlug: 'page-body',
    importCode: `// EgPage 本体 + createEgPageNavigator / egPageScreenOptions（EgEdsAnimaPage · EdsSemanticAnima('page')）
import {
  createEgPageNavigator,
  egPageScreenOptions,
  EgPage,
} from '@eds/mobile-components';`,
    customizeDefaults: pageBodyCustomizeDefaults,
    customizeControls: pageBodyCustomizeControls,
    propRows: [
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题 · 页面底色 box-page' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '滚动内容插槽' },
      {
        name: 'contentPaddingTop',
        type: 'number',
        defaultValue: '12（lg）',
        description: '顶边距（px）· 导航占位之后；未传默认 lg。Customize 档位 xs–2xl / 自定义',
      },
      {
        name: 'contentPaddingHorizontal',
        type: 'number',
        defaultValue: '20（spacing-5）',
        description: '左右边距 · 未传用 token 默认；`contentContainerStyle` 可覆盖',
      },
      {
        name: 'contentPaddingBottom',
        type: 'number',
        defaultValue: '40（spacing-10）',
        description: '底边距 · 未传用 token 默认；`contentContainerStyle` 可覆盖',
      },
      {
        name: 'scrollTopInset',
        type: 'number',
        defaultValue: 'undefined',
        description: '顶栏占位（不含顶边距）· iOS 26+ automatic 时忽略',
      },
      {
        name: 'contentInsetAdjustmentBehavior',
        type: "'automatic' | 'never'",
        defaultValue: "'automatic'",
        description: 'iOS 26+ 系统栏 automatic；RN 顶栏留白时 never',
      },
      { name: 'contentContainerStyle', type: 'StyleProp<ViewStyle>', defaultValue: 'undefined', description: '业务样式最后合并 · 同名字段以业务为准' },
      { name: 'onScroll', type: 'ScrollView props', defaultValue: 'useEgNavBarScroll()', description: '与顶栏 background="auto" 联动' },
      {
        name: 'nativeScrollEdge',
        type: 'boolean',
        defaultValue: 'true',
        description:
          'iOS 26+ 由本页滚动驱动系统 scroll edge（静止 hidden · 滚入 soft）；页根须 EgPage 为首 ScrollView',
      },
      {
        name: 'spring',
        type: 'boolean',
        defaultValue: 'true',
        description:
          '与 egPageScreenOptions({ spring }) 同语义 · RN 栈推入 / 返回弹簧，默认开；false 改 timing。iOS 26+ 系统转场忽略。EgSheets Stack 关',
      },
    ],
    propQueryKeys: [
      'mode',
      'contentPaddingTopPreset',
      'contentPaddingTopCustom',
      'pageHorizontal',
      'pageHorizontalReverse',
      'pageVertical',
      'pageDragDismiss',
      'pageContentWave',
      'pageSpring',
    ],
    buildUsageSnippet: (state) => {
      const top = pageBodyCustomizeSummary(state ?? pageBodyCustomizeDefaults);
      return `const Stack = createEgPageNavigator<ParamList>();
<Stack.Navigator screenOptions={egPageScreenOptions({ mode: 'light', spring: true })}>
  …
</Stack.Navigator>
<EgPage mode="light" contentPaddingTop={/* ${top} */}>
  {/* 默认 左右 20 · 底 40 · 顶边距可 contentPaddingTop 或 contentContainerStyle 覆盖 */}
</EgPage>`;
    },
  };
}

function pagePopBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgPagePop',
    previewSlug: 'page-pop-body',
    importCode: `// EgPagePop 本体 + createEgPagePopNavigator / egPagePopScreenOptions（EgEdsAnimaPagePop · EdsSemanticAnima('page-pop')）
import {
  createEgPagePopNavigator,
  egPagePopScreenOptions,
  EgPagePop,
} from '@eds/mobile-components';`,
    customizeDefaults: { mode: 'light', pagePopDragDismiss: false },
    customizeControls: [{ kind: 'boolean', key: 'pagePopDragDismiss', label: '拖拽关闭' }],
    propRows: [
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题 · 页面底色 box-page' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '滚动内容插槽 · 边距与 EgPage 同轨' },
      {
        name: 'createEgPagePopNavigator',
        type: '函数 → Stack',
        defaultValue: '—',
        description: '全平台 RN JS 栈 · 不用 iOS 26+ native-stack',
      },
      {
        name: 'egPagePopScreenOptions',
        type: '函数 → screenOptions',
        defaultValue: '—',
        description: "motion-page-pop · dragDismiss 默认 false · Android 恒关闭拖拽",
      },
    ],
    propQueryKeys: ['mode', 'pagePopDragDismiss'],
    buildUsageSnippet: () => `const Stack = createEgPagePopNavigator<ParamList>();
<Stack.Navigator screenOptions={egPagePopScreenOptions({ mode: 'light' })}>
  …
</Stack.Navigator>
<EgPagePop mode="light">
  {/* 边距与 EgPage 同轨 */}
</EgPagePop>`,
  };
}

function pageShotBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgPageShot',
    previewSlug: 'page-shot-body',
    importCode: `// motion-page-shot · 根页须 EgPageShotContent（收回触发卡片含滚后 scroll 同轨已内建）
import { EgPageShot, EgPageShotContent, EgPageShotTrigger } from '@eds/mobile-components';`,
    customizeDefaults: { mode: 'light', pageShotContentWave: true },
    customizeControls: [
      { kind: 'boolean', key: 'pageShotContentWave', label: '内容波浪' },
    ],
    propRows: [
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      { name: 'contentWave', type: 'boolean', defaultValue: 'true', description: '内容逐行波浪 · 根页随壳接近铺满起播、子页推入即播 · 内容块包 EgPageContentRevealRow' },
      { name: 'longPressDismiss', type: 'boolean', defaultValue: 'true', description: '长按后下滑关页（任意滚动位置）· false 时仅停顶下拉 + 左缘侧滑' },
      { name: 'renderRoot', type: '(api) => ReactNode', defaultValue: '—', description: '弹层根页 · api.topInset / scrollTopInset / push / close' },
      { name: 'renderPage', type: '(api) => ReactNode', defaultValue: 'undefined', description: '弹层内 motion-page 子页' },
      { name: 'title', type: '(source, pageKey) => string', defaultValue: 'undefined', description: 'NavBar 标题' },
      { name: 'scrollEdgeEffect', type: "'automatic' | 'hard' | 'soft' | 'hidden'", defaultValue: 'undefined', description: '顶栏 scroll edge' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '下层页面 + EgPageShotTrigger' },
    ],
    propQueryKeys: ['mode', 'pageShotContentWave'],
    buildUsageSnippet: (state) => `<EgPageShot mode="light"${state?.pageShotContentWave === false ? ' contentWave={false}' : ''} renderRoot={(api) => (
  <EgPageShotContent mode="light" api={api}>
    {rows.map((row) => (
      <View key={row.id}>{/* 内容块 · 壳层时钟逐行波浪 */}</View>
    ))}
  </EgPageShotContent>
)}>
  <EgPageShotTrigger id="card" radius={20}>{/* 触发元素 */}</EgPageShotTrigger>
</EgPageShot>`,
  };
}

function splitPageBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgSplitPage',
    previewSlug: 'split-page-body',
    importCode: `// 主视图 / 辅视图分栏 · iPhone Duo 内屏 · Android 折叠屏展开 · 平板；导航容器放在外层
import { EgSplitPage, useEgSplitPagePane } from '@eds/mobile-components';`,
    customizeDefaults: { ...splitPageCustomizeDefaults },
    customizeControls: splitPageCustomizeControls,
    propRows: [
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      { name: 'auxiliary', type: 'ReactNode | (ctx) => ReactNode', defaultValue: '—', description: '辅视图（前缘 / 上 · 列表 / 菜单）· ctx = { pane, mode, axis, floating, visible, contentWidth, contentHeight, contentInsets }' },
      { name: 'primary', type: 'ReactNode | (ctx) => ReactNode', defaultValue: '—', description: '主视图（后缘 / 下 · 内容详情）' },
      { name: 'layout', type: "'automatic' | 'split' | 'single'", defaultValue: "'automatic'", description: '自动按断点 / 排列 / 姿态；split / single 强制' },
      { name: 'arrangement', type: "'split' | 'overlay'", defaultValue: "'split'", description: 'HIG Arrangement views — split 分区并排；overlay 一栏铺满、另一栏底部浮层叠放' },
      { name: 'splitAxes', type: "'horizontal' | 'vertical' | 'both'", defaultValue: "'horizontal'", description: '分栏方向 — both 时宽 ≥ 高左右切、高 > 宽上下切' },
      { name: 'posture', type: "'flat' | 'halfOpened'", defaultValue: "'flat'", description: '设备姿态（业务从折叠状态源传入）— 半折沿折痕 50% 分区（横持左右 · 竖持上下），叠放拆为两侧' },
      { name: 'overlayPane', type: "'auxiliary' | 'primary'", defaultValue: "'primary'", description: '叠放时浮在上层的栏' },
      { name: 'overlayCollapsed', type: 'boolean', defaultValue: 'false', description: '叠放时收起浮层栏' },
      { name: 'overlayMaxWidth', type: 'number', defaultValue: '580', description: '叠放浮层最大宽（同 EgSheets）' },
      { name: 'overlayHeightRatio', type: 'number', defaultValue: '0.5', description: '叠放浮层高占容器高比例' },
      { name: 'overlayBackground', type: 'EgSplitPageSurface', defaultValue: "'box-flotation'", description: '叠放浮层背景' },
      { name: 'expandedMinWidth', type: 'number', defaultValue: '840', description: '分栏断点 · 分栏方向上的容器边长（非屏幕）· Compact / Medium 单列' },
      { name: 'requireLandscape', type: 'boolean', defaultValue: 'true', description: '并排须宽 > 高 · 折叠屏展开竖持仍单列' },
      { name: 'singlePane', type: "'auxiliary' | 'primary'", defaultValue: "'auxiliary'", description: '单列时显示哪一栏（受控）' },
      { name: 'keepInactivePaneMounted', type: 'boolean', defaultValue: 'true', description: '单列隐藏栏保持挂载 · 折叠 / 展开不丢滚动与状态' },
      { name: 'auxiliaryWidth', type: "'standard' | 'half' | 'custom'", defaultValue: "'standard'", description: '辅视图宽度档 — standard 计算宽 · half 50% 平分（Duo 半折叠）· custom 按 auxiliaryWidthPercent' },
      { name: 'auxiliaryWidthPercent', type: 'number', defaultValue: '40', description: 'custom 档 · 辅视图占可用宽百分比（0–100，扣除贴边内距与 centerGap）' },
      { name: 'auxiliaryMinWidth', type: 'number', defaultValue: '240', description: 'standard · 辅视图最小内容宽' },
      { name: 'auxiliaryIdealWidth', type: 'number', defaultValue: '360', description: 'standard · 辅视图理想内容宽' },
      { name: 'auxiliaryMaxWidth', type: 'number', defaultValue: '440', description: 'standard · 辅视图最大内容宽' },
      { name: 'auxiliaryMaxRatio', type: 'number', defaultValue: '0.36', description: 'standard · 辅视图占可用宽上限（Duo 内屏横向 867 × 0.36 ≈ 312）' },
      { name: 'primaryMinWidth', type: 'number', defaultValue: '400', description: '主视图最小内容宽 · 不足时 automatic 回落单列' },
      { name: 'centerGap', type: 'number', defaultValue: '0', description: '两栏间折痕 / 铰链避让带' },
      { name: 'auxiliaryNavBar', type: 'EgSplitPageNavBar | (ctx) => EgSplitPageNavBar | null', defaultValue: 'undefined', description: '辅视图顶栏 { title, titleAlign, titleSize, pinned, back, close, actions, background } — 绑定本栏滚动；null 隐藏' },
      { name: 'primaryNavBar', type: 'EgSplitPageNavBar | (ctx) => EgSplitPageNavBar | null', defaultValue: 'undefined', description: '主视图顶栏 — 字段同 auxiliaryNavBar' },
      { name: 'NavBar.titleAlign', type: "'leading' | 'center' | 'trailing' | 'none'", defaultValue: "'leading'", description: '标题位置 · none 不显示' },
      { name: 'NavBar.titleSize', type: "'title' | 'headline' | 'display'", defaultValue: "辅 'title' · 主 'display'", description: '分栏 / 叠放标题字号；单列恒 title' },
      { name: 'NavBar.pinned', type: 'boolean', defaultValue: '辅 true · 主 单列 true / 分栏·叠放 false', description: '常驻 — 页面滚动时置顶；false 随页面滚动移出。主视图只显示自身时常驻，与辅视图同屏时不常驻' },
      { name: 'NavBar.back / close', type: '{ onPress, disabled?, accessibilityLabel? }', defaultValue: 'undefined', description: '有侧边工具栏时恒在工具栏（位置 / 顺序 / 间距对齐系统，不可改）；无工具栏时返回在栏左、关闭在栏右末' },
      { name: 'NavBar.actions', type: "(EgNavBarAction & { placement?: 'toolbar' | 'leading' | 'center' | 'trailing' })[]", defaultValue: 'undefined', description: "其他按钮 — 默认 toolbar（无工具栏 / 文字按钮落栏右）；可放栏内左 / 中 / 右" },
      { name: 'background', type: 'ReactNode', defaultValue: 'box-page', description: '主背景 — 贯穿全屏（含侧边控制栏与单列）；未传 box-page，传节点（渐变等）即自定义、以业务为准' },
      { name: 'auxiliaryBackground', type: 'boolean', defaultValue: 'true', description: '辅视图背景 — 开 box-page-card · 关 = 主背景' },
      { name: 'primaryBackground', type: 'boolean', defaultValue: 'false', description: '主视图背景 — 开 box-page-card · 关 = 主背景' },
      { name: 'showDivider', type: 'boolean', defaultValue: 'false', description: '两栏分割线 · stroke-divider-deep' },
      { name: 'safeAreaEdges', type: "('top' | 'bottom' | 'left' | 'right')[]", defaultValue: "['left', 'right']", description: '壳层让位的安全区边 — 系统侧栏 Tab / 工具条 / 摄像头；栏背景铺满到边' },
      { name: 'safeAreaInsets', type: 'Partial<EgSplitPageInsets>', defaultValue: 'SafeAreaProvider', description: '覆盖系统安全区（嵌入非全屏容器 / 预览）' },
      { name: 'tabBar', type: 'EgSplitPageTabBar', defaultValue: 'undefined', description: '常驻 EgTabBar { items, selectedIndex, onSelectedIndexChange } — 横向恒在侧边工具栏底部竖排，竖向底部横排；iOS 26+ 由外层 EgTabBarNativeView 系统 Tab 承载（内屏横向禁止收起），本组件只让位' },
      { name: 'onLayoutModeChange', type: '(mode, layout) => void', defaultValue: 'undefined', description: '单列 / 并排切换' },
      { name: 'onLayoutResolved', type: '(layout) => void', defaultValue: 'undefined', description: '每次布局解算（含宽度变化）' },
      { name: 'auxiliaryAccessibilityLabel', type: 'string', defaultValue: "'辅视图'", description: '辅视图无障碍标签' },
      { name: 'primaryAccessibilityLabel', type: 'string', defaultValue: "'主视图'", description: '主视图无障碍标签' },
    ],
    propQueryKeys: [
      'mode',
      'arrangement',
      'posture',
      'splitAxes',
      'overlayPane',
      'overlayCollapsed',
      'overlayHeightRatio',
      'layout',
      'expandedMinWidth',
      'requireLandscape',
      'auxiliaryWidth',
      'auxiliaryWidthPercent',
      'background',
      'auxiliaryBackground',
      'primaryBackground',
      'showDivider',
      'centerGap',
      'auxiliaryNavBar',
      'primaryNavBar',
      'navTitleAlign',
      'auxiliaryNavTitleSize',
      'primaryNavTitleSize',
      'navActionPlacement',
    ],
    buildUsageSnippet: (state) => {
      const p = splitPagePropsFromCustomize(state ?? splitPageCustomizeDefaults);
      const attrs = [
        'mode="light"',
        p.arrangement !== 'split' ? `arrangement="${p.arrangement}"` : null,
        p.posture !== 'flat' ? `posture="${p.posture}"` : null,
        p.arrangement === 'split' && p.splitAxes !== 'horizontal' ? `splitAxes="${p.splitAxes}"` : null,
        p.arrangement === 'overlay' && p.overlayPane !== 'primary' ? `overlayPane="${p.overlayPane}"` : null,
        p.arrangement === 'overlay' && p.overlayCollapsed ? 'overlayCollapsed' : null,
        p.arrangement === 'overlay' && p.overlayHeightRatio !== 0.5 ? `overlayHeightRatio={${p.overlayHeightRatio}}` : null,
        p.layout !== 'automatic' ? `layout="${p.layout}"` : null,
        p.expandedMinWidth !== 840 ? `expandedMinWidth={${p.expandedMinWidth}}` : null,
        p.requireLandscape ? null : 'requireLandscape={false}',
        p.auxiliaryWidth !== 'standard' ? `auxiliaryWidth="${p.auxiliaryWidth}"` : null,
        p.auxiliaryWidth === 'custom' ? `auxiliaryWidthPercent={${p.auxiliaryWidthPercent}}` : null,
        p.auxiliaryBackground ? null : 'auxiliaryBackground={false}',
        p.customBackground ? 'background={<LinearGradient … />}' : null,
        p.primaryBackground ? 'primaryBackground' : null,
        p.showDivider ? 'showDivider' : null,
        p.centerGap ? `centerGap={${p.centerGap}}` : null,
        'singlePane={pane}',
      ].filter(Boolean);
      const nav = splitPageDemoNavBarsOf(state ?? splitPageCustomizeDefaults);
      const alignAttr = nav.titleAlign !== 'leading' ? `\n    titleAlign: '${nav.titleAlign}',` : '';
      const auxAttrs = [
        alignAttr,
        nav.auxiliaryTitleSize !== 'title' ? `\n    titleSize: '${nav.auxiliaryTitleSize}',` : '',
        nav.auxiliaryNavBar === 'scroll' ? '\n    pinned: false,' : '',
      ].join('');
      const navAttrs = [
        alignAttr,
        nav.primaryTitleSize !== 'display' ? `\n    titleSize: '${nav.primaryTitleSize}',` : '',
        nav.primaryNavBar === 'scroll' ? '\n    pinned: false,' : nav.primaryNavBar === 'pinned' ? '\n    pinned: true,' : '',
      ].join('');
      const placementAttr = nav.actionPlacement !== 'toolbar' ? `, placement: '${nav.actionPlacement}'` : '';
      return `<EgSplitPage
  ${attrs.join('\n  ')}
  tabBar={{ items: tabs, selectedIndex: tab, onSelectedIndexChange: setTab }}
  auxiliaryNavBar={${nav.auxiliaryNavBar === 'hidden' ? 'null' : `{
    title: '辅视图',${auxAttrs}
    close: { onPress: close },
  }`}}
  primaryNavBar={${nav.primaryNavBar === 'hidden' ? 'null' : `({ mode }) => ({
    title: '主视图',${navAttrs}
    back: mode === 'single' ? { onPress: () => setPane('auxiliary') } : undefined,
    actions: [{ kind: 'icon', icon: 'eds-more-ios', onPress: openMenu${placementAttr} }],
  })`}}
  auxiliary={({ mode, contentInsets, scroll }) => (
    <ScrollView {...scroll} contentContainerStyle={{ paddingTop: contentInsets.top, paddingBottom: contentInsets.bottom }}>
      <List onSelect={(id) => { setSelected(id); if (mode === 'single') setPane('primary'); }} />
    </ScrollView>
  )}
  primary={({ contentInsets, scroll }) => (
    <ScrollView {...scroll} contentContainerStyle={{ paddingTop: contentInsets.top, paddingBottom: contentInsets.bottom }}>
      {/* 详情 */}
    </ScrollView>
  )}
/>`;
    },
  };
}

function itemBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgItem',
    previewSlug: 'item-body',
    importCode: `import { EgItem, EgItemGroup, EgSymbol } from '@eds/mobile-components';`,
    customizeDefaults: { ...itemCustomizeDefaults },
    customizeControls: itemComponentCustomizeControls,
    customizeSlotControls: itemSlotCustomizeControls,
    propRows: [
      { name: 'label', type: 'string', defaultValue: '—', description: '主文案 · typography-body-medium' },
      {
        name: 'labelWeight',
        type: "'normal' | 'medium' | 'heavy'",
        defaultValue: "'medium'",
        description: '主文案字宽 · normal / medium（默认）/ heavy',
      },
      {
        name: 'subLabel',
        type: 'string',
        defaultValue: 'undefined',
        description: '主文案下副文本 · typography-body-small · text-base-secondary · 间距 EG_ITEM_SUB_LABEL_GAP（spacing-05）',
      },
      { name: 'value', type: 'string', defaultValue: 'undefined', description: '右侧附属说明 · typography-body-small' },
      {
        name: 'icon',
        type: 'ReactNode',
        defaultValue: 'undefined',
        description:
          '左侧图形 · 槽 symbol-lg（22px）· 描边 stroke-lg · 推荐 `<EgSymbol size="md" strokeScaleToken="stroke-lg" />`',
      },
      {
        name: 'trailingEnabled',
        type: 'boolean',
        defaultValue: 'true',
        description: '右侧挂件总开关',
      },
      {
        name: 'trailingDisplay',
        type: "'icon' | 'menu' | 'switch' | 'custom'",
        defaultValue: "'icon'",
        description:
          '显示 — icon：`eds-arrow-right-mini-ios`（stroke-xl · stroke-base-tertiary）；menu：排序箭头同上 + `EgMenu`；switch：`EgSwitch`；custom：`trailing` 插槽',
      },
      { name: 'showChevron', type: 'boolean', defaultValue: 'true', description: '`icon` — 无 value 时右箭头；有 value 时与附属说明同排' },
      { name: 'menuItems', type: 'EgMenuItem[]', defaultValue: 'undefined', description: '`menu` — 选项' },
      { name: 'selectedMenuId', type: 'string', defaultValue: 'undefined', description: '`menu` — 当前选中' },
      { name: 'onMenuSelect', type: '(id, item) => void', defaultValue: 'undefined', description: '`menu` — 选中回调' },
      { name: 'switchValue', type: 'boolean', defaultValue: 'undefined', description: '`switch` — 受控' },
      { name: 'defaultSwitchValue', type: 'boolean', defaultValue: 'false', description: '`switch` — 非受控默认' },
      { name: 'onSwitchValueChange', type: '(value) => void', defaultValue: 'undefined', description: '`switch` — 切换回调' },
      { name: 'trailing', type: 'ReactNode', defaultValue: 'undefined', description: '`custom` — 右侧自定义插槽' },
      {
        name: 'padSize',
        type: "'sm' | 'md' | 'lg'",
        defaultValue: "'lg'",
        description:
          '行密度 · sm=spacing-2·8px · md=spacing-3·12px · lg=spacing-4·16px · 默认 lg',
      },
      { name: 'showDivider', type: 'boolean', defaultValue: 'true', description: 'module 分割线 · 缩进对齐文案' },
      { name: 'onPress', type: '() => void', defaultValue: 'undefined', description: '`icon` 点按 · event-tap + 缩放 xs' },
      {
        name: 'focused',
        type: 'boolean',
        defaultValue: 'false',
        description: '并排选中 · 背景 event-focus（点按仍 event-tap）',
      },
      { name: 'pressIntensity', type: "'xs' | 'sm' | 'md'", defaultValue: "'xs'", description: '点按缩放' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: Object.keys(itemCustomizeDefaults),
    buildUsageSnippet: (state) => {
      const trailing = state.widgetEnabled !== false;
      const valueAttr =
        trailing && state.accessoryDetailEnabled === true ? `\n  value="默认"` : '';
      const trailingDisplay = String(state.trailingDisplay ?? 'icon');
      const displayAttr = trailing ? `\n  trailingDisplay="${trailingDisplay}"` : '';
      const trailingOffAttr = trailing ? '' : '\n  trailingEnabled={false}';
      const iconName = state.iconName === 'none' ? '' : String(state.iconName ?? 'eds-pentagram');
      const iconBlock = iconName
        ? `\n  icon={<EgSymbol name="${iconName}" size="md" strokeScaleToken="stroke-lg" />}`
        : '';
      const menuBlock =
        trailing && trailingDisplay === 'menu'
          ? `\n  menuItems={[…]}\n  selectedMenuId="…"\n  onMenuSelect={…}`
          : '';
      const switchBlock =
        trailing && trailingDisplay === 'switch'
          ? `\n  switchValue={…}\n  onSwitchValueChange={…}`
          : '';
      const customBlock = trailing && trailingDisplay === 'custom' ? `\n  trailing={<… />}` : '';
      const pressBlock = trailing && trailingDisplay === 'icon' ? '\n  onPress={…}' : '';
      const focusedBlock = state.rowFocused === true ? '\n  focused' : '';
      const subLabelAttr =
        state.subLabelEnabled === true && String(state.subLabel ?? '').trim()
          ? `\n  subLabel="${String(state.subLabel).trim()}"`
          : '';
      const padSize = String(state.padSize ?? 'lg');
      const padSizeAttr = padSize !== 'lg' ? `\n  padSize="${padSize}"` : '';
      const labelWeight = String(state.labelWeight ?? 'medium');
      const labelWeightAttr =
        labelWeight !== 'medium' ? `\n  labelWeight="${labelWeight}"` : '';
      return `<EgItemGroup>\n  <EgItem\n    label="${String(state.label ?? 'Label')}"${labelWeightAttr}${subLabelAttr}${padSizeAttr}${valueAttr}${trailingOffAttr}${displayAttr}${iconBlock}${menuBlock}${switchBlock}${customBlock}${pressBlock}${focusedBlock}\n  />\n</EgItemGroup>`;
    },
  };
}

function keyboardBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgKeyBoard',
    previewSlug: 'keyboard-body',
    importCode: `import { EgKeyBoard } from '@eds/mobile-components';`,
    customizeDefaults: { ...keyboardCustomizeDefaults },
    customizeControls: keyboardCustomizeControls,
    propRows: [
      { name: 'type', type: "'number'", defaultValue: "'number'", description: '键盘类型 · 当前仅数字，后续样式在定制扩展' },
      { name: 'value', type: 'string', defaultValue: 'undefined', description: '受控输入值' },
      { name: 'defaultValue', type: 'string', defaultValue: "''", description: '非受控初始值' },
      { name: 'onChangeText', type: '(text: string) => void', defaultValue: 'undefined', description: '键入 / 删除后回调' },
      { name: 'showSubmit', type: 'boolean', defaultValue: 'true', description: '底部主按钮' },
      { name: 'submitLabel', type: 'string', defaultValue: "'继续'", description: '主按钮文案' },
      { name: 'onSubmit', type: '() => void', defaultValue: 'undefined', description: '主按钮点按' },
      { name: 'showDecimal', type: 'boolean', defaultValue: 'true', description: '数字键盘小数点' },
      {
        name: 'pressHapticEnabled',
        type: 'boolean',
        defaultValue: 'true',
        description: '数字键点按轻度触觉（expo-haptics Light）',
      },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用键与按钮' },
    ],
    propQueryKeys: ['type', 'submitLabel', 'showSubmit', 'showDecimal', 'pressHapticEnabled', 'disabled'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet('EgKeyBoard', state, {
        defaults: { ...keyboardCustomizeDefaults },
      }),
  };
}

function dataListBodyDoc(): RnDocConfig {
  return {
    componentTag: 'EgDataList',
    previewSlug: 'data-list-body',
    importCode: `// 父级 Scene 须有 spacing-5 水平 padding；列表区 DL-bleed
import { EgDataList, EgDataListAmount, EgDataListAmountSlot, EgDataListMessage, EgDataListReddot, EgDataListRow } from '@eds/mobile-components';`,
    customizeDefaults: { ...dataListCustomizeDefaults },
    customizeControls: dataListComponentCustomizeControls,
    customizeSlotCards: dataListSlotCustomizeCards,
    customizeSlotSectionTitle: '内容',
    propRows: [
      { name: 'children', type: 'EgDataListRow[]', defaultValue: '—', description: '数据行 · 行壳（外 spacing-2 / 内 spacing-3）+ 内容插槽 children' },
      { name: 'sceneContentInset', type: 'number', defaultValue: '20', description: 'Scene 水平 inset · 默认 spacing-5' },
      { name: 'rowGap', type: 'number', defaultValue: '4', description: '行间距 · spacing-1（EG_DATA_LIST_ROW_GAP）' },
      {
        name: 'layout',
        type: 'EgDataListRowLayout',
        defaultValue: 'getEgDataListRowLayout()',
        description:
          '行几何 · pad spacing-3 · margin spacing-2 · 图形↔文本 spacing-3（12px）· 副文本最多 2 行（EG_DATA_LIST_SUB_TEXT_MAX_LINES）· 圆角 radius-md · 行高=上下 pad+插槽（无固定高度）',
      },
      { name: 'axis', type: "'row' | 'column'", defaultValue: "'row'", description: 'EgDataListRow 主轴' },
      { name: 'onPress', type: '() => void', defaultValue: 'undefined', description: 'Tap · 触发点按底与缩放' },
      {
        name: 'onLongPress',
        type: '() => void',
        defaultValue: 'undefined',
        description: '长按 · 须 `touchGestureEnabled`（滑动/拖拽不触发）',
      },
      { name: 'pressHapticEnabled', type: 'boolean', defaultValue: 'false', description: '点按触觉反馈 · 默认关' },
      { name: 'touchGestureEnabled', type: 'boolean', defaultValue: 'false', description: '长按手势 · 默认关' },
      { name: 'interactive', type: 'boolean', defaultValue: 'true', description: '点按底 + 缩放' },
      {
        name: 'focused',
        type: 'boolean',
        defaultValue: 'false',
        description: 'EgDataListRow · 并排选中 · 背景 event-focus',
      },
      { name: 'pressIntensity', type: "'xs' | 'sm' | 'md' | 'lg'", defaultValue: "'xs'", description: '点按缩放档位' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: [
      'graphicEnabled',
      'graphicSize',
      'graphicType',
      'iconSymbolSize',
      'primaryWeight',
      'primaryTagEnabled',
      'textBottomTagEnabled',
      'subBoldSegment',
      'descriptionEnabled',
      'widgetEnabled',
      'widgetShowTime',
      'widgetShowTag',
      'widgetShowAmount',
      'widgetSlotEnabled',
      'widgetShowCustom',
      'widgetShowSwitch',
      'widgetShowArrow',
      'widgetShowMessage',
      'widgetShowRedDot',
      'rowCount',
      'interactive',
      'rowFocused',
      'pressIntensity',
      'pressHapticEnabled',
      'touchGestureEnabled',
    ],
    buildUsageSnippet: (state) => {
      const focusedAttr = (i: number) => (state.rowFocused === true && i === 0 ? ' focused' : '');
      if (isDataListRowCountBusiness(state)) {
        return `<EgDataList>
  {items.map((item) => (
    <EgDataListRow
      key={item.id}
      accessibilityLabel={item.label}
      focused={selectedId === item.id}
      onPress={…}
    >
      …
    </EgDataListRow>
  ))}
</EgDataList>`;
      }
      const rows = readDataListRowCount(state);
      return `<EgDataList>\n${Array.from({ length: rows }, (_, i) => `  <EgDataListRow accessibilityLabel="Row ${i + 1}" onPress={…}${focusedAttr(i)}>…</EgDataListRow>`).join('\n')}\n</EgDataList>`;
    },
  };
}

function menuTriggerSceneDoc(): RnDocConfig {
  const defaults = { ...menuCustomizeDefaultsSnapshot };
  return {
    componentTag: 'EgMenuTrigger',
    previewSlug: 'dropdown-trigger',
    importCode: `// 场景化 — Menu 触发器（胶囊 / 插槽）
import { EgMenuTrigger } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: menuCustomizeControls,
    customizeLayout: 'menu-sections',
    propRows: [
      { name: 'trigger', type: 'ReactNode | (ctx) => ReactNode', defaultValue: 'EgGlassCapsule 胶囊', description: '触发器插槽' },
      { name: 'triggerIcon', type: 'string', defaultValue: "'eds-more-ios'", description: '默认玻璃胶囊 symbol' },
      { name: 'size', type: "'xl' | 'lg' | 'md' | 'sm' | 'xs'", defaultValue: "'md'", description: '胶囊尺寸' },
      { name: 'sections', type: 'EgMenuSection[]', defaultValue: '演示分组', description: '菜单分组' },
      { name: 'placement', type: "'top' | 'bottom'", defaultValue: "'bottom'", description: '出现方向' },
      { name: 'align', type: "'start' | 'center' | 'end'", defaultValue: "'start'", description: '水平对齐' },
      { name: 'menuWidth', type: 'number', defaultValue: '268', description: '浮层宽度 (px)' },
      { name: 'menuMaxHeight', type: 'number', defaultValue: '580', description: '浮层最大高度 (px)' },
    ],
    propQueryKeys: [
      'triggerVariant',
      'triggerSlotLabel',
      'size',
      'triggerIcon',
      'disabled',
      'placement',
      'align',
      'forceRnImplementation',
      'menuWidth',
      'menuMaxHeight',
      'sectionCount',
      'showItemIcon',
    ],
    buildUsageSnippet: (state) => {
      const merged = { ...defaults, ...state };
      const sections = buildMenuSectionsFromCustomize(merged);
      const preview = stripMenuCustomizeMeta({
        ...merged,
        sections,
        defaultSelectedId: resolveMenuDefaultSelectedId(merged, sections),
      });
      return buildRnSelfClosingSnippet('EgMenuTrigger', preview, {
        defaults: stripMenuCustomizeMeta(defaults),
      });
    },
  };
}

const textareaCustomizeDefaults = {
  ...fieldCustomizeDefaults,
  placeholder: 'Textarea',
  showBackground: true,
} as const;

const textareaCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'size',
    label: '尺寸',
    options: [...CONTROL_SIZES],
  },
  { kind: 'text', key: 'placeholder', label: '占位符' },
  { kind: 'boolean', key: 'disabled', label: '禁用' },
  { kind: 'boolean', key: 'showBackground', label: '背景' },
];

const textareaPropRows: DocPropRow[] = [
  ...fieldPropRows,
  {
    name: 'showBackground',
    type: 'boolean',
    defaultValue: 'true',
    description: '浅底 material-card-moderate；关 → material-hide',
  },
];

function fieldDoc(
  componentTag: string,
  previewSlug: string,
  placeholder: string,
): RnDocConfig {
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...fieldCustomizeDefaults, placeholder },
    customizeControls: fieldCustomizeControls,
    propRows: fieldPropRows,
    propQueryKeys: ['size', 'event', 'placeholder', 'disabled'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, {
        defaults: { ...fieldCustomizeDefaults, placeholder },
      }),
  };
}

function textareaFieldDoc(componentTag: string, previewSlug: string): RnDocConfig {
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...textareaCustomizeDefaults },
    customizeControls: textareaCustomizeControls,
    propRows: textareaPropRows,
    propQueryKeys: ['size', 'placeholder', 'disabled', 'showBackground'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, {
        defaults: { ...textareaCustomizeDefaults },
      }),
  };
}

const buttonCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'tone',
    label: '色调',
    options: [...BUTTON_SHOWCASE_TONES],
  },
  {
    kind: 'select',
    key: 'labelStyle',
    label: '风格',
    options: [...BUTTON_OPTION_LABEL_STYLES],
    visibleWhen: (state) => state.tone === 'option' || state.tone === 'subtle',
  },
  {
    kind: 'select',
    key: 'variant',
    label: '风格',
    options: [...BUTTON_SHOWCASE_VARIANTS],
    resolveOptions: (state) => [...resolveButtonShowcaseVariantOptions(String(state.tone ?? 'brand'))],
    visibleWhen: (state) => state.tone !== 'option' && state.tone !== 'subtle',
  },
  {
    kind: 'select',
    key: 'size',
    label: '尺寸',
    options: [...BUTTON_SHOWCASE_SIZES],
  },
  {
    kind: 'select',
    key: 'width',
    label: '宽度',
    options: [...BUTTON_SHOWCASE_WIDTHS],
  },
  { kind: 'text', key: 'label', label: '文案' },
  { kind: 'boolean', key: 'disabled', label: '禁用' },
  { kind: 'boolean', key: 'loading', label: '加载中' },
  {
    kind: 'boolean',
    key: 'active',
    label: '选中',
    visibleWhen: (state) => state.tone === 'option' || state.tone === 'subtle',
  },
];

const TAG_SIZES = SHOWCASE_TAG_SIZE_OPTIONS;

function egTagDoc(componentTag: string, previewSlug: string): RnDocConfig {
  const defaults = { ...tagCustomizeDefaults };
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: tagCustomizeControls,
    propRows: [
      {
        name: 'family',
        type: "'system' | 'status' | 'colorful' | 'custom'",
        defaultValue: "'system'",
        description: '类型 · 系统 / 状态 / 彩色 / 商业',
      },
      {
        name: 'variant',
        type: "'subtle' | 'solid-brand' | 'solid-red' | 'gray' | 'stroke-subtle' | 'stroke-solid'",
        defaultValue: "'subtle'",
        description: '样式 · 仅 family=system',
      },
      {
        name: 'status',
        type: 'TagStatus',
        defaultValue: "'danger'",
        description: '状态色 · family=status',
      },
      { name: 'colorfulStyle', type: 'TagColorfulStyle', defaultValue: "'apricot'", description: '彩色 · family=colorful' },
      { name: 'customStyle', type: 'TagCustomStyle', defaultValue: "'vermilion'", description: '商业 · family=custom' },
      { name: 'shape', type: "'round' | 'square'", defaultValue: "'round'", description: '圆角：radius-full · scale-1' },
      { name: 'size', type: "'lg' | 'md' | 'sm'", defaultValue: "'sm'", description: '尺寸' },
      { name: 'label', type: 'string', defaultValue: 'undefined', description: '标签文案' },
    ],
    propQueryKeys: [
      'family',
      'variant',
      'status',
      'colorfulStyle',
      'customStyle',
      'shape',
      'size',
      'label',
    ],
    buildUsageSnippet: (state) => buildRnSelfClosingSnippet(componentTag, state, { defaults }),
  };
}

function colorTagAltDoc(componentTag: string, previewSlug: string): RnDocConfig {
  const defaults = { label: 'Tag', colorType: 'green', size: 'md' } as const;
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...defaults },
    customizeControls: [
      { kind: 'text', key: 'label', label: '文案' },
      {
        kind: 'select',
        key: 'colorType',
        label: '颜色',
        options: [
          { value: 'green', label: 'Green' },
          { value: 'blue', label: 'Blue' },
          { value: 'orange', label: 'Orange' },
          { value: 'red', label: 'Red' },
        ],
      },
      { kind: 'select', key: 'size', label: '尺寸', options: [...TAG_SIZES] },
    ],
    propRows: [
      { name: 'label', type: 'string', defaultValue: 'undefined', description: '标签文案' },
      { name: 'colorType', type: 'ColorTagType', defaultValue: "'green'", description: 'Colorful 色板' },
      { name: 'size', type: "'lg' | 'md' | 'sm'", defaultValue: "'md'", description: '尺寸' },
    ],
    propQueryKeys: ['label', 'colorType', 'size'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, { defaults: { ...defaults } }),
  };
}

function systemTagDoc(componentTag: string, previewSlug: string): RnDocConfig {
  const defaults = { label: 'Tag', systemType: 'subtle', size: 'md' } as const;
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...defaults },
    customizeControls: [
      { kind: 'text', key: 'label', label: '文案' },
      {
        kind: 'select',
        key: 'systemType',
        label: '类型',
        options: [
          { value: 'subtle', label: 'Subtle' },
          { value: 'strokeSubtle', label: 'Stroke Subtle' },
          { value: 'stroke', label: 'Stroke' },
        ],
      },
      { kind: 'select', key: 'size', label: '尺寸', options: [...TAG_SIZES] },
    ],
    propRows: [
      { name: 'label', type: 'string', defaultValue: 'undefined', description: '标签文案' },
      { name: 'systemType', type: 'SystemTagType', defaultValue: "'subtle'", description: '系统样式' },
      { name: 'size', type: "'lg' | 'md' | 'sm'", defaultValue: "'md'", description: '尺寸' },
    ],
    propQueryKeys: ['label', 'systemType', 'size'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, { defaults: { ...defaults } }),
  };
}

function switchDoc(componentTag: string, previewSlug: string): RnDocConfig {
  const defaults = { ...switchCustomizeDefaults };
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [...switchCustomizeControls],
    propRows: [
      {
        name: 'size',
        type: "'lg' | 'md' | 'sm'",
        defaultValue: `'${EG_SWITCH_DEFAULT_SIZE}'`,
        description: '尺寸',
      },
      {
        name: 'value',
        type: 'boolean',
        defaultValue: '—',
        description: '受控开关态',
      },
      {
        name: 'defaultValue',
        type: 'boolean',
        defaultValue: 'false',
        description: '非受控默认',
      },
      {
        name: 'disabled',
        type: 'boolean',
        defaultValue: 'false',
        description: '禁用（开启轨 `--status-disable-brand`）',
      },
      {
        name: 'forceRnImplementation',
        type: 'boolean',
        defaultValue: 'false',
        description: '强制 EgSwitchRn（跳过 iOS 26+ 系统 UISwitch）',
      },
    ],
    propQueryKeys: ['size', 'value', 'defaultValue', 'disabled', 'forceRnImplementation'],
    buildUsageSnippet: (state) => {
      const previewState = String(state.previewState ?? 'full');
      const size = String(state.size ?? EG_SWITCH_DEFAULT_SIZE);
      const attrs: Record<string, unknown> = { size };
      if (previewState === 'full') {
        attrs.defaultValue = false;
      } else if (previewState === 'on') {
        attrs.value = true;
      } else if (previewState === 'off') {
        attrs.value = false;
      } else {
        attrs.value = true;
        attrs.disabled = true;
      }
      return buildRnSelfClosingSnippet(componentTag, attrs, {
        defaults: { size: EG_SWITCH_DEFAULT_SIZE },
      });
    },
  };
}

function toggleMarkDoc(
  componentTag: string,
  previewSlug: string,
  valueKey: 'checked' | 'decided',
  defaultKey: 'defaultChecked' | 'defaultDecided',
): RnDocConfig {
  const defaults = { ...toggleMarkCustomizeDefaults };
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [...toggleMarkCustomizeControls],
    propRows: [
      {
        name: 'size',
        type: "'lg' | 'md' | 'sm'",
        defaultValue: `'${EG_TOGGLE_MARK_DEFAULT_SIZE}'`,
        description: '尺寸',
      },
      {
        name: valueKey,
        type: 'boolean',
        defaultValue: '—',
        description: '受控选中态',
      },
      {
        name: defaultKey,
        type: 'boolean',
        defaultValue: 'false',
        description: '非受控默认',
      },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
    ],
    propQueryKeys: ['size', valueKey, defaultKey, 'disabled'],
    buildUsageSnippet: (state) => {
      const previewState = String(state.previewState ?? 'full');
      const size = String(state.size ?? EG_TOGGLE_MARK_DEFAULT_SIZE);
      const attrs: Record<string, unknown> = { size };
      if (previewState === 'full') {
        attrs[defaultKey] = false;
      } else if (previewState === 'on') {
        attrs[valueKey] = true;
      } else if (previewState === 'off') {
        attrs[valueKey] = false;
      } else {
        attrs[valueKey] = true;
        attrs.disabled = true;
      }
      return buildRnSelfClosingSnippet(componentTag, attrs, {
        defaults: { size: EG_TOGGLE_MARK_DEFAULT_SIZE },
      });
    },
  };
}

const DIVIDER_VARIANTS = [
  { value: 'module', label: 'Module (stroke-xs)' },
  { value: 'page', label: 'Page (stroke-xs)' },
] as const;

const DIVIDER_ORIENTATIONS = [
  { value: 'horizontal', label: '水平' },
  { value: 'vertical', label: '垂直' },
] as const;

function dividerDoc(): RnDocConfig {
  const componentTag = 'EgDivider';
  const defaults = {
    variant: 'page',
    orientation: 'horizontal',
    visible: true,
  } as const;
  return {
    componentTag,
    previewSlug: 'divider',
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...defaults },
    customizeControls: [
      { kind: 'select', key: 'variant', label: '类型', options: [...DIVIDER_VARIANTS] },
      { kind: 'select', key: 'orientation', label: '方向', options: [...DIVIDER_ORIENTATIONS] },
      { kind: 'boolean', key: 'visible', label: '显示' },
    ],
    propRows: [
      {
        name: 'variant',
        type: "'module' | 'page'",
        defaultValue: "'page'",
        description: 'Module / Page 场景；线宽 stroke-xs；色 stroke-divider-deep',
      },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        defaultValue: "'horizontal'",
        description: '水平或垂直',
      },
      { name: 'visible', type: 'boolean', defaultValue: 'true', description: '是否渲染分割线' },
      { name: 'length', type: 'number', defaultValue: 'undefined', description: '长轴长度（px）' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['variant', 'orientation', 'visible'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, { defaults: { ...defaults } }),
  };
}

const SEARCH_FIELD_EVENTS = [
  { value: 'default', label: '默认' },
  { value: 'tap', label: '点击' },
  { value: 'entering', label: '输入中' },
  { value: 'done', label: '已输入' },
  { value: 'disable', label: '禁用' },
] as const;

function searchDoc(previewSlug: string): RnDocConfig {
  const componentTag = 'EgSearch';
  const defaults = {
    event: 'default',
    placeholder: 'Search',
    disabled: false,
    defaultValue: '',
  } as const;
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...defaults },
    customizeControls: [
      { kind: 'select', key: 'event', label: '状态', options: [...SEARCH_FIELD_EVENTS] },
      { kind: 'text', key: 'placeholder', label: '占位符' },
      { kind: 'text', key: 'defaultValue', label: '内容' },
      { kind: 'boolean', key: 'disabled', label: '禁用' },
    ],
    propRows: [
      {
        name: 'event',
        type: "'default' | 'tap' | 'entering' | 'done' | 'disable'",
        defaultValue: "'default'",
        description:
          'Default=仅输入条；聚焦/有内容/ Tap·Entering·Done 时右侧关闭胶囊；框内清除 `eds-close-circle-fill`',
      },
      { name: 'placeholder', type: 'string', defaultValue: "'Search'", description: '占位文案' },
      { name: 'value', type: 'string', defaultValue: 'undefined', description: '受控值' },
      { name: 'defaultValue', type: 'string', defaultValue: "''", description: '非受控初始值' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      {
        name: 'onFocus',
        type: '() => void',
        defaultValue: 'undefined',
        description: '输入框聚焦',
      },
      { name: 'onBlur', type: '() => void', defaultValue: 'undefined', description: '输入框失焦' },
      {
        name: 'ref.dismiss',
        type: '() => void',
        defaultValue: '—',
        description: '退出搜索（失焦并清空）',
      },
    ],
    propQueryKeys: ['event', 'placeholder', 'defaultValue', 'disabled'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, { defaults: { ...defaults } }),
  };
}

function dividerEndDoc(): RnDocConfig {
  const componentTag = 'EgDividerEnd';
  return {
    componentTag,
    previewSlug: 'divider-end',
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: {},
    customizeControls: [],
    propRows: [
      {
        name: 'mode',
        type: "'light' | 'dark'",
        defaultValue: "'light'",
        description: '主题；线色 `stroke-divider-deep`',
      },
    ],
    propQueryKeys: [],
    buildUsageSnippet: () => `<${componentTag} />`,
  };
}

const SYMBOL_ACTION_SHOWCASE_TONES = [
  { value: 'brand', label: '品牌' },
  { value: 'decor', label: '装饰' },
  { value: 'danger', label: '危险' },
  { value: 'shallow', label: '浅' },
  { value: 'plain', label: '无背景' },
] as const;

const MESSAGE_SHOWCASE_TONES = [
  { value: 'brand', label: '品牌' },
  { value: 'decor', label: '装饰' },
  { value: 'danger', label: '危险' },
  { value: 'shallow', label: '浅' },
] as const;

const TOAST_DWELL_OPTIONS = [
  { value: '3000', label: '3s（默认）' },
  { value: '5000', label: '5s' },
  { value: '2000', label: '2s' },
  { value: '0', label: '不自动消失' },
] as const;

const STATUS_CARD_DWELL_OPTIONS = [
  { value: '2000', label: '2s（默认）' },
  { value: '3000', label: '3s' },
  { value: '0', label: '不自动消失' },
] as const;

function statusCardDoc(): RnDocConfig {
  const defaults = { label: '成功', visible: true, dwellDurationMs: '2000' };
  return {
    componentTag: 'EgStatusCard',
    previewSlug: 'feedback-status-card',
    importCode: `import { EgStatusCard } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      { kind: 'text', key: 'label', label: '文案' },
      {
        kind: 'boolean',
        key: 'visible',
        label: '显示',
      },
      {
        kind: 'select',
        key: 'dwellDurationMs',
        label: '停留',
        options: [...STATUS_CARD_DWELL_OPTIONS],
      },
    ],
    propRows: [
      { name: 'label', type: 'string', defaultValue: "'成功'", description: '底部文案' },
      { name: 'visible', type: 'boolean', defaultValue: 'true', description: '浮入浮出显隐（motion-float · 中）' },
      { name: 'overlay', type: 'boolean', defaultValue: 'true', description: '全屏居中浮层' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      {
        name: 'dwellDurationMs',
        type: 'number',
        defaultValue: '2000',
        description: '屏显停留（ms）；0 关闭自动消失',
      },
      { name: 'onDwellEnd', type: '() => void', defaultValue: '—', description: '停留结束回调' },
    ],
    propQueryKeys: ['label', 'visible', 'dwellDurationMs'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(
        'EgStatusCard',
        { ...state, overlay: true },
        { defaults: { ...defaults, overlay: true } },
      ),
  };
}

const TOAST_VARIANT_OPTIONS = [
  { value: 'standard', label: '标准' },
  { value: 'danger', label: '危险' },
] as const;

function toastDoc(): RnDocConfig {
  const defaults = { variant: 'standard', label: '中文English', visible: true, dwellDurationMs: '3000' };
  return {
    componentTag: 'EgToast',
    previewSlug: 'feedback-toast',
    importCode: `import { EgToast } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'variant',
        label: '类型',
        options: [...TOAST_VARIANT_OPTIONS],
      },
      { kind: 'text', key: 'label', label: '文案' },
      {
        kind: 'boolean',
        key: 'visible',
        label: '显示',
      },
      {
        kind: 'select',
        key: 'dwellDurationMs',
        label: '停留',
        options: [...TOAST_DWELL_OPTIONS],
      },
    ],
    propRows: [
      {
        name: 'variant',
        type: "'standard' | 'danger'",
        defaultValue: "'standard'",
        description: '类型 · 标准 `text-base-primary` / 危险 `status-danger`（容器均为 glass-box）',
      },
      { name: 'label', type: 'string', defaultValue: "'中文English'", description: '吐司文案' },
      { name: 'visible', type: 'boolean', defaultValue: 'true', description: '浮入浮出显隐（motion-float）' },
      { name: 'overlay', type: 'boolean', defaultValue: 'true', description: '全屏顶对齐浮层' },
      {
        name: 'topInset',
        type: 'number',
        defaultValue: 'EG_TOAST_TOP_INSET',
        description: 'safe 下留白（默认 spacing-1）；overlay 自动叠 insets.top',
      },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      {
        name: 'dwellDurationMs',
        type: 'number',
        defaultValue: '3000',
        description: '屏显停留（ms）· 按住暂停；0 关闭自动消失',
      },
      { name: 'onDwellEnd', type: '() => void', defaultValue: '—', description: '停留结束回调' },
    ],
    propQueryKeys: ['variant', 'label', 'visible', 'dwellDurationMs'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(
        'EgToast',
        { ...state, overlay: true },
        { defaults: { ...defaults, overlay: true } },
      ),
  };
}

function messageDoc(): RnDocConfig {
  const defaults = { tone: 'brand', label: '9' };
  return {
    componentTag: 'EgMessage',
    previewSlug: 'feedback-message',
    importCode: `import { EgMessage } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'tone',
        label: '色调',
        options: [...MESSAGE_SHOWCASE_TONES],
      },
      { kind: 'text', key: 'label', label: '文案' },
    ],
    propRows: [
      {
        name: 'tone',
        type: "'brand' | 'decor' | 'danger' | 'shallow'",
        defaultValue: "'brand'",
        description: '色调 · material / status',
      },
      { name: 'label', type: 'string', defaultValue: "'9'", description: '短文案或数字' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['tone', 'label'],
    buildUsageSnippet: (state) => buildRnSelfClosingSnippet('EgMessage', state, { defaults }),
  };
}

function symbolActionDoc(): RnDocConfig {
  const defaults = {
    size: 'md',
    tone: 'brand',
    icon: 'eds-add',
    disabled: false,
    loading: false,
  };
  return {
    componentTag: 'EgSymbolAction',
    previewSlug: 'button-icon-container',
    importCode: `import { EgSymbolAction } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'tone',
        label: '色调',
        options: [...SYMBOL_ACTION_SHOWCASE_TONES],
      },
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [...SHOWCASE_SYMBOL_ACTION_SIZE_OPTIONS],
      },
      { kind: 'text', key: 'icon', label: '符号' },
      { kind: 'boolean', key: 'disabled', label: '禁用' },
      { kind: 'boolean', key: 'loading', label: '加载' },
    ],
    propRows: [
      {
        name: 'tone',
        type: "'brand' | 'decor' | 'danger' | 'shallow' | 'plain'",
        defaultValue: "'brand'",
        description: '色调 · material / status / event-tap',
      },
      {
        name: 'size',
        type: "'xl' | 'lg' | 'md' | 'sm' | 'xs'",
        defaultValue: "'md'",
        description: '容器 scale-14…7 · 图标 symbol-lg/md/sm/xs',
      },
      { name: 'icon', type: 'string', defaultValue: "'eds-add'", description: 'EDS icon 资源名' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'loading', type: 'boolean', defaultValue: 'false', description: '加载' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['tone', 'size', 'icon', 'disabled', 'loading'],
    buildUsageSnippet: (state) => {
      return buildRnSelfClosingSnippet('EgSymbolAction', state, { defaults });
    },
  };
}

function minimalDoc(componentTag: string, previewSlug: string): RnDocConfig {
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: {},
    customizeControls: [],
    propRows: [
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      { name: 'testID', type: 'string', defaultValue: 'undefined', description: '测试 ID' },
    ],
    propQueryKeys: [],
    buildUsageSnippet: () => buildRnSelfClosingSnippet(componentTag, {}, { defaults: {} }),
  };
}

function familyDoc(family: string): RnDocConfig {
  const title = family.replace(/-/g, ' ');
  return {
    componentTag: title,
    previewSlug: `${family}-body`,
    previewMode: 'family',
    family,
    importCode: `// Import scene components from '@eds/mobile-components'`,
    customizeDefaults: {},
    customizeControls: [],
    propRows: [
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: [],
    buildUsageSnippet: () => `// See individual scene pages under ${family}`,
  };
}

function symbolBodyDoc(): RnDocConfig {
  const defaults = {
    name: 'eds-wallet',
    size: 'lg',
    fillTone: '',
    strokeColorToken: '',
  };
  return {
    componentTag: 'EgSymbol',
    previewSlug: 'symbol-body',
    importCode: `import { EgSymbol } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      { kind: 'text', key: 'name', label: 'name（资产名）', placeholder: 'eds-wallet' },
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [...SHOWCASE_SYMBOL_SIZE_OPTIONS],
      },
      {
        kind: 'select',
        key: 'fillTone',
        label: 'fillTone',
        options: [
          { value: '', label: '默认' },
          { value: 'primary', label: 'primary' },
          { value: 'brand', label: 'brand' },
        ],
      },
      {
        kind: 'text',
        key: 'strokeColorToken',
        label: 'strokeColorToken',
        placeholder: 'stroke-base-primary',
      },
    ],
    propRows: [
      { name: 'name', type: 'string', defaultValue: 'required', description: 'icon/crypto 资产名' },
      { name: 'size', type: 'EgSymbolSize', defaultValue: "'md'", description: 'symbol-xs … symbol-xl' },
      { name: 'fillTone', type: "'primary' | 'brand'", defaultValue: 'undefined', description: 'token icon 填色' },
      { name: 'strokeColorToken', type: 'string', defaultValue: "'text-base-primary'", description: '描边 semantic token' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['name', 'size', 'fillTone', 'strokeColorToken'],
    buildUsageSnippet: (state) => {
      const payload: Record<string, unknown> = {
        name: state.name ?? defaults.name,
        size: state.size ?? defaults.size,
      };
      if (state.fillTone) payload.fillTone = state.fillTone;
      if (state.strokeColorToken) payload.strokeColorToken = state.strokeColorToken;
      return buildRnSelfClosingSnippet('EgSymbol', payload, {
        defaults: { name: defaults.name, size: defaults.size },
      });
    },
  };
}

function avatarBodyDoc(): RnDocConfig {
  const avatarSizeOptions = SHOWCASE_AVATAR_SIZE_OPTIONS;
  const colorIndexOptions = [
    { value: 'auto', label: '自动（按 name）' },
    ...Array.from({ length: AVATAR_NATIVE_PALETTE_SIZE }, (_, index) => ({
      value: String(index),
      label: formatAvatarPaletteName(index),
    })),
  ];
  const defaults = {
    name: 'Nancy',
    initials: '',
    size: 'lg',
    variant: 'initials',
    colorIndexMode: 'auto',
    randomColor: false,
  };
  return {
    componentTag: 'EgAvatar',
    previewSlug: 'avatar-body',
    importCode: `import { EgAvatar } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      { kind: 'text', key: 'name', label: '姓名' },
      { kind: 'text', key: 'initials', label: '缩写', placeholder: '留空则取首字' },
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [...avatarSizeOptions],
      },
      {
        kind: 'select',
        key: 'variant',
        label: '类型',
        options: [
          { value: 'initials', label: '首字（web3-avatar）' },
          { value: 'robot', label: 'eds-avatar-0' },
        ],
      },
      {
        kind: 'select',
        key: 'colorIndexMode',
        label: '原色盘',
        options: colorIndexOptions,
      },
      { kind: 'boolean', key: 'randomColor', label: '随机 web3-avatar' },
    ],
    propRows: [
      { name: 'name', type: 'string', defaultValue: 'undefined', description: '姓名 seed' },
      { name: 'initials', type: 'string', defaultValue: 'undefined', description: '显式首字' },
      { name: 'size', type: 'EgAvatarSize', defaultValue: "'lg'", description: '尺寸 token' },
      { name: 'variant', type: "'initials' | 'robot'", defaultValue: "'initials'", description: '首字 / 机器人' },
      { name: 'source', type: 'ImageSourcePropType', defaultValue: 'undefined', description: '图片头像（企业 Logo 等），优先于 variant' },
      { name: 'colorIndex', type: 'number', defaultValue: 'undefined', description: '0–19 原色索引' },
      { name: 'randomColor', type: 'boolean', defaultValue: 'false', description: '随机原色' },
      { name: 'colorSeed', type: 'string', defaultValue: 'undefined', description: '映射 seed' },
    ],
    propQueryKeys: ['name', 'initials', 'size', 'variant', 'colorIndexMode', 'randomColor'],
    buildUsageSnippet: (state) => {
      const payload: Record<string, unknown> = {
        name: state.name,
        size: state.size,
        variant: state.variant,
      };
      if (state.initials) payload.initials = state.initials;
      if (state.randomColor) {
        payload.randomColor = true;
      } else if (state.colorIndexMode !== 'auto') {
        payload.colorIndex = Number(state.colorIndexMode);
      }
      return buildRnSelfClosingSnippet('EgAvatar', payload, {
        defaults: { name: defaults.name, size: defaults.size, variant: defaults.variant },
      });
    },
  };
}

function avatarPreset0Doc(): RnDocConfig {
  const defaults = { size: 'lg' };
  return {
    componentTag: 'EgAvatarPreset0',
    previewSlug: 'avatar-preset-0',
    importCode: `import { EgAvatarPreset0 } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [...SHOWCASE_AVATAR_SIZE_OPTIONS_TO_2XL],
      },
    ],
    propRows: [
      { name: 'size', type: 'EgAvatarSize', defaultValue: "'lg'", description: '尺寸' },
    ],
    propQueryKeys: ['size'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet('EgAvatarPreset0', state, { defaults }),
  };
}

function avatarPreset1Doc(): RnDocConfig {
  const defaults = { name: 'Nancy', size: 'lg' };
  return {
    componentTag: 'EgAvatarPreset1',
    previewSlug: 'avatar-preset-1',
    importCode: `import { EgAvatarPreset1 } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      { kind: 'text', key: 'name', label: '姓名' },
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [...SHOWCASE_AVATAR_SIZE_OPTIONS_TO_2XL],
      },
    ],
    propRows: [
      { name: 'name', type: 'string', defaultValue: 'undefined', description: '姓名' },
      { name: 'size', type: 'EgAvatarSize', defaultValue: "'lg'", description: '尺寸' },
    ],
    propQueryKeys: ['name', 'size'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet('EgAvatarPreset1', state, { defaults }),
  };
}

function cregisTabBarDoc(): RnDocConfig {
  const tabIndexOptions = [
    { value: '0', label: '主页' },
    { value: '1', label: '钱包' },
    { value: '2', label: '协作' },
    { value: '3', label: '交易记录' },
  ] as const;
  const defaults = { defaultSelectedIndex: 0, disabled: false };
  return {
    componentTag: 'EgCregisTabBar',
    previewSlug: 'tab-bar-cregis',
    importCode: `// iOS 26+ 系统 Tab 条：根 _layout 用 Layout · 页内容器用 NativeView
import { EgCregisTabBarNativeLayout, EgTabBarNativeView, CREGIS_TAB_BAR_NATIVE_TABS } from '@eds/mobile-components';
// Android / iOS ≤25：RN
import { EgCregisTabBar } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'defaultSelectedIndex',
        label: '默认选中',
        options: [...tabIndexOptions],
      },
      { kind: 'boolean', key: 'disabled', label: '禁用' },
    ],
    propRows: [
      {
        name: 'items',
        type: 'EgTabBarItemData[]',
        defaultValue: 'CREGIS_TAB_BAR_ITEMS',
        description:
          '可选覆盖；默认简体。多语言用 `CREGIS_TAB_BAR_LABELS` / `withCregisTabBarItems(locale)`（en: Home · Wallets · Tasks · Report · zh: 协作 · 交易记录）',
      },
      { name: 'selectedIndex', type: 'number', defaultValue: 'undefined', description: '受控选中索引' },
      { name: 'defaultSelectedIndex', type: 'number', defaultValue: '0', description: '非受控默认选中' },
      { name: 'onSelectedIndexChange', type: '(index: number) => void', defaultValue: 'undefined', description: '选中变化' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['defaultSelectedIndex', 'disabled'],
    buildUsageSnippet: (state) => {
      const index = Number(state.defaultSelectedIndex ?? 0);
      return buildRnSelfClosingSnippet('EgCregisTabBar', { ...state, defaultSelectedIndex: index }, {
        defaults,
      });
    },
  };
}

function tabBarBaseDoc(): RnDocConfig {
  const tabIndexOptions = [
    { value: '0', label: 'Tab 1' },
    { value: '1', label: 'Tab 2' },
    { value: '2', label: 'Tab 3' },
    { value: '3', label: 'Tab 4' },
    { value: '4', label: 'Tab 5' },
  ] as const;
  const defaults = { defaultSelectedIndex: 0, disabled: false };
  return {
    componentTag: 'EgTabBar',
    previewSlug: 'tab-bar-base',
    importCode: `// iOS 26+ 系统 Tab 条：根 _layout 用 Layout · 页内容器用 NativeView
import { EgTabBarNativeLayout, EgTabBarNativeView } from '@eds/mobile-components';
// Android / iOS ≤25：RN
import { EgTabBar } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'defaultSelectedIndex',
        label: '默认选中',
        options: [...tabIndexOptions],
      },
      { kind: 'boolean', key: 'disabled', label: '禁用' },
    ],
    propRows: [
      { name: 'items', type: 'EgTabBarItemData[]', defaultValue: '5 × Label', description: 'Tab 配置' },
      { name: 'selectedIndex', type: 'number', defaultValue: 'undefined', description: '受控选中索引' },
      { name: 'defaultSelectedIndex', type: 'number', defaultValue: '0', description: '非受控默认选中' },
      { name: 'onSelectedIndexChange', type: '(index: number) => void', defaultValue: 'undefined', description: '选中变化' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['defaultSelectedIndex', 'disabled'],
    buildUsageSnippet: (state) => {
      const index = Number(state.defaultSelectedIndex ?? 0);
      return buildRnSelfClosingSnippet('EgTabBar', { ...state, defaultSelectedIndex: index }, {
        defaults,
      });
    },
  };
}

function tabBarTextDoc(): RnDocConfig {
  const defaults = { ...tabBarTextCustomizeDefaults };
  const tabCount = readTabBarTextTabCount(defaults);
  const tabIndexOptions = buildTabBarTextDefaultSelectedOptions(tabCount);
  return {
    componentTag: 'EgTabBarText',
    previewSlug: 'tab-bar-text',
    importCode: `import { EgTabBarText } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: tabBarTextCustomizeControls.map((control) => {
      if (control.kind === 'select' && control.key === 'defaultSelectedIndex') {
        return { ...control, options: tabIndexOptions };
      }
      return control;
    }),
    propRows: [
      { name: 'tabCount', type: 'number', defaultValue: '3', description: '未传 items 时生成 Tab 数（1–6）' },
      { name: 'items', type: 'EgTabBarItemData[]', defaultValue: 'undefined', description: '覆盖默认 Label × n' },
      { name: 'defaultSelectedIndex', type: 'number', defaultValue: '0', description: '非受控默认选中' },
      { name: 'selectedIndex', type: 'number', defaultValue: 'undefined', description: '受控选中索引' },
      { name: 'onSelectedIndexChange', type: '(index: number) => void', defaultValue: 'undefined', description: '选中变化' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['tabCount', 'defaultSelectedIndex', 'disabled'],
    buildUsageSnippet: (state) => {
      const count = readTabBarTextTabCount(state);
      const index = Math.min(count - 1, Math.max(0, Number(state.defaultSelectedIndex ?? 0)));
      return buildRnSelfClosingSnippet(
        'EgTabBarText',
        {
          ...stripTabBarTextCustomizeMeta(state),
          tabCount: count,
          defaultSelectedIndex: index,
        },
        { defaults: { ...defaults, tabCount: String(count), defaultSelectedIndex: String(index) } },
      );
    },
  };
}

function egTabDoc(): RnDocConfig {
  const defaults = { ...tabSlideCustomizeDefaults };
  const previewItems = buildEgTabPreviewItems(readTabSegmentCount(defaults));
  return {
    componentTag: 'EgTab',
    previewSlug: 'tab-tabs',
    importCode: `import { EgTab } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: tabSlideCustomizeControls,
    propRows: [
      { name: 'items', type: 'EgTabItem[]', defaultValue: '3 × Label', description: 'Tab 项（id · label）' },
      { name: 'selectedId', type: 'string', defaultValue: 'undefined', description: '受控选中 id' },
      { name: 'defaultSelectedId', type: 'string', defaultValue: "'1'", description: '非受控默认选中' },
      { name: 'onSelect', type: '(id: string, index: number) => void', defaultValue: 'undefined', description: '选中变化' },
      { name: 'swipeToSwitch', type: 'boolean', defaultValue: 'true', description: '左右 Swipe / Fling 切 Tab（Tab 条 + 正文）' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['segmentCount'],
    buildUsageSnippet: (state) => {
      const count = readTabSegmentCount(state);
      const items = buildEgTabPreviewItems(count);
      return buildRnSelfClosingSnippet(
        'EgTab',
        {
          ...stripTabSlideCustomizeMeta(state),
          defaultSelectedId: '1',
          items,
        },
        {
          defaults: { defaultSelectedId: '1', items: previewItems },
          omitKeys: ['segmentCount'],
        },
      );
    },
  };
}

function egToggleDoc(): RnDocConfig {
  const defaults = { ...tabSlideCustomizeDefaults };
  const previewItems = buildEgTogglePreviewItems(readTabSegmentCount(defaults));
  return {
    componentTag: 'EgToggle',
    previewSlug: 'tab-block',
    importCode: `import { EgToggle } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: tabSlideCustomizeControls,
    propRows: [
      { name: 'items', type: 'EgToggleItem[]', defaultValue: '3 × Label', description: '胶囊项（id · label · count?）' },
      { name: 'selectedId', type: 'string', defaultValue: "'1'", description: '选中 id' },
      { name: 'onSelect', type: '(id: string, index: number) => void', defaultValue: 'undefined', description: '选中变化' },
      { name: 'children', type: 'ReactNode', defaultValue: 'undefined', description: '正文 · layout-content' },
      { name: 'swipeToSwitch', type: 'boolean', defaultValue: 'true', description: '左右 Swipe / Fling 切分段（胶囊条 + 正文）' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['segmentCount'],
    buildUsageSnippet: (state) => {
      const count = readTabSegmentCount(state);
      const items = buildEgTogglePreviewItems(count);
      return buildRnSelfClosingSnippet(
        'EgToggle',
        {
          ...stripTabSlideCustomizeMeta(state),
          selectedId: '1',
          items,
        },
        {
          defaults: { selectedId: '1', items: previewItems },
          omitKeys: ['segmentCount'],
        },
      );
    },
  };
}

function egSegmentedControlDoc(): RnDocConfig {
  const defaults = { ...segmentedControlCustomizeDefaults };
  const previewSegments = buildEgSegmentedControlPreviewSegments(readTabSegmentCount(defaults));
  return {
    componentTag: 'EgSegmentedControl',
    previewSlug: 'tab-segmented-control',
    importCode: `import { EgSegmentedControl } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: segmentedControlCustomizeControls,
    propRows: [
      { name: 'segments', type: '(string | EgSegmentedControlSegment)[]', defaultValue: '3 × Label', description: '分段文案' },
      {
        name: 'size',
        type: "'lg' | 'md' | 'sm'",
        defaultValue: "'lg'",
        description: 'Figma 493:4341 · 轨道 36 / 28 / 24px · 轨道与项间距 spacing-05 (2px)',
      },
      {
        name: 'widthMode',
        type: "'hug' | 'fill'",
        defaultValue: "'hug'",
        description: '自适应内容宽 · 全宽均分段宽',
      },
      { name: 'selectedIndex', type: 'number', defaultValue: 'undefined', description: '受控选中索引' },
      { name: 'defaultSelectedIndex', type: 'number', defaultValue: '0', description: '非受控默认选中' },
      { name: 'onSelect', type: '(index: number, segment: EgSegmentedControlSegment) => void', defaultValue: 'undefined', description: '选中变化' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
      {
        name: 'forceRnImplementation',
        type: 'boolean',
        defaultValue: 'false',
        description: '强制 RN 胶囊（跳过 iOS 26+ 系统分段）',
      },
    ],
    propQueryKeys: ['segmentCount', 'size', 'widthMode', 'forceRnImplementation'],
    buildUsageSnippet: (state) => {
      const count = readTabSegmentCount(state);
      const segments = buildEgSegmentedControlPreviewSegments(count);
      return buildRnSelfClosingSnippet(
        'EgSegmentedControl',
        {
          ...stripTabSlideCustomizeMeta(state),
          defaultSelectedIndex: 0,
          segments,
        },
        {
          defaults: {
            size: 'lg',
            widthMode: 'hug',
            defaultSelectedIndex: 0,
            segments: previewSegments,
          },
          omitKeys: ['segmentCount'],
        },
      );
    },
  };
}

function tabBarItemDoc(): RnDocConfig {
  const defaults = { label: 'Label', selected: true };
  return {
    componentTag: 'EgTabBarItem',
    previewSlug: 'tab-bar-item',
    importCode: `import { EgTabBarItem } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      { kind: 'text', key: 'label', label: '文案' },
      { kind: 'boolean', key: 'selected', label: '选中' },
    ],
    propRows: [
      { name: 'label', type: 'string', defaultValue: 'undefined', description: 'Tab 文案' },
      { name: 'selected', type: 'boolean', defaultValue: 'false', description: '选中态' },
      { name: 'embedded', type: 'boolean', defaultValue: 'false', description: '嵌入 EgTabBar（指示器负责底）' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['label', 'selected'],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet('EgTabBarItem', state, { defaults }),
  };
}

const BUTTON_IMPORT = "import { EgButton } from '@eds/mobile-components';";

function buttonDoc(
  componentTag: string,
  previewSlug: string,
  options?: { label?: string; defaultTone?: ButtonShowcaseTone },
): RnDocConfig {
  const label = options?.label ?? '按钮';
  const defaultTone = options?.defaultTone ?? 'brand';
  const customizeDefaults = { ...buttonShowcaseDefaults, tone: defaultTone, label };

  return {
    componentTag,
    previewSlug,
    importCode: componentTag === 'EgButton' ? BUTTON_IMPORT : `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults,
    customizeControls: buttonCustomizeControls,
    propRows: [
      {
        name: 'tone',
        type: "'brand' | 'decor' | 'danger' | 'subtle' | 'option'",
        defaultValue: `'${defaultTone}'`,
        description: '色调 · subtle / option → EgOptionButton（浅底描边）',
      },
      {
        name: 'variant',
        type: "'solid' | 'outline' | 'text'",
        defaultValue: "'solid'",
        description: '风格 · RN 映射 figmaType primary / secondary / tertiary',
      },
      { name: 'size', type: "'lg' | 'md' | 'sm' | 'xs'", defaultValue: "'lg'", description: '尺寸' },
      { name: 'width', type: "'hug' | 'fill'", defaultValue: "'hug'", description: 'Hug 自适应 · Fill 撑满容器' },
      { name: 'label', type: 'string', defaultValue: 'undefined', description: '按钮文案' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'loading', type: 'boolean', defaultValue: 'false', description: '加载态' },
      {
        name: 'active',
        type: 'boolean',
        defaultValue: 'false',
        description: '选中（EgOptionButton / subtle solid）',
      },
      {
        name: 'labelStyle',
        type: "'standard' | 'brand' | 'decor' | 'danger'",
        defaultValue: "'standard'",
        description: '边框按钮文案色 · 不改描边与交互 · brand→text-brand · decor→text-decor · danger→status-danger',
      },
      {
        name: 'figmaType',
        type: "'primary' | 'secondary' | 'tertiary'",
        defaultValue: "'primary'",
        description: '由 variant 推导 · solid→primary · outline→secondary · text→tertiary',
      },
    ],
    propQueryKeys: [
      'tone',
      'variant',
      'size',
      'width',
      'label',
      'disabled',
      'loading',
      'active',
      'labelStyle',
    ],
    buildUsageSnippet: (state) => {
      const tone = String(state.tone ?? defaultTone);
      const tag = buttonShowcaseExportForTone(tone);
      const figmaType = buttonShowcaseVariantToFigmaType(String(state.variant ?? 'solid'));
      const snippetProps: Record<string, unknown> = {
        figmaType,
        size: state.size,
        label: state.label,
        disabled: state.disabled,
        loading: state.loading,
      };
      if (state.active) {
        snippetProps.active = true;
      }
      if (tone === 'option' || tone === 'subtle') {
        snippetProps.labelStyle = state.labelStyle ?? 'standard';
      } else if (state.labelStyle && state.labelStyle !== 'standard') {
        snippetProps.labelStyle = state.labelStyle;
      }
      if (state.width === 'fill') {
        snippetProps.style = { alignSelf: 'stretch', width: '100%' };
      }
      return buildRnSelfClosingSnippet(tag, snippetProps, {
        defaults: {
          figmaType: buttonShowcaseVariantToFigmaType(String(customizeDefaults.variant)),
          size: customizeDefaults.size,
          label: customizeDefaults.label,
          disabled: customizeDefaults.disabled,
          loading: customizeDefaults.loading,
        },
      });
    },
  };
}

import { familyBodyPreviewSlug } from './familyBodyPreviewSlug.js';

export { familyBodyPreviewSlug } from './familyBodyPreviewSlug.js';

const inputCustomizeControls: DocCustomizeControl[] = [
  ...fieldCustomizeControls,
  {
    kind: 'select',
    key: 'shape',
    label: '形状',
    options: [
      { value: 'round', label: '圆形' },
      { value: 'square', label: '方形' },
    ],
  },
  {
    kind: 'boolean',
    key: 'showPaste',
    label: '粘贴',
    exclusiveKeys: ['showUnit', 'showMax'],
  },
  {
    kind: 'boolean',
    key: 'showUnit',
    label: '单位',
    exclusiveKey: 'showPaste',
  },
  {
    kind: 'text',
    key: 'unit',
    label: '单位文案',
    visibleWhen: (state) => Boolean(state.showUnit),
  },
  {
    kind: 'boolean',
    key: 'showMax',
    label: 'Max',
    exclusiveKey: 'showPaste',
  },
  {
    kind: 'boolean',
    key: 'inputControl',
    label: '控制器',
  },
];

const inputCustomizeDefaults = {
  ...fieldCustomizeDefaults,
  shape: 'round',
  showPaste: false,
  showUnit: false,
  showMax: false,
  unit: 'Unit',
  inputControl: true,
} as const;

const inputPropRows: DocPropRow[] = [
  ...fieldPropRows,
  {
    name: 'shape',
    type: "'round' | 'square'",
    defaultValue: "'round'",
    description: '外形 · 圆形 `radius-full` · 方形沿用现有圆角',
  },
  {
    name: 'showPaste',
    type: 'boolean',
    defaultValue: 'false',
    description: '显示粘贴（Body Small Strong · text-base-primary）· 默认读剪贴板写入',
  },
  { name: 'pasteLabel', type: 'string', defaultValue: "'粘贴'", description: '粘贴按钮文案' },
  { name: 'showUnit', type: 'boolean', defaultValue: 'false', description: '显示单位后缀' },
  { name: 'unit', type: 'string', defaultValue: "'Unit'", description: '单位文案' },
  { name: 'showMax', type: 'boolean', defaultValue: 'false', description: '显示 Max（Body Medium Strong · text-base-primary）' },
  {
    name: 'inputControl',
    type: 'boolean | EgInputControlProps',
    defaultValue: 'true',
    description:
      '聚焦时键盘附加 EgInputControl（iOS InputAccessoryView · Android 贴键盘条）· `false` 关闭 · 多字段联调用 `false` 自管条',
  },
];

function inputDoc(componentTag: string, previewSlug: string): RnDocConfig {
  return {
    componentTag,
    previewSlug,
    importCode: `import { ${componentTag} } from '@eds/mobile-components';`,
    customizeDefaults: { ...inputCustomizeDefaults, placeholder: 'Input' },
    customizeControls: inputCustomizeControls,
    propRows: inputPropRows,
    propQueryKeys: [
      'size',
      'event',
      'placeholder',
      'disabled',
      'shape',
      'showPaste',
      'showUnit',
      'showMax',
      'unit',
      'inputControl',
    ],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(componentTag, state, {
        defaults: { ...inputCustomizeDefaults, placeholder: 'Input' },
      }),
  };
}

function inputCodeShowcaseDoc(): RnDocConfig {
  return {
    componentTag: 'EgInputCode',
    previewSlug: 'input-code',
    importCode: `import { EgInputCode } from '@eds/mobile-components';`,
    customizeDefaults: { ...inputCodeCustomizeDefaults },
    customizeControls: [...inputCodeCustomizeControls],
    propRows: [
      { name: 'state', type: "'idle' | 'verifying' | 'success' | 'error'", defaultValue: "'idle'", description: '格子的展示状态' },
      { name: 'length', type: 'number', defaultValue: '6', description: '验证码位数' },
      { name: 'showPaste', type: 'boolean', defaultValue: 'true', description: '底栏粘贴 · 可与倒计时组排' },
      { name: 'pasteLabel', type: 'string', defaultValue: "'粘贴'", description: '底栏粘贴按钮文案' },
      {
        name: 'countdownRemainingSeconds',
        type: 'number | null',
        defaultValue: 'undefined',
        description: '底栏「Ns｜粘贴」· 0 时为重发｜粘贴',
      },
      { name: 'onResend', type: '() => void', defaultValue: 'undefined', description: '倒计时结束后重发' },
      { name: 'errorHaptic', type: 'boolean', defaultValue: 'true', description: '验证失败晃动时同步震动' },
      {
        name: 'onPaste',
        type: '() => void',
        defaultValue: 'undefined',
        description: '粘贴回调 · 缺省读剪贴板填入验证码',
      },
      { name: 'onComplete', type: '(value: string) => void', defaultValue: 'undefined', description: '输满位数时触发' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: ['state', 'showPaste', 'errorHaptic'],
    buildUsageSnippet: (state) => {
      const attrs = [`state="${String(state.state ?? 'idle')}"`];
      if (state.showPaste === false) attrs.push('showPaste={false}');
      if (state.errorHaptic === false) attrs.push('errorHaptic={false}');
      const pasteLabel = state.pasteLabel;
      if (pasteLabel != null && String(pasteLabel) !== inputCodeCustomizeDefaults.pasteLabel) {
        attrs.push(`pasteLabel="${String(pasteLabel)}"`);
      }
      return `<EgInputCode ${attrs.join(' ')} />`;
    },
  };
}

function egGlassShowcaseDoc(): RnDocConfig {
  const defaultBox = 'glass-box';
  const customizeDefaults = defaultBlurGlassCustomizeState(defaultBox);
  return {
    componentTag: 'EgGlass',
    previewSlug: 'glass-eg',
    importCode: `import { EgGlass } from '@eds/mobile-components';`,
    customizeDefaults,
    customizeControls: blurGlassCustomizeControls,
    propRows: [
      {
        name: 'box',
        type: 'GlassBoxClassName',
        defaultValue: JSON.stringify(defaultBox),
        description: 'Effect Glass Box（glass-box · sheets · mask · gray）；`glass-box` 可叠 glassFace / glassShadow / glassBlur',
      },
      {
        name: 'glassFace',
        type: 'EgGlassFaceTier',
        defaultValue: "'gradient'",
        description: '仅 glass-box — 表面：gradient 渐变 · fill 填充单色',
      },
      {
        name: 'glassShadow',
        type: 'EgGlassShadowTier',
        defaultValue: "'deep'",
        description:
          '仅 glass-box — RN 室外投影：`none` 无 · `shallow` 浅 · `deep` 深',
      },
      {
        name: 'glassBlur',
        type: 'EgGlassBlurTier',
        defaultValue: "'shallow'",
        description: '仅 glass-box — 背衬模糊：none 关 · shallow 开（`eds-blur-glass`）',
      },
      {
        name: 'pressLightTier',
        type: "'high' | 'medium' | 'low'",
        defaultValue: "'high'",
        description:
          '仅 glass-box · RN 按压提亮：高 = `morphIntensity` 真源 · 中 / 低为倍率档；需 `interactive`；iOS 26+ 原生不读',
      },
      {
        name: 'pressScaleTier',
        type: "'none' | 'xs' | 'sm' | 'md' | 'lg'",
        defaultValue: "'sm'",
        description:
          '仅 glass-box · RN 点按缩放 · Semantic `press`；`none` 关 scale；需 `interactive`；场景组件可透传',
      },
      {
        name: 'glassBoxRadius',
        type: "'radius-full' | 'radius-2xl' | 'radius-xl' | 'radius-lg' | 'radius-md'",
        defaultValue: "'radius-2xl'",
        description:
          '仅 Showcase 定制 — 宿主圆角 token；映射 `EgGlass` `style.borderRadius`（默认定制 radius-2xl；Effect 真源 glass-box 仍为 radius-xl）',
      },
      {
        name: 'nativeLiquidGlassStyle',
        type: "'clear' | 'regular'",
        defaultValue: "'regular'",
        description:
          'iOS 26+ `GlassView` · clear 更透 · regular 更实；`glass-box` / `glass-gray-box` 在液态闸门内生效',
      },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '外观' },
      { name: 'style', type: 'StyleProp<ViewStyle>', defaultValue: '—', description: '布局尺寸；材质由 box + mode 解析' },
      {
        name: 'glass-mask-box · 选用顺序',
        type: '—',
        defaultValue: '—',
        description:
          '① iOS 26+ → 系统 Scroll Edge（静止 hidden · 滚入栏下 soft）② iOS 26 以下 → 遮罩浅 `EgScrollEdgeEffect`（RN 栈默认 · `GlassMaskBackdrop`）③ Android → 遮罩深（强制毛玻璃）',
      },
      {
        name: 'glass-mask-box · 兜底逻辑',
        type: '—',
        defaultValue: '—',
        description:
          'iOS 26 以下遮罩浅用不了（expo-blur / expo-linear-gradient 原生模块未链接）时，`GlassMaskBackdrop` 自动改绘 `EgGlass box="glass-mask-box"`（遮罩深 · BlurGlass · eds-blur-glass）',
      },
    ],
    propQueryKeys: [
      'mode',
      'box',
      'glassFace',
      'glassShadow',
      'glassBlurOn',
      'pressLightTier',
      'pressScaleTier',
      'glassBoxRadius',
      'nativeLiquidGlassStyle',
    ],
    buildUsageSnippet: (state) => {
      const box = state.box ?? defaultBox;
      const props: Record<string, unknown> = { box, mode: state.mode };
      if (box === 'glass-box') {
        props.glassFace = readGlassFaceTier(state);
        props.glassShadow = readGlassShadowTier(state);
        props.glassBlur = readGlassBlurTier(state);
        props.pressLightTier = readGlassPressLightTier(state);
        props.pressScaleTier = readGlassPressScaleTier(state);
        const radiusToken = readGlassBoxRadiusToken(state);
        props.style = { borderRadius: glassBoxRadiusTokenPx(radiusToken) };
      }
      if (box === 'glass-box' || box === 'glass-gray-box') {
        props.nativeLiquidGlassStyle = readNativeLiquidGlassStyle(state);
      }
      const defaults: Record<string, unknown> = { box: defaultBox, mode: 'light' };
      if (defaultBox === 'glass-box') {
        defaults.glassFace = 'gradient';
        defaults.glassShadow = 'deep';
        defaults.glassBlur = 'shallow';
        defaults.pressLightTier = 'high';
        defaults.pressScaleTier = 'sm';
        defaults.style = { borderRadius: glassBoxRadiusTokenPx('radius-2xl') };
      }
      defaults.nativeLiquidGlassStyle = 'regular';
      return buildRnSelfClosingSnippet('EgGlass', props, { defaults });
    },
  };
}

function egScrollEdgeShowcaseDoc(): RnDocConfig {
  const customizeDefaults = defaultScrollEdgeCustomizeState();
  return {
    componentTag: 'EgScrollEdgeEffect',
    previewSlug: SHOWCASE_SCROLL_EDGE_EG_SLUG,
    importCode: `import { EgNavBar, EgScrollEdgeEffect, useEgNavBarScroll } from '@eds/mobile-components';`,
    customizeDefaults,
    customizeControls: scrollEdgeCustomizeControls,
    propRows: [
      {
        name: 'effect',
        type: "'automatic' | 'soft' | 'hard' | 'hidden'",
        defaultValue: "'automatic'",
        description:
          'iOS 26 scrollEdgeEffectStyle 同名 · glass-mask-box · 顶栏无内容侧虚化带 · soft 底栏淡出无分割线 · hard 更不透明 + 分割线',
      },
      { name: 'edge', type: "'top' | 'bottom'", defaultValue: "'top'", description: '滚动边缘位置' },
      {
        name: 'container',
        type: "'page' | 'sheet'",
        defaultValue: "'page'",
        description: 'automatic 解析：page → soft · sheet → hard',
      },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '外观' },
      {
        name: 'scrollEdgeEffect（EgNavBar）',
        type: 'EgNavBarScrollEdgeEffect',
        defaultValue: 'undefined',
        description: '顶栏内置顶部边缘 — 页面 / Sheet 缺省滚入栏下 soft（iOS 26 以下遮罩浅 · Android 遮罩深）',
      },
    ],
    propQueryKeys: [
      'mode',
      'container',
      'topEdgeStyle',
      'topEdgeHidden',
      'bottomEdgeStyle',
      'bottomEdgeHidden',
    ],
    buildUsageSnippet: (state) => {
      const top = resolveScrollEdgeStyle(state, 'top');
      const bottom = resolveScrollEdgeStyle(state, 'bottom');
      const sheet = state.container === 'sheet';
      return `const { scrollOffset, onScroll, scrollEventThrottle } = useEgNavBarScroll();

<EgNavBar${sheet ? ' chromeContext="overlay"' : ''} title="${String(state.title ?? '标题')}" scrollEdgeEffect="${top}" scrollOffset={scrollOffset} mode="${String(state.mode ?? 'light')}" />

<EgScrollEdgeEffect edge="bottom" effect="${bottom}"${sheet ? ' container="sheet"' : ''} mode="${String(state.mode ?? 'light')}" />

<ScrollView onScroll={onScroll} scrollEventThrottle={scrollEventThrottle}>
  {/* content */}
</ScrollView>`;
    },
  };
}

const POPOVER_EDGES = [
  { value: 'top-leading', label: '上 · 左' },
  { value: 'top-center', label: '上 · 中' },
  { value: 'top-trailing', label: '上 · 右' },
  { value: 'leading-top', label: '左 · 上' },
  { value: 'leading-middle', label: '左 · 中' },
  { value: 'leading-bottom', label: '左 · 下' },
  { value: 'trailing-top', label: '右 · 上' },
  { value: 'trailing-middle', label: '右 · 中' },
  { value: 'trailing-bottom', label: '右 · 下' },
  { value: 'bottom-leading', label: '下 · 左' },
  { value: 'bottom-center', label: '下 · 中' },
  { value: 'bottom-trailing', label: '下 · 右' },
] as const;

/** 定制「内容」仅驱动预览插槽示例，不是组件 prop。 */
const POPOVER_SHOWCASE_CONTENTS = [
  { value: 'slot', label: '插槽占位' },
  { value: 'tip', label: '提示说明' },
  { value: 'actions', label: '操作列表' },
  { value: 'index', label: '索引气泡' },
] as const;

const POPOVER_MAX_WIDTHS = [
  { value: 'none', label: '不限' },
  { value: '240', label: '240' },
  { value: '280', label: '280' },
  { value: '320', label: '320' },
] as const;

function popoversDoc(): RnDocConfig {
  const defaults = {
    edge: 'leading-top',
    content: 'slot',
    size: 'compact',
    padded: true,
    maxWidth: 'none',
  };
  return {
    componentTag: 'EgPopovers',
    previewSlug: 'popovers',
    importCode: `import { EgPopovers } from '@eds/mobile-components';`,
    customizeDefaults: defaults,
    customizeControls: [
      {
        kind: 'select',
        key: 'edge',
        label: '箭头',
        options: [...POPOVER_EDGES],
      },
      {
        kind: 'select',
        key: 'content',
        label: '内容',
        options: [...POPOVER_SHOWCASE_CONTENTS],
      },
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [
          { value: 'compact', label: 'compact' },
          { value: 'default', label: 'default' },
        ],
      },
      { kind: 'boolean', key: 'padded', label: '内边距' },
      {
        kind: 'select',
        key: 'maxWidth',
        label: '最大宽度',
        options: [...POPOVER_MAX_WIDTHS],
      },
    ],
    propRows: [
      {
        name: 'edge',
        type: 'EgPopoversEdge',
        defaultValue: "'leading-top'",
        description:
          '箭头贴边位置 · 12 档，对齐 Figma Popovers 1453:1038（箭头四向固定 56×13 · 距边 44；箭头所在边至少容纳箭头 + 两侧圆角）',
      },
      {
        name: 'mode',
        type: "'light' | 'dark'",
        defaultValue: "'light'",
        description:
          '主题 · `glass-box` + `EG_GLASS_BOX_PANEL`（同 EgMenu）材质裁进面板 + 箭头一体轮廓（圆角 radius-2xl）：毛玻璃 · 外阴影 · 描边 · 内高光沿同一轮廓',
      },
      {
        name: 'slot',
        type: 'ReactNode',
        defaultValue: 'undefined',
        description: '内容插槽（与 children 等价，优先 slot）· 面板随内容自适应',
      },
      { name: 'children', type: 'ReactNode', defaultValue: 'undefined', description: '内容插槽' },
      {
        name: 'size',
        type: "'default' | 'compact'",
        defaultValue: "'compact'",
        description: '面板最小尺寸 · compact 32×32（索引 / 短提示）· default 168×88（说明 / 表单）',
      },
      {
        name: 'padded',
        type: 'boolean',
        defaultValue: 'true',
        description: '内容内边距 spacing-3；列表 / 图片等自带内边距的内容传 false（按面板圆角裁切）',
      },
      {
        name: 'maxWidth',
        type: 'number',
        defaultValue: 'undefined',
        description: '面板最大宽度，长文案在此宽度内换行；缺省受父容器约束',
      },
    ],
    propQueryKeys: ['edge', 'mode', 'size', 'padded', 'maxWidth'],
    buildUsageSnippet: (state) => {
      const attrs = [`edge="${String(state.edge ?? defaults.edge)}"`];
      if (state.size === 'default') attrs.push('size="default"');
      if (state.padded === false) attrs.push('padded={false}');
      const maxWidth = String(state.maxWidth ?? 'none');
      if (maxWidth !== 'none') attrs.push(`maxWidth={${maxWidth}}`);
      return `<EgPopovers ${attrs.join(' ')}>
  {/* 内容插槽 */}
</EgPopovers>`;
    },
  };
}

export const rnDocBySlug: Record<string, RnDocConfig> = {
  'input-body': inputDoc('EgInput', 'input-input'),
  'input-input': inputDoc('EgInput', 'input-input'),
  'search-body': searchDoc('input-search'),
  'input-search': searchDoc('input-search'),
  'textarea-body': textareaFieldDoc('EgTextarea', 'input-textarea'),
  'input-textarea': textareaFieldDoc('EgTextarea', 'input-textarea'),
  'input-quick-input': fieldDoc('EgQuickInput', 'input-quick-input', 'Quick input'),
  'input-code-body': inputCodeShowcaseDoc(),
  'input-code': inputCodeShowcaseDoc(),
  'input-pointer': {
    componentTag: 'EgInputPointer',
    previewSlug: 'input-pointer',
    importCode: `import { EgInputPointer } from '@eds/mobile-components';`,
    customizeDefaults: {},
    customizeControls: [],
    propRows: [{ name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' }],
    propQueryKeys: [],
    buildUsageSnippet: () => '<EgInputPointer />',
  },
  'button-body': buttonDoc('EgButton', 'button-brand'),
  'input-control-body': {
    componentTag: 'EgInputControl',
    previewSlug: 'input-control-body',
    importCode: `import {
  EgInputControl,
  EgInputControlAccessory,
  EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
} from '@eds/mobile-components';`,
    customizeDefaults: { ...inputControlCustomizeDefaults },
    customizeControls: inputControlCustomizeControls,
    propRows: [
      {
        name: 'valueText',
        type: 'string',
        defaultValue: "''",
        description: '中间 placeholder 文案（非已输入内容）· 须 `showValueText`',
      },
      { name: 'showValueText', type: 'boolean', defaultValue: 'false', description: '展示中间 placeholder' },
      { name: 'showNavigation', type: 'boolean', defaultValue: 'true', description: '上一项 / 下一项' },
      { name: 'showTrailing', type: 'boolean', defaultValue: 'true', description: '右侧默认勾' },
      { name: 'trailing', type: 'ReactNode', defaultValue: 'undefined', description: '右侧插槽 · 覆盖默认勾' },
      { name: 'onPressPrevious', type: '() => void', defaultValue: 'undefined', description: '上一输入框' },
      { name: 'onPressNext', type: '() => void', defaultValue: 'undefined', description: '下一输入框' },
      { name: 'onPressDone', type: '() => void', defaultValue: 'undefined', description: '完成 · 默认勾' },
      { name: 'inputAccessoryViewID', type: 'string', defaultValue: 'undefined', description: 'iOS · 与 `EgInputControlAccessory` 配套' },
    ],
    propQueryKeys: ['valueText', 'showValueText', 'showNavigation', 'showTrailing'],
    buildUsageSnippet: (state) => {
      const valueText = String(state.valueText ?? '');
      return `<EgInputControl valueText="${valueText.replace(/"/g, '\\"')}" />`;
    },
  },
  'button-link': {
    componentTag: 'EgLink',
    previewSlug: 'button-link',
    importCode: `import { EgLink } from '@eds/mobile-components';`,
    customizeDefaults: { tone: 'brand', size: 'md', label: 'Link' },
    customizeControls: [
      {
        kind: 'select',
        key: 'tone',
        label: '色调',
        options: [...LINK_BUTTON_SHOWCASE_TONES],
      },
      { kind: 'select', key: 'size', label: '尺寸', options: [...SHOWCASE_LINK_SIZE_OPTIONS] },
      { kind: 'text', key: 'label', label: '文案' },
    ],
    propRows: [
      {
        name: 'tone',
        type: "'brand' | 'decor' | 'danger' | 'option' | 'subtle' | 'sameWhite'",
        defaultValue: "'brand'",
        description: '色调 · Showcase「标准」对应 subtle / option',
      },
      { name: 'size', type: "'lg' | 'md' | 'sm'", defaultValue: "'md'", description: '尺寸' },
      { name: 'label', type: 'string', defaultValue: 'undefined', description: '链接文案' },
    ],
    propQueryKeys: ['tone', 'size', 'label'],
    buildUsageSnippet: (state) => {
      const tone = String(state.tone ?? 'brand');
      const snippetTone = tone === 'option' ? 'subtle' : tone;
      return buildRnSelfClosingSnippet(
        'EgLink',
        { ...state, tone: snippetTone },
        { defaults: { tone: 'brand', size: 'md', label: 'Link' } },
      );
    },
  },
  'tag-body': egTagDoc('EgTag', 'tag-color'),
  'tag-color': egTagDoc('EgTag', 'tag-color'),
  'tag-color-alt': colorTagAltDoc('EgTagAlt', 'tag-color-alt'),
  'tag-system': systemTagDoc('EgSystemTag', 'tag-system'),
  'tag-system-alt': systemTagDoc('EgSystemTagAlt', 'tag-system-alt'),
  'menu-body': menuBodyDoc(),
  'dropdown-body': menuBodyDoc(),
  'dropdown-trigger': menuTriggerSceneDoc(),
  'dropdown-confirmation': menuConfirmationDoc(),
  'sheets-body': sheetsBodyDoc(),
  'verify-body': verifyBodyDoc(),
  'page-body': pageBodyDoc(),
  'page-pop-body': pagePopBodyDoc(),
  'page-shot-body': pageShotBodyDoc(),
  'split-page-body': splitPageBodyDoc(),
  'data-list-body': dataListBodyDoc(),
  'item-body': itemBodyDoc(),
  'keyboard-body': keyboardBodyDoc(),
  'tab-bar-body': tabBarBaseDoc(),
  'tab-bar-base': tabBarBaseDoc(),
  'tab-bar-cregis': cregisTabBarDoc(),
  'tab-bar-text': tabBarTextDoc(),
  'tab-bar-item': tabBarItemDoc(),
  'tab-tabs': egTabDoc(),
  'tab-block': egToggleDoc(),
  'tab-segmented-control': egSegmentedControlDoc(),
  'toggle-body': switchDoc('EgSwitch', 'toggle-switch'),
  'toggle-switch': switchDoc('EgSwitch', 'toggle-switch'),
  'toggle-checkbox': toggleMarkDoc('EgCheckbox', 'toggle-checkbox', 'checked', 'defaultChecked'),
  'toggle-radio': toggleMarkDoc('EgRadio', 'toggle-radio', 'checked', 'defaultChecked'),
  'toggle-decide': toggleMarkDoc('EgDecide', 'toggle-decide', 'decided', 'defaultDecided'),
  'button-combo-action': minimalDoc('EgComboActionButton', 'button-combo-action'),
  'button-combo-action-alt': minimalDoc('EgComboActionButtonAlt', 'button-combo-action-alt'),
  'button-icon-container': symbolActionDoc(),
  'button-glass': {
    componentTag: 'EgGlassCapsule',
    previewSlug: 'button-glass',
    importCode: `// iOS 26+：原生 Liquid Glass（GlassView）；Android / iOS ≤25：RN glass-box + EG_GLASS_BOX_CAPSULE
import { EgGlassCapsule } from '@eds/mobile-components';`,
    customizeDefaults: {
      kind: 'text',
      ...buttonGlassIconSizeCustomizeDefaults,
      size: 'md',
      label: '编辑',
      icon: 'eds-list-lattice-mobile',
      iconCount: '1',
      iconAlt: 'eds-add',
      iconThird: 'eds-more-ios',
      direction: 'horizontal',
      disabled: false,
      showAvatarSlot: false,
    },
    customizeControls: [
      {
        kind: 'select',
        key: 'kind',
        label: '类型',
        options: [
          { value: 'text', label: '文本胶囊' },
          { value: 'icon', label: '圆形图标' },
        ],
      },
      {
        kind: 'select',
        key: 'size',
        label: '尺寸',
        options: [...SHOWCASE_GLASS_TEXT_SIZE_OPTIONS],
        visibleWhen: (state) => state.kind === 'text' || state.kind === undefined,
      },
      ...buttonGlassIconSizeCustomizeControls,
      {
        kind: 'text',
        key: 'label',
        label: '文案',
        visibleWhen: (state) => state.kind === 'text' || state.kind === undefined,
      },
      {
        kind: 'select',
        key: 'iconCount',
        label: '数量',
        options: [
          { value: '1', label: '1' },
          { value: '2', label: '2 · 拆分' },
          { value: '2-merge', label: '2 · 合并' },
          { value: '3', label: '3 · 拆分' },
          { value: '3-merge', label: '3 · 合并' },
        ],
        visibleWhen: (state) => state.kind === 'icon',
      },
      {
        kind: 'select',
        key: 'direction',
        label: '方向',
        options: [
          { value: 'horizontal', label: '水平（竖屏顶栏）' },
          { value: 'vertical', label: '垂直（折叠屏侧边工具栏）' },
        ],
        visibleWhen: (state) => state.kind === 'icon' && String(state.iconCount ?? '1') !== '1',
      },
      {
        kind: 'text',
        key: 'icon',
        label: 'Symbol',
        visibleWhen: (state) => state.kind === 'icon',
      },
      {
        kind: 'text',
        key: 'iconAlt',
        label: 'Symbol 2',
        visibleWhen: (state) => {
          const count = String(state.iconCount ?? '1');
          return state.kind === 'icon' && count !== '1';
        },
      },
      {
        kind: 'text',
        key: 'iconThird',
        label: 'Symbol 3',
        visibleWhen: (state) => state.kind === 'icon' && String(state.iconCount ?? '1').startsWith('3'),
      },
      {
        kind: 'boolean',
        key: 'showAvatarSlot',
        label: '头像槽（EgAvatar lg）',
        visibleWhen: (state) => {
          if (state.kind === 'text' || state.kind === undefined) return true;
          if (state.kind !== 'icon') return false;
          const count = String(state.iconCount ?? '1');
          return count === '1' || count.endsWith('-merge');
        },
      },
      { kind: 'boolean', key: 'disabled', label: '禁用' },
    ],
    propRows: [
      {
        name: 'kind',
        type: "'text' | 'icon'",
        defaultValue: "'text'",
        description: '文本胶囊 / 圆形图标（业务只引 EgGlassCapsule；平台分流见 import 注释）',
      },
      { name: 'label', type: 'string', defaultValue: 'undefined', description: '文本按钮文案' },
      {
        name: 'size',
        type: "'lg' | 'md' | 'sm' | 'xs'",
        defaultValue: "'md'",
        description:
          'RN / iOS 26+ 原生：Pressable 边距同 token（文本同 EgButton；icon spacing-1 / 双 icon spacing-4）；勿在 GlassView 上叠 padding',
      },
      {
        name: 'avatarSlot',
        type: 'ReactNode',
        defaultValue: 'undefined',
        description: 'icon — count 1 替换 icon；count ≥ 2 替换末位（EgAvatar lg）',
      },
      { name: 'onPress', type: '() => void', defaultValue: 'undefined', description: '点击；合并胶囊时为第 1 段' },
      { name: 'onPressAlt', type: '() => void', defaultValue: 'undefined', description: '合并胶囊第 2 段点击 — 传入即按落点分段响应（整颗胶囊同一玻璃按压）' },
      { name: 'onPressThird', type: '() => void', defaultValue: 'undefined', description: '合并胶囊第 3 段点击（iconCount=3）' },
      { name: 'icon', type: 'string', defaultValue: 'undefined', description: '主 icon symbol' },
      {
        name: 'iconCount',
        type: '1 | 2 | 3',
        defaultValue: '1',
        description: 'Icon 数量（最大 3）· ≥2 为合并胶囊；拆分为多颗 iconCount=1 并排'
      },
      { name: 'iconAlt', type: 'string', defaultValue: 'undefined', description: '第 2 个 symbol（iconCount ≥ 2）' },
      { name: 'iconThird', type: 'string', defaultValue: 'undefined', description: '第 3 个 symbol（iconCount=3）' },
      {
        name: 'direction',
        type: "'horizontal' | 'vertical'",
        defaultValue: 'EDS 自动',
        description: '多 icon 排列 — 未传时由 EDS 判定：折叠屏横向侧边工具栏内（EgSplitPage / page-shot 侧栏或侧边安全区）垂直，其余水平；业务无需传',
      },
      { name: 'variant', type: "'regular' | 'prominent' | 'clear'", defaultValue: "'regular'", description: 'iOS GlassView 档位 · 默认 regular（对齐系统控件）；clear 偏亮/发白' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用' },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: [
      'kind',
      'sizeMode',
      'size',
      'customSize',
      'label',
      'avatarSlot',
      'icon',
      'iconCount',
      'iconAlt',
      'iconThird',
      'direction',
      'disabled',
    ],
    buildUsageSnippet: (state) => {
      const kind = String(state.kind ?? 'text');
      const customStyle =
        kind === 'icon' && state.sizeMode === 'custom'
          ? `\n  style={{ width: ${state.customSize ?? 44}, height: ${state.customSize ?? 44} }}`
          : '';
      if (kind === 'icon') {
        const count = String(state.iconCount ?? '1');
        const vertical = state.direction === 'vertical';
        if (count.endsWith('-merge')) {
          const n = count === '3-merge' ? 3 : 2;
          const middle = n === 3 ? `\n  iconAlt="${state.iconAlt ?? 'eds-add'}"` : '';
          const lastName = n === 3 ? `iconThird="${state.iconThird ?? 'eds-more-ios'}"` : `iconAlt="${state.iconAlt ?? 'eds-add'}"`;
          const last = state.showAvatarSlot ? '\n  avatarSlot={<EgAvatar size="lg" … />}' : `\n  ${lastName}`;
          return `// 合并胶囊 · 按落点分段响应
<EgGlassCapsule
  kind="icon"
  iconCount={${n}}
  icon="${state.icon ?? 'eds-list-lattice-mobile'}"${middle}${last}${vertical ? '\n  direction="vertical"' : ''}${customStyle}${state.disabled ? '\n  disabled' : ''}
  onPress={onFirst}
  onPressAlt={onSecond}${n === 3 ? '\n  onPressThird={onThird}' : ''}
/>`;
        }
        if (count === '2' || count === '3' || count === '2-split') {
          const icons = [
            state.icon ?? 'eds-list-lattice-mobile',
            state.iconAlt ?? 'eds-add',
            count === '3' ? state.iconThird ?? 'eds-more-ios' : undefined,
          ].filter((name) => String(name).trim() !== '');
          const rows = icons.map((name) =>
            buildRnSelfClosingSnippet(
              'EgGlassCapsule',
              { kind: 'icon', icon: name, iconCount: 1, disabled: state.disabled },
              { defaults: { kind: 'icon', icon: 'eds-list-lattice-mobile', iconCount: 1 } },
            ),
          );
          return `// ${count} 颗独立玻璃圆钮（split）\n${rows.join('\n')}`;
        }
        const iconSnippet = buildRnSelfClosingSnippet('EgGlassCapsule', state, {
          defaults: { kind: 'icon', icon: 'eds-list-lattice-mobile', iconCount: 1 },
          omitKeys: ['iconCount', 'iconAlt', 'iconThird', 'showAvatarSlot', 'sizeMode', 'customSize'],
        });
        return customStyle ? iconSnippet.replace(' />', `${customStyle}\n/>`) : iconSnippet;
      }
      const textSnippet = buildRnSelfClosingSnippet('EgGlassCapsule', state, {
        defaults: { kind: 'text', size: 'md', label: '编辑' },
        omitKeys: ['sizeMode', 'customSize'],
      });
      return customStyle ? textSnippet.replace(' />', `${customStyle}\n/>`) : textSnippet;
    },
  },
  'tab-bar-nav-bar': {
    componentTag: 'EgNavBar',
    previewSlug: 'tab-bar-nav-bar',
    importCode: `// iOS 26+：<Stack.Screen options={egNavBarNativeStackOptions({ title })} />
import { egNavBarNativeStackOptions } from '@eds/mobile-components';
// Android / iOS ≤25：RN
import { EgNavBar, useEgNavBarScroll } from '@eds/mobile-components';`,
    customizeDefaults: {
      title: '标题',
      showLeft: true,
      showTitle: true,
      showRight: true,
      rightIconCount: 1,
      background: 'auto',
      scrollEdgeEffect: 'follow',
      statusBarZone: true,
    },
    customizeControls: [
      { kind: 'boolean', key: 'showLeft', label: '左侧（返回）' },
      { kind: 'boolean', key: 'showTitle', label: '标题' },
      {
        kind: 'text',
        key: 'title',
        label: '标题文案（隐藏时 iOS 26+ 仍须非空 · VoiceOver）',
      },
      { kind: 'boolean', key: 'showRight', label: '右侧' },
      {
        kind: 'select',
        key: 'rightIconCount',
        label: '右侧数量',
        options: [
          { value: '1', label: '1' },
          { value: '2', label: '2 拆分' },
        ],
        visibleWhen: (state) => state.showRight !== false,
      },
      {
        kind: 'select',
        key: 'background',
        label: '背景',
        options: [
          { value: 'auto', label: '自动（滚动显现）' },
          { value: 'visible', label: '显示' },
          { value: 'hidden', label: '隐藏' },
        ],
      },
      {
        kind: 'select',
        key: 'scrollEdgeEffect',
        label: 'iOS 26+ scroll edge（全屏演示生效）',
        options: [{ value: 'follow', label: '跟随背景' }, ...SCROLL_EDGE_EFFECT_OPTIONS],
      },
      { kind: 'boolean', key: 'statusBarZone', label: '状态栏区（safeArea.top）' },
    ],
    propRows: [
      {
        name: 'title',
        type: 'string',
        defaultValue: 'undefined',
        description:
          '中间标题 · 17 / 600。iOS 26+ 系统栏不可为空串；showTitle: false 时 EDS 透明隐藏，scroll edge 仍生效',
      },
      {
        name: 'left',
        type: 'EgNavBarAction',
        defaultValue: "{ icon: 'eds-arrow-left-ios' }",
        description: '左侧 icon 胶囊（EgGlassCapsule）',
      },
      { name: 'right', type: 'EgNavBarAction', defaultValue: 'undefined', description: '右侧；iconCount=2 默认两颗独立玻璃钮（split），combined 为单胶囊' },
      { name: 'showLeft', type: 'boolean', defaultValue: 'true', description: '显示左侧' },
      {
        name: 'showTitle',
        type: 'boolean',
        defaultValue: 'true',
        description: '标题可见性；false 时不删 title（iOS 26+ scroll edge 依赖非空 title）',
      },
      { name: 'showRight', type: 'boolean', defaultValue: 'true', description: '显示右侧' },
      {
        name: 'background',
        type: "'auto' | 'visible' | 'hidden'",
        defaultValue: "'auto'",
        description:
          'RN ScrollEdgeEffect 背景（与底栏同栈，不叠 BlurGlass）；auto = 内容滚入栏下才显现',
      },
      {
        name: 'scrollEdgeEffect',
        type: "'automatic' | 'hard' | 'soft' | 'hidden'",
        defaultValue: 'undefined',
        description: 'iOS 26+ 系统栏 scroll edge · soft 透明渐变模糊（页面顶栏缺省）· hard 更不透明 + 底线（Sheet overlay）· hidden 无 · automatic 交系统；缺省按 background 映射（auto→静止 hidden · 滚入栏下 soft · visible→soft · hidden→hidden · useEgNavBarScroll 驱动）。egNavBarNativeStackOptions 同名；expo-router 另传 scrollEdgeActive',
      },
      {
        name: 'scrollOffset',
        type: 'SharedValue<number>',
        defaultValue: 'undefined',
        description: 'auto 背景驱动 — useEgNavBarScroll().scrollOffset',
      },
      { name: 'contentUnder', type: 'boolean', defaultValue: 'false', description: 'auto 且无 scrollOffset 时手动告知栏下有内容' },
      { name: 'topInset', type: 'number', defaultValue: 'safeArea.top', description: '状态栏区高度（不写死 20）' },
      {
        name: 'manageStatusBar',
        type: 'boolean',
        defaultValue: 'true',
        description: '透明沉浸 StatusBar（修复 Android 状态栏一片黑）',
      },
      { name: 'mode', type: "'light' | 'dark'", defaultValue: "'light'", description: '主题' },
    ],
    propQueryKeys: [
      'title',
      'showLeft',
      'showTitle',
      'showRight',
      'rightIconCount',
      'background',
      'scrollEdgeEffect',
      'statusBarZone',
    ],
    buildUsageSnippet: (state) =>
      buildRnSelfClosingSnippet(
        'EgNavBar',
        {
          title: state.title,
          showLeft: state.showLeft,
          showTitle: state.showTitle,
          showRight: state.showRight,
          background: state.background,
          scrollEdgeEffect: state.scrollEdgeEffect === 'follow' ? undefined : state.scrollEdgeEffect,
        },
        { defaults: { title: '标题', showLeft: true, showTitle: true, showRight: true, background: 'auto' } },
      ),
  },
  'input-combo-input-group': minimalDoc('EgInputGroup', 'input-combo-input-group'),
  'input-combo-text-input': minimalDoc('EgComboTextInput', 'input-combo-text-input'),
  'input-combo-textarea-input': minimalDoc('EgComboTextareaInput', 'input-combo-textarea-input'),
  'feedback-message': messageDoc(),
  'feedback-status-card': statusCardDoc(),
  'feedback-toast': toastDoc(),
  divider: dividerDoc(),
  'divider-end': dividerEndDoc(),
  popovers: popoversDoc(),
  'glass-eg': egGlassShowcaseDoc(),
  'glass-scroll-edge': egScrollEdgeShowcaseDoc(),
  'avatar-body': avatarBodyDoc(),
  'symbol-body': symbolBodyDoc(),
  'avatar-preset-0': avatarPreset0Doc(),
  'avatar-preset-1': avatarPreset1Doc(),
};

/** 旧 slug 深链 → 统一 EgButton 文档（默认 tone 对齐原场景）。 */
const BUTTON_LEGACY_DOC_TONE: Record<string, ButtonShowcaseTone> = {
  'button-brand': 'brand',
  'button-decor': 'decor',
  'button-danger': 'danger',
  'button-option': 'option',
};

function resolveButtonLegacyDoc(slug: string): RnDocConfig | null {
  const tone = BUTTON_LEGACY_DOC_TONE[slug];
  const base = rnDocBySlug['button-body'];
  if (!tone || !base) {
    return null;
  }
  return {
    ...base,
    componentTag: buttonShowcaseExportForTone(tone),
    customizeDefaults: { ...base.customizeDefaults, tone },
  };
}

export function resolveRnDocConfig(slug: string, exportName?: string): RnDocConfig | null {
  const legacyButton = resolveButtonLegacyDoc(slug);
  if (legacyButton) {
    return legacyButton;
  }

  if (rnDocBySlug[slug]) {
    return rnDocBySlug[slug];
  }

  const baseSlug = familyBodyPreviewSlug[slug];
  if (baseSlug && rnDocBySlug[baseSlug]) {
    return rnDocBySlug[baseSlug];
  }

  if (exportName) {
    const byComponentTag = Object.values(rnDocBySlug).find(
      (config) => config.componentTag === exportName,
    );
    if (byComponentTag) {
      return byComponentTag;
    }
    return minimalDoc(exportName, slug);
  }

  if (slug.endsWith('-body')) {
    return familyDoc(slug.slice(0, -'-body'.length));
  }

  return null;
}
