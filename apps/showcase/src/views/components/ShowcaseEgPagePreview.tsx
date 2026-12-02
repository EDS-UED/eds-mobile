import type { ThemeMode } from '@eds/mobile-components';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  pageBodyCustomizeSummary,
  pageDirectionOf,
  pageMotionCustomizePreviewHint,
} from '@/data/components/pageBodyCustomizeModel';
import { ShowcasePageNavigationDemo } from '@/views/animations/ShowcasePageNavigationDemo';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

type ShowcaseEgPagePreviewProps = Record<string, unknown> & {
  mode?: ThemeMode;
};

function resolveEgPagePreviewHint(props: Record<string, unknown>): string {
  const top = pageBodyCustomizeSummary(props);
  const motion = pageMotionCustomizePreviewHint(props);
  return `顶边距 ${top} · ${motion}`;
}

/** EgPage 详情 — 与 EgSheets / EgVerify 同构：卡片直达 `egPageScreenOptions` 全栈演示。 */
export function ShowcaseEgPagePreview(props: ShowcaseEgPagePreviewProps) {
  const [demoOpen, setDemoOpen] = useState(false);
  const hint = useMemo(() => resolveEgPagePreviewHint(props), [props]);

  return (
    <View style={styles.host} testID={typeof props.testID === 'string' ? props.testID : undefined}>
      <ShowcaseCardRow title="预览" hint={hint} onPress={() => setDemoOpen(true)} />
      <ShowcasePageNavigationDemo
        direction={pageDirectionOf(props)}
        dragDismiss={props.pageDragDismiss !== false}
        contentWave={props.pageContentWave === true}
        scrollIndicator={props.pageScrollIndicator === true}
        showTrigger={false}
        open={demoOpen}
        onOpenChange={setDemoOpen}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    gap: showcaseTheme.layout.cardGap,
  },
});