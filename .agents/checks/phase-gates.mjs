import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const artifacts = {
  'phase1-requirements': 'requirements.md',
  'phase2-planning': 'plan.md',
  'phase3-architecture': 'architecture.md',
  'phase4-prototyping': 'prototype-report.md',
  'phase5-development': 'development-report.md',
  'phase6-user-testing': 'test-results.md',
  'phase7-user-acceptance': 'sign-off.md',
};
const phases = [...Object.keys(artifacts), 'phase8-deployment'];
const reviewAreas = ['application-controls', 'dependencies', 'secret-handling', 'deployment-config'];
const generated = new Set(['.git', '.ai', 'node_modules', 'dist', 'build', 'coverage', '.cache', '.vite', '.lighthouseci', '.DS_Store']);
const extraArtifacts = {
  'phase5-development': ['defensive-review.json'],
  'phase6-user-testing': ['test-plan.md'],
  'phase7-user-acceptance': ['uat-script.md'],
  'phase8-deployment': ['runbook.md', 'release-notes.md', 'defensive-review.json'],
};
const text = value => typeof value === 'string' && value.trim().length > 0;
const result = (name, errors) => ({ name, ok: !errors.length, exit: errors.length ? 1 : 0, output: errors.join('\n') });

function outputPath(phase, file) {
  return join('phases', phase, 'output', file);
}

export function codexPrerequisites(root, phase) {
  const index = phases.indexOf(phase);
  if (index === 0) {
    const dir = join('phases', phase, 'inputs');
    const hasInputs = existsSync(join(root, dir)) && readdirSync(join(root, dir), { withFileTypes: true })
      .some(entry => entry.isFile() && !entry.name.startsWith('.') && statSync(join(root, dir, entry.name)).size);
    return [result('Requirements inputs', hasInputs ? [] : [`Add a nonempty input document under ${dir}.`])];
  }

  const prior = phases[index - 1];
  const output = outputPath(prior, artifacts[prior]);
  const file = join(root, output);
  const hasArtifact = existsSync(file) && statSync(file).isFile() && text(readFileSync(file, 'utf8'));
  return [result(`Previous phase deliverable (${prior})`, hasArtifact ? [] : [`Missing or empty ${output}.`])];
}

export function appFingerprint(root) {
  const digest = createHash('sha256');
  let files = 0;

  function walk(directory, prefix) {
    const entries = readdirSync(directory, { withFileTypes: true });
    entries.sort((a, b) => (a.name > b.name) - (a.name < b.name));
    for (const entry of entries) {
      const name = entry.name;
      const localEnv = /^\.env(?:\.|$)/.test(name) && name !== '.env.example';
      if (generated.has(name) || localEnv || /\.(pem|key|p12|pfx)$/.test(name)) continue;
      const file = join(directory, name);
      const relative = prefix + name;
      if (entry.isDirectory()) {
        walk(file, relative + '/');
      } else if (entry.isFile() || entry.isSymbolicLink()) {
        const hash = createHash('sha256')
          .update(entry.isSymbolicLink() ? readlinkSync(file) : readFileSync(file)).digest('hex');
        digest.update(JSON.stringify([relative, entry.isSymbolicLink(), hash]));
        files++;
      }
    }
  }

  walk(join(root, 'app'), '');
  if (!files) throw new Error('app/ contains no reviewable files.');
  return digest.digest('hex');
}

export function checkDefensiveReview(root, phase) {
  const name = 'Defensive review evidence for current app snapshot';
  const path = outputPath(phase, 'defensive-review.json');
  let report;
  let fingerprint;
  try {
    report = JSON.parse(readFileSync(join(root, path), 'utf8'));
    fingerprint = appFingerprint(root);
  } catch (error) {
    return result(name, [`Read ${path} and fingerprint app/: ${error.message}`]);
  }

  const errors = [];
  if (report?.appSha256 !== fingerprint) errors.push('The report does not match the current app fingerprint.');
  if (!text(report?.reviewer)) errors.push('Record who performed the review.');
  for (const area of reviewAreas) {
    const check = report?.checks?.[area];
    if (!['pass', 'not-applicable'].includes(check?.status) || !text(check?.evidence) ||
        (area === 'application-controls' && check.status !== 'pass')) {
      errors.push(`Record a passing check or justified exemption for ${area} (application controls must pass).`);
    }
  }
  if (!Array.isArray(report?.findings)) {
    errors.push('Record a findings array (empty when the review found none).');
  } else {
    for (const [index, finding] of report.findings.entries()) {
      if (!text(finding?.id) || !['low', 'medium', 'high', 'critical'].includes(finding?.severity) ||
          !['open', 'resolved'].includes(finding?.status) || !text(finding?.evidence)) {
        errors.push(`Finding ${index + 1} needs an ID, severity, status, and evidence.`);
      } else if (['high', 'critical'].includes(finding.severity) && finding.status !== 'resolved') {
        errors.push(`${finding.id}: unresolved ${finding.severity} finding.`);
      }
    }
  }
  return result(name, errors);
}

export function changedPhases(files) {
  const paths = new Set(files);
  return phases.filter(phase => [artifacts[phase], ...(extraArtifacts[phase] ?? [])]
    .filter(Boolean).some(file => paths.has(`phases/${phase}/output/${file}`)));
}

function checkChangedPhases(base) {
  if (!/^[0-9a-f]{40}$/.test(base ?? '')) throw new Error('Supply the base commit SHA.');
  const diff = spawnSync('git', ['diff', '--name-only', '--diff-filter=ACMR', '-z', base, 'HEAD', '--', 'phases/'], { encoding: 'utf8' });
  if (diff.status !== 0) throw new Error(diff.stderr || 'Could not compare phase outputs.');
  const changed = changedPhases(diff.stdout.split('\0'));
  if (!changed.length) console.log('No phase deliverables changed.');
  for (const phase of changed) {
    const gate = spawnSync(process.execPath, ['.claude/scripts/check-step-gates.mjs', phase, '--codex'], { stdio: 'inherit' });
    if (gate.status !== 0) process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [, , command, base] = process.argv;
    if (command === '--fingerprint') console.log(appFingerprint(process.cwd()));
    else if (command === '--check-changed') checkChangedPhases(base);
    else throw new Error('Usage: node .agents/checks/phase-gates.mjs --fingerprint | --check-changed <base-sha>');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
