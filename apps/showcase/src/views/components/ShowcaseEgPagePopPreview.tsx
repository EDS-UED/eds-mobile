import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ShowcasePagePopNavigationDemo } from '@/views/animations/ShowcasePagePopNavigationDemo';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

type ShowcaseEgPagePopPreviewProps = Record<string, unknown>;

/** EgPagePop 详情 — 卡片直达 `egPagePopScreenOptions` 全栈演示。 */
export function ShowcaseEgPagePopPreview(props: ShowcaseEgPagePopPreviewProps) {
  const [demoOpen, setDemoOpen] = useState(false);
  const dragDismiss = props.pagePopDragDismiss !== false;

  return (
    <View style={styles.host} testID={typeof props.testID === 'string' ? props.testID : undefined}>
      <ShowcaseCardRow
        title="预览"
        hint={`dragDismiss ${dragDismiss ? 'true' : 'false'} · motion-page-pop`}
        onPress={() => setDemoOpen(true)}
      />
      <ShowcasePagePopNavigationDemo
        dragDismiss={dragDismiss}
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
