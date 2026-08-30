import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Windows launcher provides a guarded, health-checked startup flow', async () => {
  const launcher = await readFile(new URL('../Start-Meridian.ps1', import.meta.url), 'utf8');
  assert.match(launcher, /Node\.js 20 or newer is required/);
  assert.match(launcher, /npm install --ignore-scripts --no-audit --no-fund/);
  assert.match(launcher, /\/api\/health/);
  assert.match(launcher, /Start-Process \$address/);
  assert.match(launcher, /Stop-Process/);
});

test('CMD entry point uses a process-only execution policy bypass', async () => {
  const command = await readFile(new URL('../Start-Meridian.cmd', import.meta.url), 'utf8');
  assert.match(command, /-ExecutionPolicy Bypass/);
  assert.match(command, /Start-Meridian\.ps1/);
});
