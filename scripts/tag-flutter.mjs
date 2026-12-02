// Creates the git tag flutter-v<version> for packages/flutter when pubspec.yaml has a new version.
// Apps pin it with `ref: flutter-v<version>` in their pubspec git dependency.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pubspec = readFileSync(new URL('../packages/flutter/pubspec.yaml', import.meta.url), 'utf8');
const version = pubspec.match(/^version:\s*(\S+)/m)?.[1];
if (!version) throw new Error('No version in packages/flutter/pubspec.yaml');
const tag = `flutter-v${version}`;
const exists = execFileSync('git', ['ls-remote', '--tags', 'origin', tag], { encoding: 'utf8' }).trim();
if (exists) {
  console.log(`${tag} already exists; nothing to do.`);
} else {
  execFileSync('git', ['tag', tag], { stdio: 'inherit' });
  execFileSync('git', ['push', 'origin', tag], { stdio: 'inherit' });
  console.log(`created ${tag}`);
}
