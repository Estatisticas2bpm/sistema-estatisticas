'use strict';
// Loopback-only development transport. No public endpoint, no operational query capability.
const http=require('node:http');
const {createHash,timingSafeEqual}=require('node:crypto');
const {createFixtureMcp}=require('./mcp-fixture.cjs');
const versions=new Set(['2025-11-25','2025-06-18','2025-03-26']);
const BODY_LIMIT=8192,MAX_CONCURRENT=2;
const own=(o,k)=>Object.hasOwn(o,k);
function credentials(raw,now){
 if(typeof raw!=='string'||raw.length>8192)return null;
 let entries;try{entries=JSON.parse(raw)}catch(_){return null}
 if(!Array.isArray(entries)||entries.length<1||entries.length>8)return null;
 const ids=new Set(),hashes=new Set();
 for(const c of entries){
  if(!c||Object.getPrototypeOf(c)!==Object.prototype||Object.keys(c).length!==3||
     !['id','token_sha256','expires_at'].every(k=>own(c,k))||
     typeof c.id!=='string'||!/^poc-[a-z0-9-]{1,32}$/.test(c.id)||
     typeof c.token_sha256!=='string'||!/^[a-f0-9]{64}$/.test(c.token_sha256)||
     typeof c.expires_at!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(c.expires_at)||
     !Number.isFinite(Date.parse(c.expires_at))||new Date(c.expires_at).toISOString()!==c.expires_at||
     ids.has(c.id)||hashes.has(c.token_sha256))return null;
  ids.add(c.id);hashes.add(c.token_sha256);
 }
 return entries.filter(c=>Date.parse(c.expires_at)>now&&Date.parse(c.expires_at)<=now+7*86400000);
}
function authenticate(raw,header,now){
 if(typeof header!=='string'||!/^Bearer [A-Za-z0-9_-]{43,128}$/.test(header))return null;
 const cs=credentials(raw,now);if(!cs)return null;
 const digest=createHash('sha256').update(header.slice(7)).digest();
 let identity=null;
 for(const c of cs)if(timingSafeEqual(digest,Buffer.from(c.token_sha256,'hex')))identity=c.id;
 return identity;
}
function readBody(req){
 return new Promise((resolve,reject)=>{
  let n=0;const chunks=[];
  const timer=setTimeout(()=>{reject(Error('BODY_TIMEOUT'));req.destroy()},5000);
  const finish=()=>clearTimeout(timer);
  req.on('data',b=>{n+=b.length;if(n>BODY_LIMIT){finish();reject(Error('BODY_LIMIT'));req.pause();return}chunks.push(b)});
  req.on('end',()=>{finish();try{resolve(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))}catch(_){reject(Error('BODY_INVALID'))}});
  req.on('aborted',()=>{finish();reject(Error('BODY_INVALID'))});
  req.on('error',()=>{finish();reject(Error('BODY_INVALID'))});
 });
}
function createLocalTransport({readFixture,readCredentials,now=Date.now}={}){
 if(typeof readCredentials!=='function'||typeof now!=='function')throw Error('CONFIG_REJECTED');
 const mcp=createFixtureMcp({readFixture});
 let windowStart=0,total=0,inflight=0;const byId=new Map();
 function reply(res,status,data,extra={}){
  if(res.destroyed||res.writableEnded)return;
  res.writeHead(status,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Type':'application/json; charset=utf-8',...extra});
  res.end(data===null?undefined:JSON.stringify(data));
 }
 const deny=(res,status,extra={})=>reply(res,status,{error:'Requisição recusada'},extra);
 const server=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:5000},async(req,res)=>{
  let admitted=false;
  try{
   const addr=server.address();
   if(req.socket.remoteAddress!=='127.0.0.1'||!addr||req.headers.host!=='127.0.0.1:'+addr.port||own(req.headers,'origin')||req.url!=='/mcp')return deny(res,403);
   const time=now();
   if(!Number.isFinite(time))return deny(res,503);
   if(time-windowStart>=60000||time<windowStart){windowStart=time;total=0;byId.clear()}
   if(++total>120)return deny(res,429,{'Retry-After':'60'});
   const id=authenticate(readCredentials(),req.headers.authorization,time);
   if(!id)return deny(res,401,{'WWW-Authenticate':'Bearer'});
   const count=(byId.get(id)||0)+1;
   if(!byId.has(id)&&byId.size>=8)return deny(res,429,{'Retry-After':'60'});
   byId.set(id,count);
   if(count>30||inflight>=MAX_CONCURRENT)return deny(res,429,{'Retry-After':'60'});
   if(req.method!=='POST')return deny(res,405,{Allow:'POST'});
   const ver=req.headers['mcp-protocol-version'];
   if(ver!==undefined&&!versions.has(ver))return deny(res,400);
   if((req.headers['content-type']||'').split(';')[0].trim().toLowerCase()!=='application/json')return deny(res,415);
   if(req.headers['content-encoding']&&req.headers['content-encoding']!=='identity')return deny(res,415);
   const accept=(req.headers.accept||'').split(',').map(x=>x.split(';')[0].trim().toLowerCase());
   if(!accept.includes('application/json')&&!accept.includes('application/*')&&!accept.includes('*/*'))return deny(res,406);
   if(Number(req.headers['content-length']||0)>BODY_LIMIT)return deny(res,413,{Connection:'close'});
   inflight++;admitted=true;
   let raw;try{raw=await readBody(req)}catch(_){return deny(res,413,{Connection:'close'})}
   let msg;try{msg=JSON.parse(raw)}catch(_){return reply(res,400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'JSON inválido'}})}
   const result=await mcp.dispatch(msg);
   return reply(res,result===null?202:200,result);
  }catch(_){return deny(res,500)}finally{if(admitted)inflight--}
 });
 server.maxConnections=16;
 server.keepAliveTimeout=2000;
 server.setTimeout(15000,socket=>socket.destroy());
 // No caller-controlled bind host. Port zero selects an ephemeral local port for tests.
 return Object.freeze({
  async start(port=0){
   if(!Number.isInteger(port)||port<0||port>65535||server.listening)throw Error('CONFIG_REJECTED');
   await new Promise((resolve,reject)=>{const fail=()=>reject(Error('LISTEN_FAILED'));server.once('error',fail);server.listen(port,'127.0.0.1',()=>{server.removeListener('error',fail);resolve()})});
   return server.address().port;
  },
  async close(){if(!server.listening)return;await new Promise((resolve,reject)=>server.close(e=>e?reject(Error('CLOSE_FAILED')):resolve()))}
 });
}
module.exports={createLocalTransport};
