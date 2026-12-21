import { EG_GLASS_BOX, type GlassBoxClassName } from './resolveGlassBox.js';
import { shouldUseEgGlassNativeStack } from './resolveEgGlassStack.js';

const EG_GLASS_GRAY_BOX = 'glass-gray-box' as const satisfies GlassBoxClassName;

/**
 * iOS 26+ · `glass-box` / `glass-gray-box` 液态原生栈（材质 + 系统 `isInteractive`）。
 * RN 由 `GlassInteraction` · `useEgGlassBoxFieldPress` 兜底。
 */
export function shouldUseEgGlassNativePressStack(
  box: GlassBoxClassName = EG_GLASS_BOX,
): boolean {
  return shouldUseEgGlassNativeStack(box);
}

/** `glass-box` 原生按压闸门（字段壳默认盒型）。 */
export function shouldUseEgGlassBoxNativePressStack(): boolean {
  return shouldUseEgGlassNativePressStack(EG_GLASS_BOX);
}

/** `glass-gray-box` 原生按压闸门。 */
export function shouldUseEgGrayGlassBoxNativePressStack(): boolean {
  return shouldUseEgGlassNativePressStack(EG_GLASS_GRAY_BOX);
}

/** `EgGlass` · iOS 26+ 外层 `GlassView` `isInteractive`（对齐 `GlassControlShell`）。 */
export function resolveEgGlassNativeInteractive(options: {
  box?: GlassBoxClassName;
  interactive?: boolean;
  disabled?: boolean;
}): boolean {
  const box = options.box ?? EG_GLASS_BOX;
  return Boolean(
    options.interactive && !options.disabled && shouldUseEgGlassNativePressStack(box),
  );
}

/** @internal 字段壳 · `glass-box` */
export function resolveEgGlassBoxNativeInteractive(options: {
  interactive?: boolean;
  disabled?: boolean;
}): boolean {
  return resolveEgGlassNativeInteractive({ box: EG_GLASS_BOX, ...options });
}

/** @internal 字段壳 · `glass-gray-box` */
export function resolveEgGrayGlassBoxNativeInteractive(options: {
  interactive?: boolean;
  disabled?: boolean;
}): boolean {
  return resolveEgGlassNativeInteractive({ box: EG_GLASS_GRAY_BOX, ...options });
}