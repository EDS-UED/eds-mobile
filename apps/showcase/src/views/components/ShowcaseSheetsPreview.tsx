import {
  EgEdsAnimaDeformSwap,
  EgSheets,
  getThemeColors,
  useEgSheets,
  useEgSheetsExpandContentActive,
  type EgSheetsDetent,
  type ThemeMode,
} from '@eds/mobile-components';
import { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  buildSheetsPropsFromCustomize,
  type SheetsInteractionKind,
} from '@/data/components/sheetsCustomizeModel';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

const DETENT_LABELS: Record<EgSheetsDetent, string> = {
  small: '小',
  medium: '中',
  adaptive: '自适应',
  large: '大',
};

const LONG_PARAGRAPH =
  'EDS Sheets 滚动区域占位文案。大档位时内容区可纵向滚动；小 / 中档位内容区禁止滚动，按住任意位置拖拽改档位。';
const LONG_PARAGRAPH_COUNT = 28;

type ShowcaseSheetsPreviewProps = Record<string, unknown> & {
  mode?: ThemeMode;
};

/** 内容插槽占位 · 虚线框标示 `children` 区域。 */
const SheetsSlotPlaceholder = memo(function SheetsSlotPlaceholder({ mode }: { mode: ThemeMode }) {
  const colors = getThemeColors(mode);
  return (
    <View style={[styles.slot, { borderColor: colors['text-base-quaternary'] as string }]}>
      <Text style={[styles.slotTitle, { color: colors['text-base-secondary'] as string }]}>
        Slot
      </Text>
      <Text style={[styles.slotHint, { color: colors['text-base-tertiary'] as string }]}>
        children · 内容插槽
      </Text>
    </View>
  );
});

/** 长文本 · 测最高档滚动与长按拖拽。 */
const SheetsLongContent = memo(function SheetsLongContent({ mode }: { mode: ThemeMode }) {
  const colors = getThemeColors(mode);
  return (
    <>
      {Array.from({ length: LONG_PARAGRAPH_COUNT }, (_, index) => (
        <Text
          key={index}
          style={[styles.paragraph, { color: colors['text-base-secondary'] as string }]}
        >
          {`${LONG_PARAGRAPH}（${index + 1}/${LONG_PARAGRAPH_COUNT}）`}
        </Text>
      ))}
    </>
  );
});

const SHEETS_SUB_PAGES = [
  { key: 'network', title: '选择网络', paragraphs: 2 },
  /** 下级 B · 长文溢出 / 滚动与底栏占位（同根 Sheet「长文本」段数）。 */
  { key: 'address', title: '地址簿', paragraphs: LONG_PARAGRAPH_COUNT },
  { key: 'fee', title: '手续费说明', paragraphs: 1 },
] as const;

type SheetsSubPageKey = (typeof SHEETS_SUB_PAGES)[number]['key'];

/** 下级 Sheet 演示 · 根 Sheet 列表（点按打开下级 EgSheets）。 */
function SheetsSubSheetList({ onOpen }: { onOpen: (key: SheetsSubPageKey) => void }) {
  return (
    <View style={styles.pageList}>
      {SHEETS_SUB_PAGES.map((item) => (
        <ShowcaseCardRow
          key={item.key}
          title={item.title}
          hint="下级 EgSheets · 默认自适应档"
          onPress={() => onOpen(item.key)}
        />
      ))}
    </View>
  );
}

function SheetsSubSheetContent({ title, paragraphs, mode }: { title: string; paragraphs: number; mode: ThemeMode }) {
  const colors = getThemeColors(mode);
  return (
    <>
      {Array.from({ length: paragraphs }, (_, index) => (
        <Text
          key={index}
          style={[styles.paragraph, { color: colors['text-base-secondary'] as string }]}
        >
          {`${title} · ${LONG_PARAGRAPH}（${index + 1}/${paragraphs}）`}
        </Text>
      ))}
    </>
  );
}

const EXPAND_COLLAPSED_LEAD =
  '默认只展示摘要两行：用于 md / 自适应档占位。点「展开更多」或上拉到 lg，插槽会换成下方完整说明块。';
const EXPAND_COLLAPSED_NOTE = '收起：拖回中档或离开 large，摘要与按钮会回来。';

const EXPAND_EXPANDED_SECTIONS = [
  {
    title: '完整说明 · 第一节',
    body: '展开后内容与默认摘要不同。大档可滚动阅读；观察 Sheet 高度与 detent 联动时的动效与排版变化。',
  },
  {
    title: '完整说明 · 第二节',
    body: '本节为额外占位，用于拉高内容区、触发 lg 档滚动。文案与折叠态摘要不共用同一段循环。',
  },
  {
    title: '完整说明 · 第三节',
    body: LONG_PARAGRAPH,
  },
] as const;

