import type { ViewProps } from 'react-native';
import { EgSymbol } from '../../_shared/symbol/EgSymbol.js';
import type { EgIconArrowGoBottomProps } from './EgIconArrowGoBottom.types.js';

/** RN icon — eds-arrow-go-bottom */
export function EgIconArrowGoBottom(props: EgIconArrowGoBottomProps & Pick<ViewProps, 'style'>) {
  const { testID, mode, size, fillTone, style, accessibilityLabel } = props;
  return (
    <EgSymbol
      name="eds-arrow-go-bottom"
      testID={testID ?? 'icon-eds-arrow-go-bottom'}
      mode={mode}
      size={size}
      fillTone={fillTone}
      style={style}
      accessibilityLabel={accessibilityLabel ?? "eds-arrow-go-bottom"}
    />
  );
}
