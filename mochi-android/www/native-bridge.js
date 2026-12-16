import { Capacitor, registerPlugin } from '@capacitor/core';
const FileExport = registerPlugin('FileExport');
if (Capacitor.isNativePlatform()) {
  window.__mochiNativeExport = async (filename, content) => FileExport.save({ filename, content, mimeType: 'application/json' });
}

import { LocalNotifications } from '@capacitor/local-notifications';
if (Capacitor.isNativePlatform()) {
 document.documentElement.classList.add('mochi-native');
 window.__mochiReminders = async (items, request) => {
  let permission=await LocalNotifications.checkPermissions();
  if(request&&permission.display!=='granted')permission=await LocalNotifications.requestPermissions();
  if(permission.display!=='granted')return {granted:false,count:0};
  const pending=await LocalNotifications.getPending();
  const old=pending.notifications.filter(n=>n.extra?.mochiSupplement===true);
  if(old.length)await LocalNotifications.cancel({notifications:old.map(n=>({id:n.id}))});
  const notifications=items.filter(i=>new Date(i.at).getTime()>Date.now()+1000).map((i,index)=>({id:620000+index,title:'麻薯工作台 · 照顾好自己',body:'有一项补剂计划，记得打开工作台确认。',schedule:{at:new Date(i.at),allowWhileIdle:true},extra:{mochiSupplement:true}}));
  if(notifications.length)await LocalNotifications.schedule({notifications});
  return {granted:true,count:notifications.length};
 };
 window.dispatchEvent(new Event('mochi-native-ready'));
}
