import type { ViewProps } from 'react-native';

import { isNativeSegmentedControlAvailable } from '../_shared/nativeSegmentedControlView.js';
import {
  resolveEgSegmentedControlRenderStack,
  shouldUseEgSegmentedControlNativeStack,
} from '../_shared/resolveEgSegmentedControlStack.js';
import { EgSegmentedControlNative } from './EgSegmentedControlNative.js';
import { EgSegmentedControlRn } from './EgSegmentedControlRn.js';
import type { EgSegmentedControlProps } from './EgSegmentedControl.types.js';
import { normalizeEgSegmentedControlSegments } from './EgSegmentedControl.types.js';

export {
  resolveEgSegmentedControlRenderStack,
  shouldUseEgSegmentedControlNativeStack,
  type EgSegmentedControlRenderStack,
} from '../_shared/resolveEgSegmentedControlStack.js';

function shouldRenderEgSegmentedControlNative(
  props: EgSegmentedControlProps,
): boolean {
  if (props.forceRnImplementation) {
    return false;
  }
  if (resolveEgSegmentedControlRenderStack() !== 'native') {
    return false;
  }
  if (!isNativeSegmentedControlAvailable()) {
    return false;
  }
  const segments = normalizeEgSegmentedControlSegments(props.segments);
  if (segments.some((segment) => segment.disabled)) {
    return false;
  }
  return true;
}

/** Figma Segmented Control — iOS 26+ 系统分段；其余 RN 胶囊滑动。 */
export function EgSegmentedControl(props: EgSegmentedControlProps & Pick<ViewProps, 'style'>) {
  if (shouldRenderEgSegmentedControlNative(props)) {
    return <EgSegmentedControlNative {...props} />;
  }
  return <EgSegmentedControlRn {...props} />;
}