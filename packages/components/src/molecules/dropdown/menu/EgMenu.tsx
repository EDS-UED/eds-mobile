import type { ViewProps } from 'react-native';

import type { EgMenuProps } from './EgMenu.types.js';
import { EgMenuNative } from './EgMenuNative.js';
import { EgMenuRn } from './EgMenuRn.js';
import { resolveEgMenuRenderStack } from './_shared/resolveEgMenuStack.js';

export {
  resolveEgMenuRenderStack,
  shouldUseEgMenuNativeStack,
  type EgMenuRenderStack,
} from './_shared/resolveEgMenuStack.js';
export { EG_MENU_DEMO_SECTIONS } from './_shared/egMenuModel.js';

/**
 * 分组浮层菜单 — iOS 26+ **列表** `MenuView`；
 * **Confirmation**（含 {@link EgMenuConfirmation}）RN 锚定浮层 · iOS 26+ 玻璃壳原生 `GlassView`。
 */
export function EgMenu(props: EgMenuProps & Pick<ViewProps, 'style'>) {
  const useNativeListMenu =
    props.confirmation == null &&
    !props.forceRnImplementation &&
    resolveEgMenuRenderStack() === 'native';
  if (useNativeListMenu) {
    return <EgMenuNative {...props} />;
  }
  return <EgMenuRn {...props} />;
}
