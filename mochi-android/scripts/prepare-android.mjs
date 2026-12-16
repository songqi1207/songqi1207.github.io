import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const project = resolve(here, '..');
const bridge = resolve(project, 'android-bridge');
const main = resolve(project, 'android');
const javaDir = resolve(main, 'app/src/main/java/com/mochi/workbench');
await mkdir(javaDir, { recursive: true });
await cp(resolve(bridge, 'MainActivity.java'), resolve(javaDir, 'MainActivity.java'));
await cp(resolve(bridge, 'FileExportPlugin.java'), resolve(javaDir, 'FileExportPlugin.java'));
await cp(resolve(bridge, 'res'), resolve(main, 'app/src/main/res'), { recursive: true, force: true });
const manifestPath = resolve(main, 'app/src/main/AndroidManifest.xml');
let manifest = await readFile(manifestPath, 'utf8');
const appStart = manifest.indexOf('<application');
const appEnd = manifest.indexOf('>', appStart);
if (appStart < 0 || appEnd < 0) throw new Error('Android application manifest is malformed.');
let opening = manifest.slice(appStart, appEnd + 1);
opening = opening.replace(/ android:allowBackup="[^"]*"/g, '').replace(/ android:label="[^"]*"/g, '').replace(/ android:icon="[^"]*"/g, '').replace(/ android:roundIcon="[^"]*"/g, '');
opening = opening.replace('<application', '<application android:allowBackup="false" android:label="@string/app_name" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round"');
manifest = manifest.slice(0, appStart) + opening + manifest.slice(appEnd + 1);
await writeFile(manifestPath, manifest, 'utf8');
const valuesDir = resolve(main, 'app/src/main/res/values');
await mkdir(valuesDir, { recursive: true });
const stringsPath = resolve(valuesDir, 'strings.xml');
let strings = '<resources>\n    <string name="app_name">麻薯工作台</string>\n</resources>\n';
try {
  strings = await readFile(stringsPath, 'utf8');
  const start = strings.indexOf('<string name="app_name">');
  const end = start < 0 ? -1 : strings.indexOf('</string>', start);
  if (start >= 0 && end >= 0) strings = strings.slice(0, start) + '<string name="app_name">麻薯工作台</string>' + strings.slice(end + 9);
  else strings = strings.replace('</resources>', '    <string name="app_name">麻薯工作台</string>\n</resources>');
} catch {}
await writeFile(stringsPath, strings, 'utf8');
console.log('Applied Mochi app label, local-only backup policy, icon and native JSON export plugin.');