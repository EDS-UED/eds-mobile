import { Platform } from 'react-native';

/** 验证失败 · 与格阵列晃动同时触发（`expo-haptics` Warning）。 */
export function triggerEgInputCodeErrorHaptic(): void {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;

  try {
    const Haptics = require('expo-haptics') as {
      notificationAsync: (type: unknown) => Promise<void>;
      NotificationFeedbackType: { Warning: unknown };
    };
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  } catch {
    // expo-haptics not installed in consumer
  }
}