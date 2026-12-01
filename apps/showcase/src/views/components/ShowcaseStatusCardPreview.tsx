import { EgStatusCard } from '@eds/mobile-components';
import { StyleSheet, View } from 'react-native';

type ShowcaseStatusCardPreviewProps = Record<string, unknown> & {
  mode?: 'light' | 'dark';
  testID?: string;
  label?: string;
};

/** EgStatusCard 详情 Live — overlay off · 停留关以免 catalog 自动收起。 */
export function ShowcaseStatusCardPreview(props: ShowcaseStatusCardPreviewProps) {
  const { mode = 'light', testID, label = '成功' } = props;

  return (
    <View style={styles.host}>
      <EgStatusCard
        mode={mode}
        testID={testID}
        label={label}
        overlay={false}
        visible
        dwellDurationMs={0}
        accessibilityLabel="Status Card"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignItems: 'center',
    width: '100%',
  },
});