import type { EgMenuConfirmationContent, EgMenuProps } from '../EgMenu.types.js';

export type EgMenuConfirmationProps = Omit<
  EgMenuProps,
  'sections' | 'items' | 'confirmation' | 'size'
> &
  EgMenuConfirmationContent;