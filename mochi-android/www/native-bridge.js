import { Capacitor, registerPlugin } from '@capacitor/core';
const FileExport = registerPlugin('FileExport');
if (Capacitor.isNativePlatform()) {
  window.__mochiNativeExport = async (filename, content) => FileExport.save({ filename, content, mimeType: 'application/json' });
}
