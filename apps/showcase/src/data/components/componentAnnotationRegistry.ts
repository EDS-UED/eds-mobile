import type { ShowcaseComponentAnnotationDoc } from './componentAnnotationTypes';
import { assembleComponentAnnotationDoc } from './componentAnnotationAssemble';

/** 按 slug 完整覆盖 — 须遵守：样式/布局/动效只写该 slug 对应组件本体。 */
export const componentAnnotationBySlug: Record<string, ShowcaseComponentAnnotationDoc> = {
  'page-body': assembleComponentAnnotationDoc(
    {
      style: ['`EgPage` 滚动容器默认底 `box-page`；`style` / `backgroundColor` 可覆盖。'],
      layout: [
        '水平内边距 `spacing-5`（20px）',
        '底部内边距 `spacing-10`（40px）',
        '顶部 `contentPaddingTop`（Customize xs–2xl，默认 lg 12px）',
        '`contentContainerStyle` 最后合并覆盖',
      ],
      platform: [
        'iOS 26+ 常与系统 `UINavigationBar` 叠用：`contentInsetAdjustmentBehavior="automatic"`',
        'Scroll edge 静止 hidden · 滚入 soft 由页面栈/栏联动（非 EgPage 绘制）',
      ],
      motion: [
        'Customize · `egPageScreenOptions`（`EgEdsAnimaPage`）`direction` / `dragDismiss` · 语义 `EdsSemanticAnima(\'page\')`',
      ],
      other: ['预览卡片直达全栈演示浮层（`createEgPageNavigator` + `egPageScreenOptions`）'],
    },
    true,
  ),
  'page-pop-body': assembleComponentAnnotationDoc(
    {
      style: ['`EgPagePop` 滚动容器默认底 `box-page`；页内契约与 `EgPage` 相同。'],
      layout: [
        '水平内边距 `spacing-5`（20px）',
        '底部内边距 `spacing-10`（40px）',
        '栈须 `createEgPagePopNavigator` + `egPagePopScreenOptions`',
      ],
      platform: ['全平台 RN `@react-navigation/stack`；不用 iOS 26+ native-stack `slide_from_bottom`。'],
      motion: ['`EdsSemanticAnima(\'page-pop\')` · 整页自屏底升起落位，顶圆角随行程收平，下层后退并压暗；离场沿原路落回屏底。'],
      other: ['预览卡片直达全栈演示浮层（`createEgPagePopNavigator` + `egPagePopScreenOptions`）'],
    },
    true,
  ),
  'page-shot-body': assembleComponentAnnotationDoc(
    {
      style: ['`EgPageShot` 全屏弹层区背景 `box-page`（与页内 Scroll 色一致）。'],
      layout: ['全屏 Modal/Stack 宿主；内页内容仍用 EgPage 边距 props。'],
      motion: ['`EdsSemanticAnima(\'page-shot\')`：自触发元素 frame 展开/收回。'],
      platform: [
        'iOS 26+ 弹层内 `ScreenStack` 系统栏返回/关闭',
        'Android · iOS ≤25：RN Modal + `EgNavBar`',
      ],
      other: ['`EgPageShotTrigger` 负责触发元素与初始 frame'],
    },
    true,
  ),
  'split-page-body': assembleComponentAnnotationDoc(
    {
      style: [
        '并排：辅视图 `box-page-card` · 主视图 `box-page`；单列 `box-page`。背景定义在栏上，非页面级。',
        '可选分割线 `stroke-divider-deep` · 线宽同 EgDivider。',
      ],
      layout: [
        '断点按容器宽高：≥ 840 且横向并排，Compact / Medium 单列。',
        '辅视图宽度：标准档 320–440 取 360 且 ≤ 可用宽 40%；50% 档平分（Duo 半折叠）。主视图 < 400 时回落单列。',
        '左右安全区（系统侧栏 Tab / 工具条 / 摄像头）由贴边栏 padding 让位、背景铺满；上下经 ctx.contentInsets 交给栏内滚动。',
      ],
      motion: ['单列 / 并排切换无过渡动效（随系统折叠 / 旋转即时重排）；栏内页面切换由外层 EgPage 导航负责。'],
      platform: ['双端 RN 同实现（onLayout 测量 + safe area）；iOS 26+ 系统侧栏 Tab 位置由 safe area 自动反映。'],
      other: [
        '导航放在 EgSplitPage 外层；单列时 `singlePane` 受控切换主视图 / 辅视图，两栏保持挂载。',
        'Showcase「预览」→ split-page-demo 真实全屏（当前设备宽高 + 安全区）；下方为模拟设备缩放图。',
      ],
    },
    true,
  ),
  'glass-scroll-edge': assembleComponentAnnotationDoc(
    {
      style: ['`EgScrollEdgeEffect` 材质 `glass-mask-box` · soft/hard/automatic 不透明度与 blur token。'],
      layout: ['单层贴顶/底/侧；宽随父；高度由组件按栏/Sheet 占位测算。'],
      motion: ['随列表 scroll offset 淡入；无 press recipe。'],
      platform: ['双端 RN 同实现；iOS 26+ 页面栈可选用系统 scroll edge 同名语义。'],
      other: ['Showcase「全屏演示」→ scroll-edge-demo'],
    },
    true,
  ),
  'glass-eg': assembleComponentAnnotationDoc(
    {
      style: ['`EdsGlassView` / `EgGlass` blur + liquid tint · 高光/描边 `glass.surface`。'],
      layout: ['圆角 `smoothRadius` · 内容区 padding 由 props `style` 传入。'],
      motion: ['可点宿主包一层时 `glass-press` / `glass-shimmer`。'],
      platform: [
        'iOS 26+ 液态盒 `GlassView`（button / menu / tabbar / gray）；Mask 底线由系统 scroll edge，RN 不绘 module 线。',
        'sheets · mask 各端 RN 同栈。',
        'Android / iOS ≤25 expo-blur + token。',
      ],
    },
    true,
  ),
  'button-glass': assembleComponentAnnotationDoc(
    {
      style: ['`EgGlassCapsule` liquid preset · 文案 `typography-body-medium` · `text-base-primary`。'],
      layout: ['高度 `button-*` · 水平 `spacing-4` · `radius-full`。'],
      motion: ['`EdsSemanticAnima(\'press\')` · `glass-press` / `glass-shimmer`。'],
      platform: ['iOS 26+ `EgGlassCapsuleNative`；其余 `EgGlassCapsuleRn`。'],
    },
    true,
  ),
  'menu-body': assembleComponentAnnotationDoc(
    {
      style: ['菜单行 `typography-body-medium` · 危险/禁用色走 semantic。'],
      layout: ['行高 `input-md` 对齐 · 行内 `spacing-4` · 分组间距 `spacing-6`。'],
      motion: ['`EdsSemanticAnima(\'menu\')` 出现/消失。'],
      platform: ['iOS 26+ 系统 Menu；其余 RN 浮层（锚点由触发器组件提供）。'],
    },
    true,
  ),
  'sheets-body': assembleComponentAnnotationDoc(
    {
      style: ['面板底 `material-card-shallow` · 标题/把手 `text-base-primary`。'],
      layout: ['档位高度 token · 内容左右 `spacing-5` · actions 贴底。'],
      motion: ['`EdsSemanticAnima(\'slide\')` · 拖拽关闭。'],
      platform: ['顶栏 scroll edge：`EgScrollEdgeEffect` hard（automatic 档解析）'],
    },
    true,
  ),
  'verify-body': assembleComponentAnnotationDoc(
    {
      style: ['环点阵 `status-disable-brand` / 成功 `status-success-mild` · 错误 `status-danger`。'],
      layout: ['符号区 104 · 内圈 91 · 图标 42 · 输入 `input-xl`。'],
      motion: ['`EgVerifyRingDots` 追光 · `EgDoneTick` 成功描边动画。'],
      other: [
        '详情「预览」→ 窗口浮层全屏演示 · 业务同款 `EgVerifyPage` + `egVerifyScreenOptions`（`EgPagePop` · `motion-page-pop`）· 禁滚动 · 顶距 % 由 `EgVerify` 自算 · 页脚装饰确定。',
      ],
    },
    true,
  ),
  'item-body': assembleComponentAnnotationDoc(
    {
      style: ['主文案 `typography-body-medium` · 值 `body-small` · `text-base-secondary`。'],
      layout: ['`EgItemGroup` 内边距 `spacing-1` · 行 `spacing-4` · 圆角 `radius-lg`。'],
      motion: ['可点行 `EdsSemanticAnima(\'press\')`。'],
    },
    true,
  ),
  'keyboard-body': assembleComponentAnnotationDoc(
    {
      style: ['数字键 `typography-headline` · `text-base-primary` · 底 `material-card-shallow`。'],
      layout: ['三列键 · 行高 `input-xl` · 左右 `spacing-5` · 主按钮 `EgButton` brand `xl`。'],
      motion: ['键 `EdsSemanticAnima(\'press\')`。'],
      other: ['详情「预览」→ `keyboard-demo` · 金额在上 · `EgKeyBoard` 贴底。'],
    },
    true,
  ),
  'data-list-body': assembleComponentAnnotationDoc(
    {
      style: ['行主/副字 `typography-body-medium` / `body-small`。'],
      layout: ['行 `spacing-4` · DL-bleed 水平 token。'],
      motion: ['可点行 `EdsSemanticAnima(\'press\')`。'],
    },
    true,
  ),
  'symbol-body': assembleComponentAnnotationDoc(
    {
      style: ['`EgSymbol`：`name` → Icon/Crypto SVG · `color` + `mode`。'],
      layout: ['正方 `symbol-xs` … `symbol-xl`（`size` prop）。'],
    },
    true,
  ),
  'button-body': assembleComponentAnnotationDoc(
    {
      style: ['`EgButton` 场景 preset（Brand/Primary 等）底色与字色 token。'],
      layout: ['高度 `button-*` · 内边距 `spacing-5` / 图标 `spacing-1`。'],
      motion: ['`EdsSemanticAnima(\'press\')`。'],
    },
    true,
  ),
  'input-body': assembleComponentAnnotationDoc(
    {
      style: ['字 `typography-body-medium` · 描边 `stroke-input` · focus `event-focus-brand`。'],
      layout: ['高度 `input-*` · 左右 `spacing-4` · `spacing-5`。'],
      motion: ['focus `event-focus`。'],
    },
    true,
  ),
  'search-body': assembleComponentAnnotationDoc(
    {
      style: ['底 `material-card-shallow` · 占位/输入字色同 Input。'],
      layout: ['高 `input-md` · 圆角 `radius-lg` + smooth · 搜索图标槽。'],
      other: ['预览区上：Customize 态 `EgSearch`；下：「打开交互」→ `search-demo` 底栏 + 键盘位移动效。'],
    },
    true,
  ),
  'textarea-body': assembleComponentAnnotationDoc(
    {
      style: ['多行 `typography-body-medium` · 描边/占位同 Input。'],
      layout: ['最小高度高档 `input-*` · 内边距 `spacing-4`。'],
    },
    true,
  ),
  'input-control-body': assembleComponentAnnotationDoc(
    {
      style: [
        '条体 · `EgGlass` `glass-box` · `fill` · `deep` · `shallow` · `interactive` · `pressLightTier` / `pressScaleTier`',
        '中间文案 · Footnote 13 / 400 · `text-base-primary` × 40%',
        '圆钮 · `EgSymbolAction` `plain` · `symbol-md`（22px）',
      ],
      layout: [
        '默认外边距同 Search · 贴键盘左右 `spacing-3` · 距键盘 `spacing-3`',
        '行内四向 `spacing-1`（4px）· flex `gap` 0 · 圆钮 `capsule-md`',
      ],
      motion: ['贴键盘 · `EdsSemanticAnima(\'offset\')` · 与 Search 演示一致'],
    },
    true,
  ),
  'link-body': assembleComponentAnnotationDoc(
    {
      style: ['`EgLink` 字 `text-brand` · `typography-body-medium` · 无底。'],
      layout: ['行内宽随文案。'],
      motion: ['`EdsSemanticAnima(\'press\')`。'],
    },
    true,
  ),
  'glass-button-body': assembleComponentAnnotationDoc(
    {
      style: ['液态玻璃 Capsule preset · 字 `typography-body-medium`。'],
      layout: ['`button-*` 高 · `radius-full`。'],
      motion: ['`EdsSemanticAnima(\'press\')` + glass recipe。'],
      platform: ['iOS 26+ Native · 其余 RN。'],
    },
    true,
  ),
  'symbol-button-body': assembleComponentAnnotationDoc(
    {
      style: ['图标色 `text-base-primary` · 底 `material-card-shallow`。'],
      layout: ['正方 `button-md` · 图标居中 `symbol-md`。'],
      motion: ['`EdsSemanticAnima(\'press\')`。'],
    },
    true,
  ),
  'tab-bar-text': assembleComponentAnnotationDoc(
    {
      style: ['项字 `typography-body-small-heavy` · 选中 `text-face-primary`。'],
      layout: ['栏高 token · 项间距 `spacing-4`（纯文本项无 icon 槽）。'],
      motion: ['点按 `EdsSemanticAnima(\'press\')`。'],
    },
    true,
  ),
  'tab-block': assembleComponentAnnotationDoc(
    {
      style: ['`EgToggle` 胶囊项字 `typography-body-medium` · 红点语义色。'],
      layout: ['横滚 `radius-full` · 正文 `spacing-4` 顶距。'],
      motion: ['切换 `EdsSemanticAnima(\'layout-content\')`。'],
    },
    true,
  ),
};