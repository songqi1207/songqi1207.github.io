import assert from 'node:assert/strict';
import worker from './worker.mjs';
export class MemoryR2{
 constructor(){this.data=new Map()}
 async put(k,v,options){let b=typeof v==='string'?new TextEncoder().encode(v):new Uint8Array(v);this.data.set(k,{b,meta:options?.httpMetadata})}
 async get(k){let o=this.data.get(k);return o?{body:o.b,httpMetadata:o.meta,size:o.b.length,json:async()=>JSON.parse(new TextDecoder().decode(o.b))}:null}
 async head(k){return this.data.has(k)?{}:null}
 async delete(k){for(const key of Array.isArray(k)?k:[k])this.data.delete(key)}
 async list({prefix}){return {objects:[...this.data.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key})),truncated:false}}
}
export function mockEnv(){const kv=new Map();return {MEDIA:new MemoryR2(),CARDS:{put:async(k,v)=>kv.set(k,v),delete:async k=>kv.delete(k),get:async k=>kv.get(k)},CREATOR_KEY:'test-only-long-key',ALLOWED_ORIGINS:'https://songqi1207.github.io,http://127.0.0.1:8788'}}
export async function run(){const env={...mockEnv(),CREATOR_CODE_REQUIRED:'true'},origin='https://greeting.test',site='https://songqi1207.github.io';
 const req=(path,method='GET',key,body,orig=site)=>worker.fetch(new Request(origin+path,{method,headers:{Origin:orig,...(key?{Authorization:'Bearer '+key}:{})},body}),env);
 const data=(template='secret-parcel',config={to:'小满',from:'朋友',letter:'祝福'.repeat(900),handwriting:[[{x:.2,y:.3,t:0,p:.5},{x:.7,y:.6,t:117,p:.7}]]},files=[])=>{const f=new FormData();f.append('data',JSON.stringify({template,config}));for(const [slot,file] of files)f.append(slot,file);return f};
 assert.equal((await req('/health')).status,200);assert.equal((await req('/cards','POST','wrong',data())).status,401);assert.equal((await req('/health','GET',null,null,'https://evil.example')).status,403);
 const jpeg=new File([Uint8Array.from([255,216,255,224,0,0,0,255,217])],'image.jpg',{type:'image/jpeg'});
 const fake=new File(['<svg>bad</svg>'],'bad.jpg',{type:'image/jpeg'});
 assert.equal((await req('/cards','POST',env.CREATOR_KEY,data('secret-parcel',{to:'A'},[['photo',fake]]))).status,400);
 const audio=new File([Uint8Array.from([73,68,51,1,2,3,4,5])],'hello.mp3',{type:'audio/mpeg'});
 let r=await req('/cards','POST',env.CREATOR_KEY,data(undefined,undefined,[['photo',jpeg],['voice',audio]]));assert.equal(r.status,201);const a=await r.json();assert.match(a.id,/^[\w-]{16}$/);assert.equal(a.editToken.length,32);assert.equal(a.config.letter.length,1800);
 const path='/cards/'+a.id;let read=await(await req(path)).json();assert.equal(read.config.to,'小满');assert.ok(!read.editToken&&!read.editHash);assert.equal(read.config.handwriting[0][1].t,117);
 const media=new URL(read.config.photo).pathname;assert.equal((await req(media)).headers.get('content-type'),'image/jpeg');
 assert.equal((await req(path,'PUT','wrong',data())).status,403);
 r=await req(path,'PUT',a.editToken,data('secret-parcel',{...a.config,to:'更新姓名'}));assert.equal(r.status,200);assert.equal((await r.json()).id,a.id);assert.equal((await(await req(path)).json()).config.to,'更新姓名');
 for(const t of ['winter-snowglobe','starry-christmas']){r=await req('/cards','POST',env.CREATOR_KEY,data(t,{to:'测试',wish:'圣诞快乐',photos:[]}));assert.equal(r.status,201);assert.equal((await r.json()).template,t)}
 assert.equal((await req('/cards','POST',env.CREATOR_KEY,data('invalid'))).status,400);assert.equal((await req('/cards','POST',env.CREATOR_KEY,data('secret-parcel',{to:'a',photo:'javascript:alert(1)'}))).status,400);
 assert.equal((await req(path,'DELETE',a.editToken)).status,200);assert.equal((await req(path)).status,404);assert.equal((await req(media)).status,404);
 console.log('API: authorization, 3 templates, long text, handwriting, photo+voice, same-ID edit, read, validation, CORS and removal PASS') }
if(process.argv[1]?.endsWith('/test.mjs'))await run();
