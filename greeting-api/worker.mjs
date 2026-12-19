const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const TEMPLATES=new Set(['secret-parcel','winter-snowglobe','starry-christmas','magic-shadow','frost-branch-letter']);
const ID=/^[A-Za-z0-9_-]{16}$/,TOKEN=/^[A-Za-z0-9_-]{32}$/;
const TYPES={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','audio/mpeg':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/ogg':'ogg','audio/mp4':'m4a','audio/aac':'aac','audio/webm':'webm'};
const MAX_TOTAL=24*1024*1024;const MAX_JSON=512*1024;
function random(n){const a=crypto.getRandomValues(new Uint8Array(n));let s='';for(let i=0;i<n;i++)s+=ALPHABET[a[i]&63];return s}
async function hash(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')}
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let c=0;for(let i=0;i<a.length;i++)c|=a.charCodeAt(i)^b.charCodeAt(i);return c===0}
const fail=(status,message)=>Object.assign(new Error(message),{status});
function text(v,max,required=false){if(v==null)v='';if(typeof v!=='string'||v.length>max||required&&!v.trim())throw fail(400,'请检查必填项或文字长度');return v.trim()}
function url(v){v=text(v,2048);if(!v)return '';try{let u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}throw fail(400,'素材链接必须是 HTTPS')}
function list(v,max,len){if(!Array.isArray(v))return [];if(v.length>max)throw fail(400,'素材或文本数量超限');return v.map(x=>text(x,len))}
function ink(v){if(v==null)return null;if(!Array.isArray(v)||v.length>50)throw fail(400,'笔迹数据无效');let count=0;return v.map(s=>{if(!Array.isArray(s)||!s.length||s.length>300)throw fail(400,'笔迹数据无效');count+=s.length;if(count>6000)throw fail(400,'笔迹过长');return s.map(p=>{if(!p||![p.x,p.y,p.t,p.p].every(Number.isFinite)||p.x<0||p.x>1||p.y<0||p.y>1||p.t<0||p.t>86400000||p.p<0||p.p>1)throw fail(400,'笔迹数据无效');return {x:p.x,y:p.y,t:p.t,p:p.p}})})}
function sanitize(raw,template){if(!raw||typeof raw!=='object'||Array.isArray(raw))throw fail(400,'定制内容无效');let c={to:text(raw.to,24,true),from:text(raw.from,40),letter:text(raw.letter,3500),wish:text(raw.wish,500),photo:url(raw.photo),background:url(raw.background),foreground:url(raw.foreground),photos:list(raw.photos,6,2048).map(url).filter(Boolean),voice:url(raw.voice),music:url(raw.music),handwriting:ink(raw.handwriting),date:text(raw.date,50),clues:list(raw.clues,3,240),captions:list(raw.captions,6,200),code:text(raw.code,60),secret:text(raw.secret,1500)};
 
 return c}
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
function cors(res,origin,allowed){if(origin&&allowed.includes(origin)){res.headers.set('Access-Control-Allow-Origin',origin);res.headers.set('Vary','Origin');res.headers.set('Access-Control-Allow-Methods','GET, POST, PUT, DELETE, OPTIONS');res.headers.set('Access-Control-Allow-Headers','Authorization, Content-Type');res.headers.set('Access-Control-Max-Age','600')}return res}
function publicCard(x){return {id:x.id,template:x.template,config:x.config,updatedAt:x.updatedAt}}
async function read(env,id){const o=await env.MEDIA.get('cards/'+id+'.json');if(!o)throw fail(404,'这张贺卡不存在或已撤销');return o.json()}
async function save(env,x){await env.MEDIA.put('cards/'+x.id+'.json',JSON.stringify(x),{httpMetadata:{contentType:'application/json'}});try{await env.CARDS.put('card:'+x.id,JSON.stringify({template:x.template,updatedAt:x.updatedAt}))}catch(e){console.warn('KV index update failed')}}
function checkSignature(bytes,mime){let a=new Uint8Array(bytes),ascii=(i,s)=>Array.from(s).every((v,j)=>a[i+j]===v.charCodeAt(0));if(mime==='image/jpeg')return a[0]===255&&a[1]===216&&a[2]===255;if(mime==='image/png')return a[0]===137&&ascii(1,'PNG')&&a[4]===13&&a[5]===10;if(mime==='image/webp')return ascii(0,'RIFF')&&ascii(8,'WEBP');if(mime.includes('wav'))return ascii(0,'RIFF')&&ascii(8,'WAVE');if(mime==='audio/mpeg')return ascii(0,'ID3')||a[0]===255&&(a[1]&224)===224;if(mime==='audio/ogg')return ascii(0,'OggS');if(mime==='audio/mp4')return ascii(4,'ftyp');if(mime==='audio/aac')return a[0]===255&&(a[1]&246)===240;if(mime==='audio/webm')return a[0]===26&&a[1]===69&&a[2]===223&&a[3]===163;return false}
async function parse(req){const ct=req.headers.get('content-type')||'';const declared=Number(req.headers.get('content-length')||0);if(declared>MAX_TOTAL+MAX_JSON+65536)throw fail(413,'上传文件总量不能超过 24MB');if(!ct.startsWith('multipart/form-data'))throw fail(415,'请求格式无效');const buffer=await req.arrayBuffer();if(buffer.byteLength>MAX_TOTAL+MAX_JSON+65536)throw fail(413,'上传文件总量不能超过 24MB');const form=await new Response(buffer,{headers:{'Content-Type':ct}}).formData();let raw=form.get('data');if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_JSON)throw fail(400,'定制数据过大或无效');try{return {data:JSON.parse(raw),form}}catch{throw fail(400,'定制数据格式错误')}}
async function uploads(form,config,id,env,base,template,created){let total=0,items=[];const slots=template==='secret-parcel'?new Set(['photo','background','foreground','voice','music']):(template==='winter-snowglobe'||template==='starry-christmas'||template==='magic-shadow'||template==='frost-branch-letter')?new Set(['photo','voice','music']):new Set();for(const [name,file] of form){if(name==='data')continue;if(!slots.has(name)||typeof file==='string'||!file.size||!TYPES[file.type])throw fail(400,'不支持该素材格式');if(name.startsWith('photo')||name==='background'||name==='foreground'){if(!file.type.startsWith('image/')||file.size>4*1024*1024)throw fail(413,'单张图片不能超过 4MB')}else if(!file.type.startsWith('audio/')||file.size>8*1024*1024)throw fail(413,'单个音频不能超过 8MB');total+=file.size;if(total>MAX_TOTAL)throw fail(413,'上传文件总量不能超过 24MB');items.push([name,file])}
 const counts={};for(const [name,file] of items){counts[name]=(counts[name]||0)+1;if(counts[name]>(name==='photo'&&(template==='winter-snowglobe'||template==='starry-christmas'||template==='magic-shadow'||template==='frost-branch-letter')?6:1))throw fail(400,'素材太多')}
 if((template==='winter-snowglobe'||template==='starry-christmas'||template==='magic-shadow'||template==='frost-branch-letter')&&counts.photo){if(config.photos.length+counts.photo>6)throw fail(400,'照片最多六张')}
 // Validate every file before persisting.
 const ready=[];for(const [name,file] of items){let b=await file.arrayBuffer();if(!checkSignature(b,file.type))throw fail(400,'素材内容与文件类型不匹配');ready.push([name,file,b])}
 for(const [name,file,b] of ready){const key='media/'+id+'/'+random(24)+'.'+TYPES[file.type];await env.MEDIA.put(key,b,{httpMetadata:{contentType:file.type}});created.push(key);const src=base+'/'+key;if(name==='photo'&&(template==='winter-snowglobe'||template==='starry-christmas'||template==='magic-shadow'||template==='frost-branch-letter'))config.photos.push(src);else config[name]=src}
}
async function route(req,env){const u=new URL(req.url),path=u.pathname.replace(/\/$/,'')||'/',method=req.method;
 const codeRequired=env.CREATOR_CODE_REQUIRED==='true';
 if(path==='/health'&&method==='GET')return json({ok:!!(env.MEDIA&&env.CARDS&&(!codeRequired||env.CREATOR_KEY)),service:'greeting-api',version:5,features:{starMedia:true,shadowMedia:true,frostMedia:true,creationCodeRequired:codeRequired}});
 if(!env.MEDIA||!env.CARDS||(codeRequired&&!env.CREATOR_KEY))throw fail(503,'制卡服务尚未配置');
 const media=path.match(/^\/media\/([A-Za-z0-9_-]{16})\/([A-Za-z0-9_-]{24}\.[a-z0-9]{2,4})$/);
 if(media&&(method==='GET'||method==='HEAD')){const o=await env.MEDIA.get(path.slice(1));if(!o)throw fail(404,'素材不存在');const headers=new Headers({'Content-Type':o.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, max-age=300','X-Content-Type-Options':'nosniff','Content-Disposition':'inline','Accept-Ranges':'none'});return new Response(method==='HEAD'?null:o.body,{headers})}
 const m=path.match(/^\/cards\/([A-Za-z0-9_-]{16})$/);
 if(m&&method==='GET')return json(publicCard(await read(env,m[1])));
 const create=path==='/cards'&&method==='POST',update=m&&method==='PUT',remove=m&&method==='DELETE';
 if(!create&&!update&&!remove)throw fail(404,'接口不存在');
 const auth=req.headers.get('authorization')?.replace(/^Bearer /,'')||'';
 let existing=null,id,editToken;
 if(create){if(codeRequired&&!equal(await hash(auth),await hash(env.CREATOR_KEY)))throw fail(401,'制卡码不正确');do{id=random(16)}while(await env.MEDIA.head('cards/'+id+'.json'));editToken=random(32)}
 else{id=m[1];existing=await read(env,id);if(!TOKEN.test(auth)||!equal(await hash(auth),existing.editHash))throw fail(403,'编辑凭证无效')}
 if(remove){await env.MEDIA.delete('cards/'+id+'.json');try{await env.CARDS.delete('card:'+id)}catch{}let cursor;do{let p=await env.MEDIA.list({prefix:'media/'+id+'/',cursor});if(p.objects.length)await env.MEDIA.delete(p.objects.map(x=>x.key));cursor=p.truncated?p.cursor:undefined}while(cursor);return json({ok:true})}
 const {data,form}=await parse(req);let template=data?.template;if(!TEMPLATES.has(template)||existing&&existing.template!==template)throw fail(400,'请选择支持的贺卡模板');
 let config=sanitize(data.config,template),created=[];
 try{await uploads(form,config,id,env,u.origin,template,created);let x={id,template,config,editHash:existing?.editHash||await hash(editToken),updatedAt:new Date().toISOString()};await save(env,x);return json({...publicCard(x),...(create?{editToken}:{})},create?201:200)}catch(e){if(created.length)try{await env.MEDIA.delete(created)}catch{}throw e}
}
export default {async fetch(req,env){const allowed=(env.ALLOWED_ORIGINS||'https://songqi1207.github.io').split(',').map(s=>s.trim()),origin=req.headers.get('origin');if(origin&&!allowed.includes(origin))return json({error:'不允许的网站来源'},403);if(req.method==='OPTIONS')return cors(new Response(null,{status:204}),origin,allowed);try{return cors(await route(req,env),origin,allowed)}catch(e){if(!e.status)console.error('Request failed:',e.name);return cors(json({error:e.status?e.message:'服务暂时不可用，请稍后重试'},e.status||500),origin,allowed)}}};

