import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifestPath = path.join(root, 'android/app/src/main/AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) throw new Error(`Android manifest not found: ${manifestPath}`);
let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION',
];
for (const permission of permissions) {
  if (!xml.includes(`android:name="${permission}"`)) {
    xml = xml.replace('<application', `    <uses-permission android:name="${permission}" />\n    <application`);
  }
}
xml = xml.replace(/<application\b([^>]*)>/, (match, attrs) => {
  let next = attrs;
  if (!/android:icon=/.test(next)) next += ' android:icon="@mipmap/ic_launcher"';
  if (!/android:roundIcon=/.test(next)) next += ' android:roundIcon="@mipmap/ic_launcher"';
  if (!/android:label=/.test(next)) next += ' android:label="YUMY Navigation"';
  return `<application${next}>`;
});
fs.writeFileSync(manifestPath, xml);
console.log('Android manifest permissions configured.');
