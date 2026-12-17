import type { EgPopoversEdge } from '../popovers/EgPopovers.types.js';
import type { PopoverAlign, PopoverSide } from './popoverShape.js';

const SIDE_BY_PREFIX: Record<string, PopoverSide> = {
  top: 'top',
  bottom: 'bottom',
  leading: 'left',
  trailing: 'right',
};

function crossAlign(suffix: string): PopoverAlign {
  if (suffix === 'center' || suffix === 'middle') return 'center';
  if (suffix === 'trailing' || suffix === 'bottom') return 'end';
  return 'start';
}

/** `edge`（Figma `Top (Leading)` 等）→ 箭头所在边 + 沿边位置。 */
export function resolveEgPopoversPlacement(edge: EgPopoversEdge): {
  side: PopoverSide;
  align: PopoverAlign;
} {
  const [prefix, suffix] = edge.split('-');
  return { side: SIDE_BY_PREFIX[prefix] ?? 'top', align: crossAlign(suffix ?? '') };
}
