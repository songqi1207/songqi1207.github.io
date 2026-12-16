import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const project = resolve(here, '..');
const repository = resolve(project, '..');
const sourcePath = resolve(repository, 'workbench/index.html');
const outputDir = resolve(project, 'www');
let html = await readFile(sourcePath, 'utf8');
const exportPattern = /function exportData\(\)\s*\{[\s\S]*?\n\}/;
if (!exportPattern.test(html)) throw new Error('Could not find the existing exportData() function.');
const nativeExport = [
  'function exportData(){',
  " const filename='mochi-workbench-'+TODAY+'.json';",
  ' const content=JSON.stringify(state,null,2);',
  " if(typeof window.__mochiNativeExport==='function'){",
  '  window.__mochiNativeExport(filename,content)',
  "   .then(result=>showToast('JSON 备份已保存到 '+(result?.location||'下载目录'))) ",
  "   .catch(error=>showToast('导出失败：'+(error?.message||'请重试')));",
  '  return;',
  ' }',
  " const blob=new Blob([content],{type:'application/json'});",
  ' const url=URL.createObjectURL(blob);',
  " const a=document.createElement('a');",
  ' a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();',
  ' setTimeout(()=>URL.revokeObjectURL(url),1000);',
  " showToast('JSON 备份已生成');",
  '}'
].join('\n');
html = html.replace(exportPattern, nativeExport);
html = html.replace(/V0\.11/g, 'APP 1.0').replace(/麻薯工作台 · 0\.11/g, '麻薯工作台 · APP 1.0');
if (!html.includes('type="module" src="./native-bridge.js"')) {
  html = html.replace('</body>', '<script type="module" src="./native-bridge.js"></script>\n</body>');
}
await mkdir(outputDir, { recursive: true });
await writeFile(resolve(outputDir, 'index.html'), html, 'utf8');
console.log('Built local offline HTML from workbench/index.html');