#!/usr/bin/env node
/**
 * EDS 构建后实时推到 link consumer：组装 `packages/mobile/dist`（业务 Metro 经 `file:` / `link:` 直读）→ 可选 Metro reload。
 *
 * - 组件 / 动效：dist 变更由业务 Metro Fast Refresh 吃到，无需 reload。
 * - token：`theme.js` 等常量模块 Fast Refresh 不生效 → `--reload` 通知业务 Metro 整体重载；
 *   仅当组装前后 `dist/tokens/js` 内容有变才 reload（Expo Go 重载与渲染提交竞态可致原生崩溃，避免无谓重载）。
 *
 * 环境：`EDS_SKIP_LINKED_PUSH=1` 跳过（`build:mobile` 链内各步 · `watch:linked-consumers` 自行推送）；
 *      `EDS_CONSUMER_METRO_PORT` 业务 Metro 端口（默认 8081）。
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { triggerMetroReload } from './trigger-metro-reload.mjs';

if (process.env.EDS_SKIP_LINKED_PUSH === '1') {
  process.exit(0);
}

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensJsDir = join(repoRoot, 'packages/mobile/dist/tokens/js');
const reload = process.argv.includes('--reload');
const metroPort = Number(process.env.EDS_CONSUMER_METRO_PORT || 8081);

function hashTokensJs() {
  if (!existsSync(tokensJsDir)) return '';
  const hash = createHash('sha1');
  for (const name of readdirSync(tokensJsDir).sort()) {
    if (!name.endsWith('.js')) continue;
    hash.update(name);
    hash.update(readFileSync(join(tokensJsDir, name)));
  }
  return hash.digest('hex');
}

const before = reload ? hashTokensJs() : '';
const result = spawnSync('pnpm', ['--filter', '@eds-evergreen/mobile', 'build'], {
  cwd: repoRoot,
  stdio: 'inherit',
});
if (result.status !== 0) {
  console.error('[push-linked-consumers] @eds-evergreen/mobile assemble failed');
  process.exit(result.status ?? 1);
}

if (reload) {
  if (hashTokensJs() === before) {
    console.log('[push-linked-consumers] token 产物未变 · 跳过 reload');
  } else {
    const sent = await triggerMetroReload({ quiet: true, port: metroPort });
    console.log(
      sent
        ? `[push-linked-consumers] ✓ consumer Metro :${metroPort} reload`
        : `[push-linked-consumers] consumer Metro :${metroPort} 未运行 · 下次启动即为最新`,
    );
  }
}
