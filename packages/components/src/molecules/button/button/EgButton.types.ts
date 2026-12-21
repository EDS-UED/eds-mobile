import type { EgSceneButtonProps } from '../../_shared/props.js';

/** `subtle` 与 `option` 同路由 · `EgOptionButton`（Figma Option · 浅底描边）。 */
export type EgButtonTone = 'brand' | 'decor' | 'danger' | 'subtle' | 'option';

export type EgButtonProps = EgSceneButtonProps & {
  tone?: EgButtonTone;
};