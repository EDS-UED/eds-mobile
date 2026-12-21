import type { ViewProps } from 'react-native';

import type { EgMenuProps } from './EgMenu.types.js';
import { EgMenuAnchored } from './EgMenuAnchored.js';

/** Android / iOS ≤25 — 分组浮层 + blur 面板。 */

export function EgMenuRn(props: EgMenuProps & Pick<ViewProps, 'style'>) {
  return <EgMenuAnchored {...props} />;
}
