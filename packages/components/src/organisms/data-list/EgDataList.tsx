import { View } from 'react-native';

import { EG_SPLIT_AUXILIARY_LIST_INSET, useIsEgSplitAuxiliary } from '../../shared/splitAuxiliaryFocus.js';
import {
  EG_DATA_LIST_ROW_GAP,
  EG_DATA_LIST_SCENE_CONTENT_INSET,
  egDataListSectionStyle,
} from './egDataListMetrics.js';
import type { EgDataListProps } from './EgDataList.types.js';

/**
 * 数据列表区 · DL-bleed · 行间距 {@link EG_DATA_LIST_ROW_GAP}；行见 `EgDataListRow`。
 * `EgSplitPage` 并排辅栏内：行外缘恒距栏边 {@link EG_SPLIT_AUXILIARY_LIST_INSET}（20px）。
 */
export function EgDataList({
  children,
  testID,
  accessibilityLabel = 'Data list',
  sceneContentInset = EG_DATA_LIST_SCENE_CONTENT_INSET,
  rowGap = EG_DATA_LIST_ROW_GAP,
  style,
}: EgDataListProps) {
  const inAuxiliary = useIsEgSplitAuxiliary();
  return (
    <View
      testID={testID ?? 'data-list'}
      accessibilityLabel={accessibilityLabel}
      style={[
        egDataListSectionStyle(sceneContentInset, rowGap),
        style,
        inAuxiliary ? { marginHorizontal: EG_SPLIT_AUXILIARY_LIST_INSET - sceneContentInset } : null,
      ]}
    >
      {children}
    </View>
  );
}