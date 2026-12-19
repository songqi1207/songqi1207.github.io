import assert from 'node:assert/strict';
import worker from './worker.mjs';
import {mockEnv} from './test.mjs';
const env=mockEnv();delete env.CREATOR_KEY;
const req=(path,method='GET',body,key)=>worker.fetch(new Request('https://test.invalid'+path,{method,headers:{Origin:'https://songqi1207.github.io',...(key?{Authorization:'Bearer '+key}:{})},body}),env);
const f=(template,to='测试')=>{let d=new FormData();d.append('data',JSON.stringify({template,config:{to,letter:'测试祝福'}}));d.append('music',new File([Uint8Array.from([73,68,51,1,2,3,4,5])],'test.mp3',{type:'audio/mpeg'}));return d};
let h=await(await req('/health')).json();assert(h.ok&&h.features.creationCodeRequired===false);
for(const template of ['secret-parcel','winter-snowglobe','starry-christmas','magic-shadow','frost-branch-letter']){
 let r=await req('/cards','POST',f(template));assert.equal(r.status,201,template);let a=await r.json();let path='/cards/'+a.id;assert.equal((await(await req(path)).json()).config.to,'测试');assert.equal((await req(path,'PUT',f(template,'未授权'))).status,403);assert.equal((await req(path,'PUT',f(template,'已修改'),a.editToken)).status,200);assert.equal((await req(path,'DELETE')).status,403);assert.equal((await req(path,'DELETE',undefined,a.editToken)).status,200);console.log(template,'no-code create + protected edit/delete PASS');
}
