import fs from 'node:fs';
import path from 'node:path';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const version = String(pkg.version ?? '');
const match = version.match(/^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/);
if (!match) throw new Error(`Invalid package.json version: ${version}`);
const [, major, minor, patch] = match;
const versionCode = Number(major) * 1000000 + Number(minor) * 1000 + Number(patch);
if (!Number.isSafeInteger(versionCode) || versionCode < 1) throw new Error(`Invalid Android versionCode: ${versionCode}`);

const candidates = [
  path.join('android', 'app', 'build.gradle'),
  path.join('android', 'app', 'build.gradle.kts'),
];
const file = candidates.find(fs.existsSync);
if (!file) throw new Error('Cannot find android/app/build.gradle or build.gradle.kts');
let source = fs.readFileSync(file, 'utf8');
if (file.endsWith('.kts')) {
  if (!/versionCode\s*=/.test(source) || !/versionName\s*=/.test(source)) {
    throw new Error('Expected versionCode and versionName in Android Gradle Kotlin DSL');
  }
  source = source.replace(/versionCode\s*=\s*\d+/, `versionCode = ${versionCode}`);
  source = source.replace(/versionName\s*=\s*"[^"]*"/, `versionName = "${version}"`);
} else {
  if (!/versionCode\s+\d+/.test(source) || !/versionName\s+['"][^'"]*['"]/.test(source)) {
    throw new Error('Expected versionCode and versionName in Android Gradle file');
  }
  source = source.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  source = source.replace(/versionName\s+['"][^'"]*['"]/, `versionName '${version}'`);
}
fs.writeFileSync(file, source);
console.log(`Android version synchronized: versionName=${version}, versionCode=${versionCode}`);
