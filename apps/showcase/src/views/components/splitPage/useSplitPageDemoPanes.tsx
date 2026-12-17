import {
  EgItem,
  EgItemGroup,
  getThemeColors,
  type EgSplitPageNavBarActionPlacement,
  type EgSplitPageNavBarSlot,
  type EgSplitPageNavBarTitleAlign,
  type EgSplitPageNavBarTitleSize,
  type EgSplitPageTabBar,
  type EgTabBarNativeTabSpec,
  type EgSplitPagePane,
  type EgSplitPagePaneContext,
  type ThemeMode,
} from '@eds/mobile-components';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { ShowcaseSansText } from '@/components/ShowcaseSansText';
import { edsSpacing } from '@/views/shared/resolveEdsTheme';
import { showcaseTheme } from '@/views/shared/showcaseTheme';
import type { SplitPageDemoNavBarMode } from '@/data/components/splitPageCustomizeModel';

const DEMO_ITEMS = [
  { id: 'inbox', label: '收件箱', value: '12' },
  { id: 'flagged', label: '已标记', value: '3' },
  { id: 'drafts', label: '草稿', value: '1' },
  { id: 'sent', label: '已发送', value: '86' },
  { id: 'archive', label: '归档', value: '208' },
  { id: 'trash', label: '废纸篓', value: '17' },
  { id: 'junk', label: '垃圾邮件', value: '4' },
  { id: 'work', label: '工作', value: '35' },
  { id: 'family', label: '家人', value: '9' },
  { id: 'travel', label: '旅行', value: '22' },
  { id: 'receipts', label: '收据', value: '41' },
  { id: 'newsletter', label: '订阅', value: '130' },
];

const DEMO_PARAGRAPHS = [
  '主视图展示辅视图选中项的内容。分栏时两栏同屏、各自独立滚动；单列时点辅视图行进入主视图。',
  '顶栏固定在各栏顶部，内容滚入栏下时显现 scroll edge 背景。',
  '横向时，返回 / 关闭恒在侧边工具栏；其他按钮默认在工具栏，也可放栏内顶栏左 / 中 / 右；TabBar 恒在工具栏。',
  '主背景贯穿全屏，包含侧边控制栏底部；主视图背景默认关闭，辅视图背景默认开启。',
  '辅视图宽度：标准档按 240–440 区间取理想宽且不超过可用宽 36%（Duo 内屏横向约 312）；50% 档两栏平分；半折时以折痕为中线对称。',
  '折叠 / 展开切换时两栏保持挂载，滚动位置与选中态不丢失。',
];

const DEMO_TABS = [
  { key: 'index', label: '首页', symbolName: 'eds-index', sf: { default: 'house', selected: 'house.fill' } },
  { key: 'wallet', label: '钱包', symbolName: 'eds-wallet', sf: { default: 'wallet.bifold', selected: 'wallet.bifold.fill' } },
  { key: 'bill', label: '账单', symbolName: 'eds-bill', sf: { default: 'doc.text', selected: 'doc.text.fill' } },
  {
    key: 'circulation',
    label: '流转',
    symbolName: 'eds-circulation',
    sf: { default: 'arrow.triangle.2.circlepath', selected: 'arrow.triangle.2.circlepath' },
  },
];

/** iOS 26+ 全屏预览 — 系统 Tab 宿主（`EgTabBarNativeView`）。 */
export const SPLIT_PAGE_DEMO_NATIVE_TABS: EgTabBarNativeTabSpec[] = DEMO_TABS.map((tab) => ({
  routeName: tab.key,
  label: tab.label,
  icon: { sf: tab.sf, md: 'crop_square' },
}));

type UseSplitPageDemoPanesOptions = {
  mode: ThemeMode;
  /** 辅视图顶栏 EgNavBar — 不常驻 / 常驻 / 隐藏。 */
  auxiliaryNavBar?: SplitPageDemoNavBarMode;
  /** 主视图顶栏 EgNavBar — 不常驻 / 常驻 / 隐藏。 */
  primaryNavBar?: SplitPageDemoNavBarMode;
  titleAlign?: EgSplitPageNavBarTitleAlign;
  auxiliaryTitleSize?: EgSplitPageNavBarTitleSize;
  primaryTitleSize?: EgSplitPageNavBarTitleSize;
  /** 「更多」按钮位置。 */
  actionPlacement?: EgSplitPageNavBarActionPlacement;
  /** 全屏预览 — 辅视图「关闭」。 */
  onClose?: () => void;
};

/** 栏滚动容器 — 挂 `ctx.scroll` 驱动本栏顶栏，`ctx.contentInsets.top` 已含顶栏占位。 */
function DemoScroll({ context, children }: { context: EgSplitPagePaneContext; children: ReactNode }) {
  return (
    <ScrollView
      style={styles.scroll}
      nestedScrollEnabled
      contentContainerStyle={[
        styles.paneBody,
        {
          paddingTop: context.contentInsets.top + edsSpacing('spacing-2'),
          paddingBottom: context.contentInsets.bottom + edsSpacing('spacing-10'),
        },
      ]}
      {...context.scroll}
    >
      {children}
    </ScrollView>
  );
}