/** 展开更多 · deform 元素 + lg 档联动（与业务 Home 待办 Sheet 同模式）。 */
function SheetsExpandContent({ mode }: { mode: ThemeMode }) {
  const colors = getThemeColors(mode);
  const { expand } = useEgSheets();
  const deformActive = useEgSheetsExpandContentActive();
  const secondary = colors['text-base-secondary'] as string;
  const tertiary = colors['text-base-tertiary'] as string;

  const collapsed = (
    <>
      <Text style={[styles.expandSectionTitle, { color: secondary }]}>摘要（from）</Text>
      <Text style={[styles.paragraph, { color: secondary }]}>{EXPAND_COLLAPSED_LEAD}</Text>
      <Text style={[styles.paragraph, styles.expandMuted, { color: tertiary }]}>{EXPAND_COLLAPSED_NOTE}</Text>
      <ShowcaseCardRow
        title="展开更多"
        hint="expand() → lg · EgEdsAnimaDeformSwap"
        onPress={expand}
      />
    </>
  );

  const expanded = (
    <>
      <Text style={[styles.expandSectionTitle, { color: secondary }]}>完整说明（to · lg）</Text>
      {EXPAND_EXPANDED_SECTIONS.map((section, index) => (
        <View key={section.title} style={index > 0 ? styles.expandBlockGap : undefined}>
          <Text style={[styles.expandSubheading, { color: secondary }]}>{section.title}</Text>
          <Text style={[styles.paragraph, { color: secondary }]}>{section.body}</Text>
        </View>
      ))}
      {Array.from({ length: 6 }, (_, index) => (
        <Text key={`extra-${index}`} style={[styles.paragraph, { color: secondary }]}>
          {`补充段落 ${index + 1}/6 · 仅展开态出现，与上方摘要文案不同。`}
        </Text>
      ))}
    </>
  );

  return (
    <EgEdsAnimaDeformSwap active={deformActive} from={collapsed} to={expanded} flowMeasure="active" />
  );
}

const SHEETS_STACK_PAGES = [
  { key: 'menu', title: '菜单与筛选', hint: '推进详情 · 可再进下一页' },
  { key: 'owner', title: '负责人', hint: '推进详情 · 可再进下一页' },
  { key: 'notes', title: '备注', hint: '推进详情 · 可再进下一页' },
] as const;

/** 壳内页面栈 · 根列表，点按 `pushPage` 进入下一页。 */
function SheetsStackRoot({ mode }: { mode: ThemeMode }) {
  const { pushPage } = useEgSheets();
  const colors = getThemeColors(mode);
  return (
    <>
      <Text style={[styles.paragraph, { color: colors['text-base-secondary'] as string }]}>
        点按进入下一页；详情页可继续推进。返回按钮或左缘侧滑回到上一页。
      </Text>
      {SHEETS_STACK_PAGES.map((item) => (
        <ShowcaseCardRow
          key={item.key}
          variant="plain"
          title={item.title}
          hint={item.hint}
          onPress={() =>
            pushPage({
              key: item.key,
              title: item.title,
              children: <SheetsStackDetail title={item.title} mode={mode} />,
            })
          }
        />
      ))}
    </>
  );
}

function SheetsStackDetail({ title, mode }: { title: string; mode: ThemeMode }) {
  const { pushPage } = useEgSheets();
  const colors = getThemeColors(mode);
  return (
    <>
      <Text style={[styles.paragraph, { color: colors['text-base-secondary'] as string }]}>
        {`${title} · 当前页。可再进入下一页，或返回上一页。`}
      </Text>
      <ShowcaseCardRow
        variant="plain"
        title="相关链接"
        hint="再推进一层"
        onPress={() =>
          pushPage({
            key: `${title}-link`,
            title: '相关链接',
            children: <SheetsStackLeaf mode={mode} depth={2} />,
          })
        }
      />
    </>
  );
}

function SheetsStackLeaf({ mode, depth }: { mode: ThemeMode; depth: number }) {
  const { pushPage } = useEgSheets();
  const colors = getThemeColors(mode);
  return (
    <>
      <Text style={[styles.paragraph, { color: colors['text-base-secondary'] as string }]}>
        {`第 ${depth} 层页面。可继续推进，返回会逐级回到上一页，直到根列表。`}
      </Text>
      <ShowcaseCardRow
        variant="plain"
        title={`再进一层 · ${depth + 1}`}
        hint="深度不设上限"
        onPress={() =>
          pushPage({
            key: `stack-depth-${depth + 1}`,
            title: `第 ${depth + 1} 层`,
            children: <SheetsStackLeaf mode={mode} depth={depth + 1} />,
          })
        }
      />
    </>
  );
}

