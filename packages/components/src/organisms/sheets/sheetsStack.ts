import type { SheetsFrame } from '../../shared/motion/sheetsMotion.js';

/**
 * 已呈现 Sheet 的层叠顺序（全局）。
 * 已有 Sheet 呈现时再呈现的 `EgSheets` 叠在其上；上下级切换时视觉上始终一张卡片：
 * 两层以同一进度把卡片外形自起点几何伸缩到终点几何，仅内容交叉。
 * 下级之下已无 Sheet（上级先行收起）→ unstack，下级补回自身遮罩。
 */
/** `offsetY` · 卡片下拉位移（下拉收起下级时，上级自同一位移接手弹回）。 */
export type SheetsGeometry = { height: number; frame: SheetsFrame; offsetY: number };

export type SheetsLayer = {
  /** 当前卡片几何（含进行中的伸缩）。 */
  geometry: () => SheetsGeometry;
  /** 自身档位静止几何。 */
  restingGeometry: () => SheetsGeometry;
  /** 下级显示：卡片伸缩到下级几何、内容让位，伸缩结束后整张隐藏。 */
  cover: (to: SheetsGeometry) => void;
  /** 下级收起：卡片自 `from`（下级当前几何；拖拽收起为 null）伸缩回自身档位、内容重新显示。 */
  reveal: (from: SheetsGeometry | null) => void;
  unstack: () => void;
};

type SheetsLayerEntry = { id: number; layer: SheetsLayer };

let nextId = 1;
const layers: SheetsLayerEntry[] = [];

export function allocateSheetsId(): number {
  return nextId++;
}

export function hasPresentedSheets(id: number): boolean {
  return layers.some((entry) => entry.id !== id);
}

/** 登记呈现；返回是否叠在已有 Sheet 之上。 */
export function presentSheetsLayer(id: number, layer: SheetsLayer): boolean {
  dismissSheetsLayer(id);
  const below = layers[layers.length - 1];
  layers.push({ id, layer });
  return below !== undefined;
}

/** 栈底 Sheet（自带宿主的那一层）。自身已是栈底、或栈空 → undefined。 */
export function sheetsStackRootId(id: number): number | undefined {
  const root = layers[0];
  if (root === undefined || root.id === id) {
    return undefined;
  }
  return root.id;
}

export function sheetsLayerBelow(id: number): SheetsLayer | undefined {
  const index = layers.findIndex((entry) => entry.id === id);
  return index > 0 ? layers[index - 1]!.layer : undefined;
}

/** 下级入场起步 → 紧邻其下的上级 cover（与下级伸缩同帧起步）。 */
export function coverSheetsBelow(id: number, to: SheetsGeometry): void {
  sheetsLayerBelow(id)?.cover(to);
}

/** 收起开始即出栈；位于栈顶 → 新栈顶 reveal(from)；栈底被移除 → 新栈底 unstack。 */
export function dismissSheetsLayer(id: number, from: SheetsGeometry | null = null): void {
  const index = layers.findIndex((entry) => entry.id === id);
  if (index < 0) {
    return;
  }
  const wasTop = index === layers.length - 1;
  layers.splice(index, 1);
  if (wasTop) {
    layers[layers.length - 1]?.layer.reveal(from);
  } else if (index === 0) {
    layers[0]?.layer.unstack();
  }
}
