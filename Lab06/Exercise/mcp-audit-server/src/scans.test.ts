import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { scanEnvLeaks, scanWcagButtons, type Scope } from './scans.js';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'lab06-audit-'));
  await mkdir(join(root, 'web', 'src'), { recursive: true });
  execFileSync('git', ['init', '-q'], { cwd: root });
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});
it('reports secret locations, tracked files and legacy URLs without values', async () => {
  await writeFile(join(root, 'web', 'src', 'config.ts'), [
    'const PUSHER_SECRET = "synthetic-private-123";',
    'const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;',
    'const MONGODB_URI = "replace-me";',
    'const legacy = "https://fixture.herokuapp.com";',
  ].join('\n'));
  await writeFile(join(root, 'web', '.env.local'), 'fixture');
  await writeFile(join(root, 'web', '.env.example'), 'fixture');
  execFileSync('git', ['add', 'web/.env.local'], { cwd: root });
  const result = await scanEnvLeaks('web', root);
  expect(result.map(({ rule, line }) => [rule, line])).toEqual([
    ['hardcoded-secret', 1], ['legacy-heroku-url', 4], ['tracked-sensitive-config', 0],
  ]);
  expect(JSON.stringify(result)).not.toContain('synthetic-private-123');
});
it('identifies JSX controls by accessible name and markup', async () => {
  await writeFile(join(root, 'web', 'src', 'Fixture.tsx'), [
    '<div onClick={go} />;', '<button><Icon /></button>;', '<button />;',
    '<button aria-label="Next" />;', '<button data-toggle>Play</button>;',
  ].join('\n'));
  expect((await scanWcagButtons('web', root)).map(({ rule }) => rule)).toEqual([
    'nonsemantic-click-target', 'review-button-name', 'missing-button-name', 'missing-toggle-state',
  ]);
});
it('rejects scope traversal', async () => {
  await expect(scanEnvLeaks('../' as Scope, root)).rejects.toThrow('Unsupported scope');
});
