/** 通用 catalog层；color palette 另含 hue / chart / tag。 */
export type TokenLayer = 'base' | 'semantic' | 'recipe' | 'hue' | 'chart' | 'tag';

export type TokenEntry = {
  name: string;
  layer: TokenLayer;
  /** Hero title — eds-* / --* / .* */
  cssVar: string;
  /** Detail subtext lines (Semantic: dist CSS value + `;`). */
  detailLines: string[];
};

export type TokenGroup = {
  comment: string;
  tokens: TokenEntry[];
};
