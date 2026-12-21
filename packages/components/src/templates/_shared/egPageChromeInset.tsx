import { createContext, useContext, type ReactNode } from 'react';

/** `EgPage` 已在滚动占位中为顶栏让出的高度（不含 `contentPaddingTop`）。 */
export type EgPageChromeInset = {
  navContentInsetTop: number;
};

const EgPageChromeInsetContext = createContext<EgPageChromeInset>({ navContentInsetTop: 0 });

export function EgPageChromeInsetProvider({
  value,
  children,
}: {
  value: EgPageChromeInset;
  children: ReactNode;
}) {
  return <EgPageChromeInsetContext.Provider value={value}>{children}</EgPageChromeInsetContext.Provider>;
}

export function useEgPageChromeInsetTop(): number {
  return useContext(EgPageChromeInsetContext).navContentInsetTop;
}