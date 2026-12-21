#!/usr/bin/env node
/**
 * Menu 族须与 Popovers 一致：Organisms 点「Menu」进族索引（本体 / 场景化 / 构成），不直进 Live。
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
if (/\bmenu\s*:/.test(directDetailBody)) {
  console.error('FAIL: menu must not be in FAMILY_TIER_DIRECT_DETAIL_SLUG (use family index like popovers)');
  process.exit(1);
}

const promoteBlock = /SHOWCASE_NAV_PROMOTE_BY_SLUG[^=]*=\s*\{([\s\S]*?)\n\};/m.exec(navSource);
const promoteSource = promoteBlock?.[1] ?? '';
const confirmationPromote = promoteSource.includes("'dropdown-confirmation'")
  && /'dropdown-confirmation'[\s\S]*?tier:\s*'organisms'/.test(promoteSource);
if (!confirmationPromote) {
  console.error('FAIL: dropdown-confirmation must promote to organisms/menu');
  process.exit(1);
}

const listModelSource = fs.readFileSync(
  path.join(repoRoot, 'apps/showcase/src/data/components/componentFamilyListModel.ts'),
  'utf8',
);
if (!/menu:\s*\[\s*'dropdown-trigger'\s*\]/.test(listModelSource)) {
  console.error('FAIL: menu composition slugs must include dropdown-trigger');
  process.exit(1);
}
if (!/nav\.family === 'menu'/.test(listModelSource)) {
  console.error('FAIL: resolveFamilyBodyEntry must handle menu family');
  process.exit(1);
}

const figmaCatalogSource = fs.readFileSync(
  path.join(repoRoot, 'packages/components/src/catalog/figmaCatalog.ts'),
  'utf8',
);
const infraSource = fs.readFileSync(
  path.join(repoRoot, 'apps/showcase/src/data/components/showcaseInfraCatalog.ts'),
  'utf8',
);
const menuBodySlug = 'menu-body';
if (!infraSource.includes('SHOWCASE_MENU_BODY_SLUG')) {
  console.error('FAIL: menu-body infra entry missing');
  process.exit(1);
}

const slugs = [menuBodySlug, 'dropdown-trigger', 'dropdown-confirmation'];
for (const slug of ['dropdown-trigger', 'dropdown-confirmation']) {
  if (!new RegExp(`"slug":\\s*"${slug}"`).test(figmaCatalogSource)) {
    console.error(`FAIL: figma catalog missing ${slug}`);
    process.exit(1);
  }
}

for (const slug of ['dropdown-confirmation', 'menu-body']) {
  const docKey = `'${slug}':`;
  const rnDoc = fs.readFileSync(
    path.join(repoRoot, 'apps/showcase/src/data/components/rnDocRegistry.ts'),
    'utf8',
  );
  if (!rnDoc.includes(docKey)) {
    console.error(`FAIL: rnDocRegistry missing ${slug}`);
    process.exit(1);
  }
}

const popoversInDirect = /\bpopovers\s*:/.test(directDetailBody);
if (popoversInDirect) {
  console.error('FAIL: popovers must use family index (regression guard)');
  process.exit(1);
}

const hrefMatch = /export function familyTierPressHref[\s\S]*?const directSlug = FAMILY_TIER_DIRECT_DETAIL_SLUG\[nav\.family\];[\s\S]*?return `\/\(components\)\/family\/\$\{nav\.tier\}\/\$\{nav\.family\}`;/.test(
  navSource,
);
if (!hrefMatch) {
  console.error('FAIL: familyTierPressHref must support family index route');
  process.exit(1);
}

console.log('OK: menu family nav — no direct detail, confirmation in organisms, composition + body rules present');
console.log(`    menu family slugs: ${slugs.join(', ')}`);
console.log('    tap Organisms → Menu → /family/organisms/menu (本体 / 场景化 / 构成)');