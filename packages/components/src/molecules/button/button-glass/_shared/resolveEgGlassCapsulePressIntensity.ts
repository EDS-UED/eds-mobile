import type { EgGlassPressScaleTier } from '../../../../atoms/glass/egGlassPressScale.js';
import type { EgGlassCapsuleIconCount, EgGlassCapsuleKind } from '../EgGlassCapsule.types.js';

/** RN 点按缩放 — 文本 md · 单 icon lg · 多 icon md（与 `EgGlassCapsuleRn` / `GlassInteraction` 一致）。 */
export function resolveEgGlassCapsulePressScaleTier(
  kind: EgGlassCapsuleKind,
  iconCount: EgGlassCapsuleIconCount,
): EgGlassPressScaleTier {
  if (kind === 'text') {
    return 'md';
  }
  return iconCount > 1 ? 'md' : 'lg';
}
