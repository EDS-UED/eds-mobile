import { isIos26OrLater } from '../../../shared/iosVersion.js';

/** iOS 26+ → 系统分段（`@expo/ui` SwiftUI segmented `Picker`）；Android · iOS ≤25 → RN 胶囊滑动。 */
export function shouldUseEgSegmentedControlNativeStack(): boolean {
  return isIos26OrLater();
}

export type EgSegmentedControlRenderStack = 'native' | 'rn';

export function resolveEgSegmentedControlRenderStack(): EgSegmentedControlRenderStack {
  return shouldUseEgSegmentedControlNativeStack() ? 'native' : 'rn';
}