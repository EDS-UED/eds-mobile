#!/usr/bin/env node
/**
 * EgInputControl 独立族（输出区 EgLink 下一行）· 不挂在 Link 场景化。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const navSource = fs.readFileSync(
  path.join(repoRoot, 'apps/showcase/src/data/components/buildComponentCatalogNav.ts'),
  'utf8',
);

const directDetailBlock = /FAMILY_TIER_DIRECT_DETAIL_SLUG[^=]*=\s*\{([^}]+)\}/s.exec(navSource);
const directDetailBody = directDetailBlock?.[1] ?? '';

if (!/\blink\s*:\s*'link-body'/.test(directDetailBody)) {
  console.error('FAIL: link must direct to link-body Live (EgLink restored)');
  process.exit(1);
}

if (!directDetailBody.includes("'input-control': 'input-control-body'")) {
  console.error('FAIL: input-control must direct to input-control-body');
  process.exit(1);
}

const infraSource = fs.readFileSync(
  path.join(repoRoot, 'apps/showcase/src/data/components/showcaseInfraCatalog.ts'),
  'utf8',
);
if (!/family:\s*'input-control'/.test(infraSource)) {
  console.error('FAIL: EgInputControl infra must use family input-control');
  process.exit(1);
}
const inputControlEntry = /figmaName: 'EgInputControl'[\s\S]*?kind: 'component',/m.exec(infraSource)?.[0] ?? '';
if (!inputControlEntry.includes("family: 'input-control'")) {
  console.error('FAIL: EgInputControl infra entry must use family input-control');
  process.exit(1);
}

const outputLine = navSource
  .split('\n')
  .find((line) => line.includes('MOLECULES_TIER_SECTION_OUTPUT') && line.includes('link'));
if (!outputLine?.includes("'input-control'")) {
  console.error('FAIL: output section must list link and input-control');
  process.exit(1);
}
const linkIdx = outputLine.indexOf("'link'");
const icIdx = outputLine.indexOf("'input-control'");
if (linkIdx < 0 || icIdx < 0 || linkIdx > icIdx) {
  console.error('FAIL: input-control must appear after link in output section');
  process.exit(1);
}

const rnDoc = fs.readFileSync(
  path.join(repoRoot, 'apps/showcase/src/data/components/rnDocRegistry.ts'),
  'utf8',
);
if (!rnDoc.includes("'input-control-body':")) {
  console.error('FAIL: rnDocRegistry missing input-control-body');
  process.exit(1);
}

console.log('verify-input-control-nav OK');