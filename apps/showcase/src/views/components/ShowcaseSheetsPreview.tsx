import {
  EgSheets,
  getThemeColors,
  type EgSheetsDetent,
  type ThemeMode,
} from '@eds/mobile-components';
import { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  buildSheetsPropsFromCustomize,
  type SheetsContentKind,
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

/** 下级页长文段数 · 与根 Sheet `long` 同量级，便于测滚动溢出与底栏占位。 */
const SUB_SHEET_OVERFLOW_PARAGRAPHS = LONG_PARAGRAPH_COUNT;

const SHEETS_SUB_PAGES = [
  { key: 'network', title: '选择网络', paragraphs: 2 },
  { key: 'address', title: '地址簿', paragraphs: SUB_SHEET_OVERFLOW_PARAGRAPHS },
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
          {`${title} · ${LONG_PARAGRAPH}`}
        </Text>
      ))}
    </>
  );
}

function SheetsContent({ kind, mode }: { kind: Exclude<SheetsContentKind, 'pages'>; mode: ThemeMode }) {
  return kind === 'long' ? <SheetsLongContent mode={mode} /> : <SheetsSlotPlaceholder mode={mode} />;
}

/** 组件详情 / 动效页 — 点按打开 EgSheets（Customize 实时生效）；内容区经 children 插槽传入。 */
export function ShowcaseSheetsPreview(props: ShowcaseSheetsPreviewProps) {
  const { mode = 'light' } = props;
  const sheetProps = buildSheetsPropsFromCustomize(props);
  const [open, setOpen] = useState(false);
  const [detent, setDetent] = useState<EgSheetsDetent>(sheetProps.initialDetent);
  const [page, setPage] = useState<SheetsSubPageKey | null>(null);
  const pages = sheetProps.content === 'pages';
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
        hint={`档位 ${sheetProps.detents.map((item) => DETENT_LABELS[item]).join(' / ')} · 内容插槽 · 顶栏拖拽改档`}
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
        {sheetProps.content === 'pages' ? (
          <SheetsSubSheetList onOpen={setPage} />
        ) : (
          <SheetsContent kind={sheetProps.content} mode={mode} />
        )}
      </EgSheets>
      <EgSheets
        visible={pages && open && subPage !== undefined}
        onDismiss={() => setPage(null)}
        mode={mode}
        title={subPage?.title}
        showTitle={sheetProps.showTitle}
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
});
