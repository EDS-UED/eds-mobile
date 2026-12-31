import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { ThemeMode } from '../../theme/index.js';
import type {
  EgNavBarAction,
  EgNavBarScrollEdgeEffect,
  EgNavBarTitleAlign,
} from '../tab-bar/nav-bar/EgNavBar.types.js';

export type { EgNavBarAction };

/**
 * 档位 · small 28% / medium 50% 屏高；
 * `adaptive` = 顶栏 + 内容高度（上限同 large）；
 * large = 屏高 − safe area top − `motion-offset-sheets-top`（spacing-0 · 紧贴系统条底）。
 */
export type EgSheetsDetent = 'small' | 'medium' | 'large' | 'adaptive';

/** 留白补偿 · spacing 语义键（值为对应 px，如 `spacing-3` = 12）。 */
export type EgSheetsActionsBlankCompensation =
  | 'spacing-1'
  | 'spacing-2'
  | 'spacing-3'
  | 'spacing-4'
  | 'spacing-5'
  | 'spacing-6'
  | 'spacing-8'
  | 'spacing-10'
  | 'spacing-12'
  | 'spacing-14'
  | 'spacing-16';

/**
 * 已有 `EgSheets` 呈现时再呈现的 `EgSheets` 为下级 Sheet：不另叠遮罩，
 * 上级整张隐藏、下级整张显示（Recipe sheets-page）；下级收起即反向回到上级。
 */
export type EgSheetsProps = {
  visible: boolean;
  /** 收起动画结束后回调（关闭按钮 / 遮罩 / 下拉 / 系统返回 / 外部 `visible=false`）。 */
  onDismiss: () => void;
  /**
   * 可停靠档位，按高度升序去重；默认 `['medium', 'large']`（小档需显式开启）。
   * 叠在已有 Sheet 之上呈现（下级 Sheet）时默认 `['adaptive']`。
   */
  detents?: readonly EgSheetsDetent[];
  /** 打开时档位；默认 `'medium'`（不在 detents 内则取 `detents[0]`）。 */
  initialDetent?: EgSheetsDetent;
  /** 受控档位 · 变化时以 sheets-detent 弹簧吸附；拖拽落位经 `onDetentChange` 回传。 */
  detent?: EgSheetsDetent;
  onDetentChange?: (detent: EgSheetsDetent) => void;
  /** 顶部 EgNavBar 标题。 */
  title?: string;
  /** 顶栏自定义标题区（如滚动折叠摘要）· `showTitle` 时替代 `title` 文本。 */
  titleContent?: ReactNode;
  /** `titleContent` 相对整栏几何居中（叠层）· 不改变 `titleAlign` 左右槽位。 */
  titleContentCenter?: boolean;
  showTitle?: boolean;
  /** 标题布局 · 默认 `leading`（Sheet 常规）。 */
  titleAlign?: EgNavBarTitleAlign;
  /**
   * 顶部左侧按钮 · EDS 锁定为返回（`eds-arrow-left-ios`），业务侧禁止修改 / 替换，仅可显隐。
   * 默认隐藏；下级 Sheet 默认显示。
   */
  showLeft?: boolean;
  /** 左侧返回按钮点击回调（按钮样式与图标不可定制）；下级 Sheet 缺省为收起自身、回到上级。 */
  onBack?: () => void;
  /** 显示顶栏右侧操作；默认 `true`。 */
  showRight?: boolean;
  /**
   * 覆盖顶栏右侧 `EgNavBar` 操作（如编辑态 `kind: 'text'`「保存」）。
   * 缺省为关闭（`eds-close` · 点击收起 Sheet）。
   * 未指定 `size` 时默认 `md`。
   */
  rightAction?: EgNavBarAction;
  /** 遮罩点击 / 下拉 / 系统返回可收起；关闭按钮不受影响。 */
  dismissible?: boolean;
  /**
   * 顶部拖拽指示条（iOS Sheet grabber）；默认 `false`。
   * 叠在卡片顶缘，不改变 NavBar 顶边距与 `contentTopInset`。
   */
  showDragIndicator?: boolean;
  /**
   * 内容滚入顶栏下时的 scroll edge 样式；默认 `soft`。静止一律 `hidden`。
   * iOS 26+ 系统 Scroll Edge · iOS 26 以下遮罩浅 · Android 遮罩深；`automatic` 按 Sheet 解析为 `hard`。
   */
  scrollEdgeEffect?: EgNavBarScrollEdgeEffect;
  mode?: ThemeMode;
  /** 内容插槽 ScrollView 的 contentContainerStyle（默认左右 spacing-5 · 底部 spacing-10）。 */
  contentStyle?: StyleProp<ViewStyle>;
  /**
   * 内容插槽 · 渲染于顶栏下方的滚动区；最高档可滚动，`adaptive` 档按其高度定档。
   *
   * **展开更多（Showcase `content: 'expand'`）**
   * - 档位：`detents` 含 `adaptive` + `large`（或 `expand()` 临时补 large）。
   * - 容器：`useEgSheets().expand()` → lg（EdsSemanticAnima `sheets`）；`detent` / `onDetentChange` 受控可选。
   * - 内容：`EgEdsAnimaDeformSwap`（deform 元素）· `from` 摘要 + `to` 展开；
   *   `active={egSheetsExpandContentActive(detent)}` 或 `detent === 'large'`；
   *   `flowMeasure="active"` 让 lg 下展开内容可滚动；离开 adaptive 后冻结自适应测高，下拉仍可落回 adaptive。
   * - 滚动：溢出时顶底系统橡皮筋；滚到顶并松手后，再下拉拖整张 Sheet。
   *
   * **Stack（Showcase `content: 'stack'`）**
   * - 根页仍走本插槽；插槽内 `useEgSheets().pushPage()` 推进下一页，可连续多层。
   * - 顶栏返回 / 左缘侧滑回到上一页；动效 Semantic `page` / Recipe `page-back`。
   * - 与跨壳下级 EgSheets（Recipe sheets-page）独立。
   */
  children?: ReactNode;
  /**
   * 底部 action 插槽 · 始终贴当前档位可视底边（左右 / 底距卡片边 spacing-5 · 顶 0）。
   * 缺省为一个通栏 `EgBrandButton`「确认」（点击收起）；传入即整块替换，按钮数量 / 样式 / 组合由业务自定义。
   */
  actions?: ReactNode;
  /** 显示底部 action 插槽；默认 `true`。 */
  showActions?: boolean;
  /**
   * 留白补偿 · `showActions` 且档位含 `adaptive` 时，从自适应 Sheet 高度扣减对应 spacing（px）。
   * 未传则保持既有高度算法。
   */
  actionsBlankCompensation?: EgSheetsActionsBlankCompensation;
  /**
   * 贴边 · 默认 `false`（浮动 inset）。
   * `true` 时各档位左右及底外边距均为 0（`motion-offset-sheets-inset` 不参与布局）。
   */
  flushToEdges?: boolean;
  testID?: string;
};
