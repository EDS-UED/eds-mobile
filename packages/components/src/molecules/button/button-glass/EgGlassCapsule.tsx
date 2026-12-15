import { useCallback, useContext, useRef, type ComponentType } from 'react';
import { I18nManager, StyleSheet, View, type ViewProps } from 'react-native';
import {
  EgGlassCapsuleDirectionContext,
  useEgGlassCapsuleSideToolbarDirection,
} from './_shared/egGlassCapsuleDirection.js';
import { resolveEgGlassCapsuleRenderStack } from './_shared/resolveEgGlassCapsuleStack.js';
import { EgGlassCapsuleNative } from './EgGlassCapsuleNative.js';
import { EgGlassCapsuleRn } from './EgGlassCapsuleRn.js';
import type { EgGlassCapsuleProps } from './EgGlassCapsule.types.js';

type CapsuleProps = EgGlassCapsuleProps & Pick<ViewProps, 'style'>;

type MeasurableNode = {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void;
};

/**
 * 玻璃按钮 — iOS 26+ 原生 `GlassView`；其它系统 RN `glass-button-box`。
 * 多 icon 排列：`direction` prop → 宿主 context → 侧边工具栏窗口内落在侧边安全区自动垂直，其余水平。
 */
export function EgGlassCapsule(props: CapsuleProps) {
  const hostDirection = useContext(EgGlassCapsuleDirectionContext);
  const iconCount = props.iconCount ?? 1;
  const multiIcon = props.kind === 'icon' && iconCount > 1;
  const auto = useEgGlassCapsuleSideToolbarDirection(
    multiIcon && props.direction == null && hostDirection == null,
  );
  const direction = props.direction ?? hostDirection ?? auto.direction;
  const Stack = resolveEgGlassCapsuleRenderStack() === 'native' ? EgGlassCapsuleNative : EgGlassCapsuleRn;
  const body =
    multiIcon && (props.onPressAlt != null || props.onPressThird != null) ? (
      <EgGlassCapsuleMergedPress {...props} direction={direction} stack={Stack} />
    ) : (
      <Stack {...props} direction={direction} />
    );
  if (!auto.active) {
    return body;
  }
  return (
    <View
      ref={auto.hostRef as never}
      collapsable={false}
      onLayout={auto.measure}
      style={auto.resolved ? undefined : styles.probing}
    >
      {body}
    </View>
  );
}

/**
 * 合并胶囊分段响应 — 整颗胶囊保留一次玻璃按压；`onTouchStart` 只记落点（不抢 responder），
 * 抬手时按主轴等分段分派 `onPress` / `onPressAlt` / `onPressThird`（未传的段回落 `onPress`）。
 */
function EgGlassCapsuleMergedPress({
  stack: Stack,
  onPress,
  onPressAlt,
  onPressThird,
  ...props
}: CapsuleProps & { stack: ComponentType<CapsuleProps> }) {
  const hostRef = useRef<MeasurableNode | null>(null);
  const segment = useRef(0);
  const count = props.iconCount ?? 1;
  const vertical = props.direction === 'vertical';
  const onTouchStart = useCallback(
    (event: { nativeEvent: { pageX: number; pageY: number } }) => {
      const { pageX, pageY } = event.nativeEvent;
      hostRef.current?.measureInWindow((left, top, width, height) => {
        const ratio = vertical ? (pageY - top) / height : (pageX - left) / width;
        const index = Math.min(count - 1, Math.max(0, Math.floor(ratio * count)));
        segment.current = !vertical && I18nManager.isRTL ? count - 1 - index : index;
      });
    },
    [count, vertical],
  );
  const handlePress = useCallback(() => {
    const handlers = [onPress, onPressAlt, onPressThird];
    (handlers[segment.current] ?? onPress)?.();
  }, [onPress, onPressAlt, onPressThird]);

  const touchProps = { onTouchStart } as unknown as ViewProps;

  return (
    <View ref={hostRef as never} collapsable={false} {...touchProps}>
      <Stack {...props} onPress={handlePress} />
    </View>
  );
}

const styles = StyleSheet.create({
  probing: {
    opacity: 0,
  },
});

export {
  shouldUseEgGlassCapsuleNativeStack,
  resolveEgGlassCapsuleRenderStack,
  readEgGlassCapsuleStackDiagnostics,
  type EgGlassCapsuleRenderStack,
  type EgGlassCapsuleStackDiagnostics,
} from './_shared/resolveEgGlassCapsuleStack.js';
