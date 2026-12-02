// Publishes packages/react to GitHub Packages (private).
// GitHub's registry only accepts packages scoped to the repo owner, so the workspace package
// "@miz/react" is published as "@zakariabrahimi/miz-react". Consumers alias it back:
//   "@miz/react": "npm:@zakariabrahimi/miz-react@^0.2.0"
// Usage: node scripts/publish-react.mjs [--dry-run]
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PUBLISHED_NAME = '@zakariabrahimi/miz-react';
const REGISTRY = 'https://npm.pkg.github.com';
const dryRun = process.argv.includes('--dry-run');
const root = new URL('../packages/react/', import.meta.url).pathname;
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

function alreadyPublished(version) {
  try {
    const out = execFileSync('npm', ['view', `${PUBLISHED_NAME}@${version}`, 'version', `--registry=${REGISTRY}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return out.trim() === version;
  } catch {
    return false;
  }
}

if (!dryRun && alreadyPublished(pkg.version)) {
  console.log(`${PUBLISHED_NAME}@${pkg.version} is already published; nothing to do.`);
  process.exit(0);
}

const stage = mkdtempSync(join(tmpdir(), 'miz-react-'));
cpSync(join(root, 'dist'), join(stage, 'dist'), { recursive: true });
for (const f of ['README.md', 'CHANGELOG.md']) {
  try {
    cpSync(join(root, f), join(stage, f));
  } catch {
    /* optional */
  }
}
const { devDependencies: _dev, scripts: _scripts, ...rest } = pkg;
const published = { ...rest, name: PUBLISHED_NAME, publishConfig: { registry: REGISTRY, access: 'restricted' } };
writeFileSync(join(stage, 'package.json'), JSON.stringify(published, null, 2) + '\n');

execFileSync('npm', ['publish', ...(dryRun ? ['--dry-run'] : []), `--registry=${REGISTRY}`], { cwd: stage, stdio: 'inherit' });
if (!dryRun) {
  // Tag the release so it is visible in git and on GitHub.
  execFileSync('git', ['tag', `react-v${pkg.version}`], { stdio: 'inherit' });
  execFileSync('git', ['push', 'origin', `react-v${pkg.version}`], { stdio: 'inherit' });
}
rmSync(stage, { recursive: true, force: true });
console.log(`${dryRun ? '[dry run] ' : ''}published ${PUBLISHED_NAME}@${pkg.version}`);