function SheetsContent({
  kind,
  mode,
}: {
  kind: Exclude<SheetsInteractionKind, 'nested'>;
  mode: ThemeMode;
}) {
  if (kind === 'expand') {
    return <SheetsExpandContent mode={mode} />;
  }
  if (kind === 'stack') {
    return <SheetsStackRoot mode={mode} />;
  }
  return kind === 'scroll' ? <SheetsLongContent mode={mode} /> : <SheetsSlotPlaceholder mode={mode} />;
}

/** 组件详情 / 动效页 — 点按打开 EgSheets（Customize 实时生效）；内容区经 children 插槽传入。 */
export function ShowcaseSheetsPreview(props: ShowcaseSheetsPreviewProps) {
  const { mode = 'light' } = props;
  const sheetProps = buildSheetsPropsFromCustomize(props);
  const [open, setOpen] = useState(false);
  const [detent, setDetent] = useState<EgSheetsDetent>(sheetProps.initialDetent);
  const [page, setPage] = useState<SheetsSubPageKey | null>(null);
  const pages = sheetProps.interaction === 'nested';
  const subPage = SHEETS_SUB_PAGES.find((item) => item.key === page);

  const show = () => {
    setDetent(sheetProps.initialDetent);
    setPage(null);
    setOpen(true);
  };

  return (
    <View style={styles.host}>
      <ShowcaseCardRow
        title="打开 Sheets"
        hint={`档位 ${sheetProps.detents.map((item) => DETENT_LABELS[item]).join(' / ')} · 交互形态 · 顶栏拖拽改档`}
        onPress={show}
      />
      <EgSheets
        visible={open}
        onDismiss={() => setOpen(false)}
        detent={detent}
        onDetentChange={setDetent}
        mode={mode}
        title={sheetProps.title}
        showTitle={sheetProps.showTitle}
        showLeft={sheetProps.showLeft}
        onBack={() => setOpen(false)}
        showRight={sheetProps.showRight}
        detents={sheetProps.detents}
        initialDetent={sheetProps.initialDetent}
        dismissible={sheetProps.dismissible}
        scrollEdgeEffect={sheetProps.scrollEdgeEffect}
        showDragIndicator={sheetProps.showDragIndicator}
        showActions={sheetProps.showActions}
        actionsBlankCompensation={sheetProps.actionsBlankCompensation}
        flushToEdges={sheetProps.flushToEdges}
      >
        {sheetProps.interaction === 'nested' ? (
          <SheetsSubSheetList onOpen={setPage} />
        ) : (
          <SheetsContent kind={sheetProps.interaction} mode={mode} />
        )}
      </EgSheets>
      <EgSheets
        visible={pages && open && subPage !== undefined}
        onDismiss={() => setPage(null)}
        mode={mode}
        title={subPage?.title}
        scrollEdgeEffect={sheetProps.scrollEdgeEffect}
        flushToEdges={sheetProps.flushToEdges}
      >
        {subPage ? (
          <SheetsSubSheetContent title={subPage.title} paragraphs={subPage.paragraphs} mode={mode} />
        ) : null}
      </EgSheets>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    gap: showcaseTheme.layout.cardGap,
  },
  slot: {
    ...showcaseTheme.blockRadius,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: showcaseTheme.layout.titleHintGap,
    paddingHorizontal: showcaseTheme.layout.cardPaddingHorizontal,
    paddingVertical: showcaseTheme.layout.tokenBaseTilePaddingVertical,
  },
  slotTitle: showcaseTheme.font.rowTitle,
  slotHint: showcaseTheme.font.rowHint,
  pageList: {
    gap: showcaseTheme.layout.cardGap,
  },
  paragraph: {
    ...showcaseTheme.font.pageLead,
    marginBottom: showcaseTheme.layout.cardGap,
  },
  expandSectionTitle: {
    ...showcaseTheme.font.rowTitle,
    marginBottom: showcaseTheme.layout.titleHintGap,
  },
  expandSubheading: {
    ...showcaseTheme.font.rowHint,
    marginBottom: showcaseTheme.layout.titleHintGap,
  },
  expandMuted: {
    marginBottom: showcaseTheme.layout.cardGap,
  },
  expandBlockGap: {
    marginTop: showcaseTheme.layout.cardGap,
  },
});
