import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { appFingerprint, changedPhases, checkDefensiveReview } from './phase-gates.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const gates = join(repo, '.claude/scripts/check-step-gates.mjs');

function project(t, files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'common harness '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path, contents) => {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  };
  for (const [path, contents] of Object.entries(files)) write(path, contents);
  return { root, write };
}

function runGate(root, phase, ...flags) {
  const result = spawnSync(process.execPath, [gates, phase, '--root', root, '--json', ...flags], { cwd: root, encoding: 'utf8' });
  assert.ok(result.stdout, result.stderr);
  return { status: result.status, ...JSON.parse(result.stdout) };
}

function fixtureReport(root) {
  return {
    appSha256: appFingerprint(root),
    reviewer: 'Test fixture',
    checks: Object.fromEntries(['application-controls', 'dependencies', 'secret-handling', 'deployment-config']
      .map(area => [area, { status: 'pass', evidence: 'Fixture evidence' }])),
    findings: [],
  };
}

test('Phase 1 preflight requires actual input', t => {
  const { root, write } = project(t, { 'phases/phase1-requirements/inputs/.gitkeep': '' });
  assert.equal(runGate(root, 'phase1-requirements', '--codex', '--preflight').status, 1);
  write('phases/phase1-requirements/inputs/brief.md', 'Test project brief');
  assert.equal(runGate(root, 'phase1-requirements', '--codex', '--preflight').status, 0);
  assert.equal(runGate(root, 'phase1-requirements', '--codex').status, 1);
});

test('Codex rejects missing handoffs and a silent Phase 6 pass', t => {
  const { root, write } = project(t);
  const missing = runGate(root, 'phase6-user-testing', '--codex');
  assert.match(missing.results[0].output, /development-report\.md/);
  assert.equal(missing.status, 1);
  write('phases/phase5-development/output/development-report.md', '# Development report');
  const noPlan = runGate(root, 'phase6-user-testing', '--codex');
  assert.equal(noPlan.status, 1);
  assert.match(noPlan.results[1].output, /test-plan\.md/);
  assert.equal(runGate(root, 'phase6-user-testing').status, 0);
  assert.equal(runGate(root, 'phase7-user-acceptance', '--codex', '--preflight').status, 1);
});

test('the defensive review gate rejects missing, incomplete, stale, or unresolved evidence', t => {
  const { root, write } = project(t, { 'app/server/index.js': 'export const ready = true;' });
  const phase = 'phase5-development';
  const output = `phases/${phase}/output/defensive-review.json`;
  assert.equal(checkDefensiveReview(root, phase).ok, false);
  const report = fixtureReport(root);
  write(output, JSON.stringify(report));
  assert.equal(checkDefensiveReview(root, phase).ok, true);
  write('app/.env.local', 'SECRET=fixture');
  assert.equal(checkDefensiveReview(root, phase).ok, true);
  delete report.checks.dependencies;
  write(output, JSON.stringify(report));
  assert.match(checkDefensiveReview(root, phase).output, /dependencies/);
  report.checks.dependencies = { status: 'pass', evidence: 'Fixture check' };
  report.findings.push({ id: 'TEST-1', severity: 'high', status: 'open', evidence: 'Fixture finding' });
  write(output, JSON.stringify(report));
  assert.match(checkDefensiveReview(root, phase).output, /unresolved high/);
  report.findings[0].status = 'resolved';
  write(output, JSON.stringify(report));
  assert.equal(checkDefensiveReview(root, phase).ok, true);
  write('app/server/index.js', 'export const ready = false;');
  assert.match(checkDefensiveReview(root, phase).output, /fingerprint/);
});

test('later Codex phase gates consume defensive reports without invoking upstream review pipelines', t => {
  const { root } = project(t, {
    'app/main.js': 'console.log("fixture");',
    'phases/phase4-prototyping/output/prototype-report.md': '# Prototype',
    'phases/phase7-user-acceptance/output/sign-off.md': '# Sign-off fixture',
  });
  for (const [phase, flags] of [['phase5-development', []], ['phase8-deployment', ['--preflight']]]) {
    const check = runGate(root, phase, '--codex', ...flags);
    assert.equal(check.status, 1);
    assert.ok(check.results.some(result => !result.ok && result.name.startsWith('Defensive review')));
    assert.ok(check.results.every(result => !/redteam|blueteam/i.test(result.name)));
  }
});

test('the phase report validator recognizes the Codex review section', t => {
  const skill = 'phase5-development';
  const template = readFileSync(join(repo, '.claude/skills', skill, 'output-template.md'), 'utf8');
  const headings = [...template.matchAll(/^## REQUIRED: (.+)$/gm)].map(match => match[1]);
  const report = headings.map(heading => {
    const name = heading === 'blueteam Final Report' ? 'Defensive Review' : heading;
    return `## ${name}\n\n| Item | Evidence |\n| --- | --- |\n| Fixture | Test |\n`;
  }).join('\n');
  const path = `phases/${skill}/output/development-report.md`;
  const { root } = project(t, { [path]: report });
  const validator = join(repo, '.claude/scripts/validate-active-steps.mjs');
  assert.equal(spawnSync(process.execPath, [validator, '--codex'], { cwd: root }).status, 0);
  assert.equal(spawnSync(process.execPath, [validator], { cwd: root }).status, 1);
});

test('pull request checks select changed deliverables, including split phases and review reports', () => {
  assert.deepEqual(changedPhases([
    'phases/phase8-deployment/output/defensive-review.json',
    'phases/phase1-requirements/inputs/brief.md',
    'phases/phase5-development/output/defensive-review.json',
    'phases/phase6-user-testing/output/test-plan.md',
    'phases/phase6-user-testing/output/test-results.md',
    'phases/phase7-user-acceptance/output/uat-script.md',
  ]), ['phase5-development', 'phase6-user-testing', 'phase7-user-acceptance', 'phase8-deployment']);
});

test('the local hook blocks once and reports a persistent failure without looping', t => {
  const { root, write } = project(t);
  const hook = join(repo, '.agents/checks/stop-hook.mjs');
  const run = active => {
    const result = spawnSync(process.execPath, [hook], {
      cwd: root,
      encoding: 'utf8',
      input: JSON.stringify({ cwd: root, stop_hook_active: active }),
    });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  assert.deepEqual(run(false), {});
  write('phases/phase1-requirements/output/requirements.md', '# Invalid fixture');
  assert.equal(run(false).decision, 'block');
  assert.match(run(true).systemMessage, /validation failed/);
});
