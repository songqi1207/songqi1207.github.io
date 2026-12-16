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
manifest = manifest.replace(/<application\\b([^>]*)>/, (match, attrs) => {
  let next = attrs.replace(/\\sandroid:allowBackup="[^"]*"/g, '').replace(/\\sandroid:label="[^"]*"/g, '').replace(/\\sandroid:icon="[^"]*"/g, '').replace(/\\sandroid:roundIcon="[^"]*"/g, '');
  next += ' android:allowBackup="false" android:label="@string/app_name" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round"';
  return '<application' + next + '>';
});
await writeFile(manifestPath, manifest, 'utf8');
const valuesDir = resolve(main, 'app/src/main/res/values');
await mkdir(valuesDir, { recursive: true });
const stringsPath = resolve(valuesDir, 'strings.xml');
let strings = '<resources>\\n    <string name="app_name">麻薯工作台</string>\\n</resources>\\n';
try {
  strings = await readFile(stringsPath, 'utf8');
  if (/<string name="app_name">[\\s\\S]*?<\\/string>/.test(strings)) strings = strings.replace(/<string name="app_name">[\\s\\S]*?<\\/string>/, '<string name="app_name">麻薯工作台</string>');
  else strings = strings.replace('</resources>', '    <string name="app_name">麻薯工作台</string>\\n</resources>');
} catch {}
await writeFile(stringsPath, strings, 'utf8');
console.log('Applied Mochi app label, local-only backup policy, icon and native JSON export plugin.');