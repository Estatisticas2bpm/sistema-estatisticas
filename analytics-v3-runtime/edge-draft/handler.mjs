// Draft Web Request transport. Never deploy before review. Synthetic capability only.
import core from '../mcp-fixture.cjs';
const {createFixtureMcp}=core;
const versions=new Set(['2025-11-25','2025-06-18','2025-03-26']);
const plain=x=>x!==null&&Object.getPrototypeOf(x)===Object.prototype;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(status,body,extra={})=>new Response(body===null?null:JSON.stringify(body),{status,headers:{...headers,...extra}});
const deny=(status,extra={})=>reply(status,{error:'Requisição recusada'},extra);
async function identity(req,raw,now){
 const token=req.headers.get('authorization')||'';
 if(!/^Bearer [A-Za-z0-9_-]{43,128}$/.test(token)||typeof raw!=='string'||raw.length>8192)return null;
 let entries;try{entries=JSON.parse(raw)}catch(_){return null}
 if(!Array.isArray(entries)||entries.length<1||entries.length>8)return null;
 const ids=new Set(),hashes=new Set();
 for(const c of entries){
  if(!plain(c)||Object.keys(c).length!==3||!['id','token_sha256','expires_at'].every(k=>Object.hasOwn(c,k))||
     typeof c.id!=='string'||!/^poc-[a-z0-9-]{1,32}$/.test(c.id)||typeof c.token_sha256!=='string'||!/^[a-f0-9]{64}$/.test(c.token_sha256)||
     typeof c.expires_at!=='string'||!Number.isFinite(Date.parse(c.expires_at))||new Date(c.expires_at).toISOString()!==c.expires_at||
     ids.has(c.id)||hashes.has(c.token_sha256))return null;
  ids.add(c.id);hashes.add(c.token_sha256);
 }
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token.slice(7))))).map(b=>b.toString(16).padStart(2,'0')).join('');
 let actor=null;
 for(const c of entries){
  let diff=0;for(let i=0;i<64;i++)diff|=hash.charCodeAt(i)^c.token_sha256.charCodeAt(i);
  const expiry=Date.parse(c.expires_at);
  if(diff===0&&expiry>now&&expiry<=now+7*86400000)actor=c.id;
 }
 return actor;
}
async function body(req){
 if(!req.body||Number(req.headers.get('content-length')||0)>8192)return null;
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let n=0,s='',timer;
 try{
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('TIMEOUT')),5000)});
  while(true){
   const {done,value}=await Promise.race([reader.read(),deadline]);if(done)break;
   n+=value.byteLength;if(n>8192)throw Error('LIMIT');
   s+=decoder.decode(value,{stream:true});
  }
  return s+decoder.decode();
 }catch(_){void reader.cancel().catch(()=>{});return null}
 finally{clearTimeout(timer);reader.releaseLock()}
}
export function createEdgeFixtureHandler({readFixture,readCredentials,enabled,now=Date.now}={}){
 if(typeof readCredentials!=='function'||typeof enabled!=='function')throw Error('CONFIG_REJECTED');
 const mcp=createFixtureMcp({readFixture});
 let start=0,total=0,inflight=0;const counts=new Map();
 return async req=>{
  let admitted=false;
  try{
   if(!enabled())return deny(503);
   const url=new URL(req.url);
   if(url.search||req.headers.has('origin'))return deny(403);
   const t=now();if(!Number.isFinite(t))return deny(503);
   if(t-start>=60000||t<start){start=t;total=0;counts.clear()}
   if(++total>120)return deny(429,{'Retry-After':'60'});
   const actor=await identity(req,readCredentials(),t);if(!actor)return deny(401,{'WWW-Authenticate':'Bearer'});
   if(!counts.has(actor)&&counts.size>=8)return deny(429,{'Retry-After':'60'});
   const count=(counts.get(actor)||0)+1;counts.set(actor,count);
   if(count>30||inflight>=2)return deny(429,{'Retry-After':'60'});
   if(req.method!=='POST')return deny(405,{Allow:'POST'});
   const v=req.headers.get('mcp-protocol-version');if(v&&!versions.has(v))return deny(400);
   if((req.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!=='application/json')return deny(415);
   if(req.headers.has('content-encoding')&&req.headers.get('content-encoding')!=='identity')return deny(415);
   const accept=(req.headers.get('accept')||'*/*').split(',').map(x=>x.split(';')[0].trim().toLowerCase());
   if(!accept.some(x=>['application/json','application/*','*/*'].includes(x)))return deny(406);
   inflight++;admitted=true;
   const raw=await body(req);if(raw===null)return deny(413);
   let msg;try{msg=JSON.parse(raw)}catch(_){return reply(400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'JSON inválido'}})}
   const result=await mcp.dispatch(msg);
   return reply(result===null?202:200,result);
  }catch(_){return deny(500)}
  finally{if(admitted)inflight--}
 };
}
