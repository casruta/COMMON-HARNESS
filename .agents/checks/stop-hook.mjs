import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const input = JSON.parse(readFileSync(0, 'utf8'));
const validator = fileURLToPath(new URL('../../.claude/scripts/validate-active-steps.mjs', import.meta.url));
const check = spawnSync(process.execPath, [validator, '--codex', '--quiet'], {
  cwd: input.cwd || process.cwd(),
  encoding: 'utf8',
});

if (check.status === 0) {
  console.log('{}');
} else {
  const output = (check.stderr || check.stdout || check.error?.message || '').trim();
  const reason = 'Phase output validation failed. Run node .claude/scripts/validate-active-steps.mjs --codex for details. ' + output.slice(-1500);
  console.log(JSON.stringify(input.stop_hook_active ? { systemMessage: reason } : { decision: 'block', reason }));
}