/** EgSplitPage 演示内容 — 缩放预览与全屏预览共用；顶栏 / 控制栏由 EgSplitPage 统一渲染。 */
export function useSplitPageDemoPanes({
  mode,
  auxiliaryNavBar = 'pinned',
  primaryNavBar = 'auto',
  titleAlign = 'leading',
  auxiliaryTitleSize = 'title',
  primaryTitleSize = 'display',
  actionPlacement = 'toolbar',
  onClose,
}: UseSplitPageDemoPanesOptions) {
  const colors = getThemeColors(mode);
  const [selectedId, setSelectedId] = useState(DEMO_ITEMS[0].id);
  const [singlePane, setSinglePane] = useState<EgSplitPagePane>('auxiliary');
  const [tabIndex, setTabIndex] = useState(0);
  const selected = DEMO_ITEMS.find((item) => item.id === selectedId) ?? DEMO_ITEMS[0];
  const textSecondary = colors['text-base-secondary'] as string;
  const tabLabel = DEMO_TABS[tabIndex]?.label ?? DEMO_TABS[0].label;

  const tabBar: EgSplitPageTabBar = {
    items: DEMO_TABS.map((tab) => ({
      key: tab.key,
      label: tab.label,
      symbolName: tab.symbolName,
      symbolNameSelected: `${tab.symbolName}-fill`,
    })),
    selectedIndex: tabIndex,
    onSelectedIndexChange: setTabIndex,
  };

  const auxiliaryNavBarSlot: EgSplitPageNavBarSlot = auxiliaryNavBar !== 'hidden'
    ? {
        title: `辅视图 · ${tabLabel}`,
        titleAlign,
        titleSize: auxiliaryTitleSize,
        pinned: auxiliaryNavBar === 'pinned',
        close: onClose ? { onPress: onClose } : undefined,
      }
    : null;

  const primaryNavBarSlot: EgSplitPageNavBarSlot = primaryNavBar !== 'hidden'
    ? (context) => ({
        title: `主视图 · ${selected.label}`,
        titleAlign,
        titleSize: primaryTitleSize,
        pinned: primaryNavBar === 'auto' ? undefined : primaryNavBar === 'pinned',
        back:
          context.mode === 'single'
            ? { accessibilityLabel: '返回辅视图', onPress: () => setSinglePane('auxiliary') }
            : undefined,
        actions: [{ kind: 'icon', icon: 'eds-more-ios', accessibilityLabel: '更多', placement: actionPlacement }],
      })
    : null;

  const renderAuxiliary = (context: EgSplitPagePaneContext) => (
    <DemoScroll context={context}>
      <EgItemGroup mode={mode}>
        {DEMO_ITEMS.map((item, index) => (
          <EgItem
            key={item.id}
            mode={mode}
            label={item.label}
            labelWeight={
              context.mode !== 'single' && item.id === selectedId ? 'heavy' : undefined
            }
            focused={context.mode !== 'single' && item.id === selectedId}
            value={item.value}
            showDivider={index < DEMO_ITEMS.length - 1}
            onPress={() => {
              setSelectedId(item.id);
              if (context.mode === 'single') setSinglePane('primary');
            }}
          />
        ))}
      </EgItemGroup>
    </DemoScroll>
  );

  const renderPrimary = (context: EgSplitPagePaneContext) => (
    <DemoScroll context={context}>
      {[...DEMO_PARAGRAPHS, ...DEMO_PARAGRAPHS].map((paragraph, index) => (
        <ShowcaseSansText key={index} weight="400" style={[styles.body, { color: textSecondary }]}>
          {paragraph}
        </ShowcaseSansText>
      ))}
      <ShowcaseSansText weight="400" style={[styles.meta, { color: textSecondary }]}>
        {`内容 ${Math.round(context.contentWidth)}×${Math.round(context.contentHeight)}`}
        {context.floating ? ' · 浮层' : ''}
        {context.actionsInRail ? ' · 操作在侧边控制栏' : ''}
      </ShowcaseSansText>
    </DemoScroll>
  );

  return {
    singlePane,
    tabBar,
    tabIndex,
    setTabIndex,
    auxiliaryNavBar: auxiliaryNavBarSlot,
    primaryNavBar: primaryNavBarSlot,
    renderAuxiliary,
    renderPrimary,
  };
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  paneBody: {
    paddingHorizontal: showcaseTheme.layout.cardPaddingHorizontal,
    gap: showcaseTheme.layout.cardPaddingVertical,
  },
  body: {
    ...showcaseTheme.font.pageLead,
  },
  meta: {
    ...showcaseTheme.font.rowHint,
  },
});
