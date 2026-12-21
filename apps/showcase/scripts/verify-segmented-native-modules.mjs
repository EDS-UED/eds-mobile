#!/usr/bin/env node
/**
 * Showcase 本地门禁：分段原生依赖声明 + `@expo/ui` 可解析；UIKit 模块仅 Metro 运行时加载（Node 不 require RN 入口）。
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const showcaseRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(showcaseRoot, '../..');

process.chdir(showcaseRoot);

function check(name, fn) {
  try {
    fn();
    console.log(`✓ ${name}`);
    return true;
  } catch (error) {
    console.error(`✗ ${name}`, error instanceof Error ? error.message : error);
    return false;
  }
}

let ok = true;

ok &&= check('showcase depends on @react-native-segmented-control/segmented-control', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(showcaseRoot, 'package.json'), 'utf8'));
  if (!pkg.dependencies?.['@react-native-segmented-control/segmented-control']) {
    throw new Error('missing dependency in apps/showcase/package.json');
  }
});

ok &&= check('@expo/ui package (Metro resolves community/segmented-control)', () => {
  const pkgPath = require.resolve('@expo/ui/package.json', { paths: [showcaseRoot] });
  const uiRoot = path.dirname(pkgPath);
  const segIndex = path.join(uiRoot, 'build/community/segmented-control/index.js');
  if (!fs.existsSync(segIndex)) {
    throw new Error(`missing ${segIndex}`);
  }
});

const distRouter = path.join(
  repoRoot,
  'packages/components/dist/molecules/tab/segmented-control/EgSegmentedControl.js',
);
ok &&= check('EgSegmentedControl dist build', () => {
  if (!fs.existsSync(distRouter)) {
    throw new Error(`missing ${distRouter}`);
  }
  const src = fs.readFileSync(distRouter, 'utf8');
  if (!src.includes('EgSegmentedControl')) {
    throw new Error('dist missing EgSegmentedControl export');
  }
});

const nativeUiKit = path.join(
  repoRoot,
  'packages/components/dist/molecules/tab/_shared/nativeUiKitSegmentedControlView.js',
);
ok &&= check('nativeUiKitSegmentedControlView dist', () => {
  if (!fs.existsSync(nativeUiKit)) {
    throw new Error(`missing ${nativeUiKit}`);
  }
});

if (!ok) {
  process.exit(1);
}
console.log('\nsegmented native modules OK (UIKit resolved at Metro runtime)');