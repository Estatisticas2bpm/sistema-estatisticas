'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const http=require('node:http');
const {createLocalTransport}=require('../analytics-v3-runtime/mcp-local-http.cjs');
const t='A'.repeat(64),u='B'.repeat(64);
let now=Date.parse('2026-01-01T00:00:00.000Z'),reads=0,raw,hold=null;
const cred=(id,token,ms=600000)=>({id,token_sha256:createHash('sha256').update(token).digest('hex'),expires_at:new Date(now+ms).toISOString()});
const set=(entries=[cred('poc-a',t)])=>{raw=JSON.stringify(entries)};
set();
const transport=createLocalTransport({now:()=>now,readCredentials:()=>raw,readFixture:async()=>{reads++;if(hold)await hold;return [{mes:'2026-01',registros:20},{mes:'2026-02',registros:25}]}});
(async()=>{
 const port=await transport.start();
 const url='http://127.0.0.1:'+port+'/mcp';
 const rpc=(method,params={})=>({jsonrpc:'2.0',id:1,method,params});
 const call=rpc('tools/call',{name:'consultar_estatisticas',arguments:{periodo:{inicio:'2026-01',fim:'2026-02'}}});
 const send=async(body=call,{token=t,headers={},method='POST',path='/mcp'}={})=>{
  const r=await fetch('http://127.0.0.1:'+port+path,{method,headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream',...(token?{Authorization:'Bearer '+token}:{}),...headers},...(method==='POST'?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});
  return {status:r.status,body:await r.text(),headers:r.headers};
 };
 try{
  assert.equal((await send(call,{token:null})).status,401);
  assert.equal((await send(call,{token:u})).status,401);
  assert.equal((await send(call,{headers:{Origin:'https://example.invalid'}})).status,403);
  assert.equal((await send(call,{path:'/mcp?token=invalid'})).status,403);
  assert.equal((await send(call,{method:'GET'})).status,405);
  assert.equal((await send(call,{headers:{'Content-Type':'application/jsonp'}})).status,415);
  assert.equal((await send(call,{headers:{'MCP-Protocol-Version':'unsupported'}})).status,400);
  assert.equal((await send(call,{headers:{Accept:'text/html'}})).status,406);
  assert.equal((await send('x'.repeat(8193))).status,413);
  assert.equal((await send('bad json')).status,400);
  const badHost=await new Promise((resolve,reject)=>{const r=http.request(url,{method:'POST',headers:{Host:'example.invalid',Authorization:'Bearer '+t}},res=>{res.resume();resolve(res.statusCode)});r.on('error',reject);r.end()});
  assert.equal(badHost,403);
  assert.equal(reads,0);
  assert.equal(JSON.parse((await send(rpc('initialize',{protocolVersion:'2025-11-25'}))).body).result.protocolVersion,'2025-11-25');
  assert.equal(JSON.parse((await send(rpc('tools/list'))).body).result.tools.length,8);
  assert.equal((await send({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
  const success=await send();assert.equal(success.status,200);
  assert.equal(JSON.parse(JSON.parse(success.body).result.content[0].text).total,45);
  assert.equal(success.headers.get('cache-control'),'no-store');
  assert.equal(reads,1);
  assert.equal(JSON.parse((await send(rpc('tools/call',{name:'execute_sql',arguments:{sql:'SELECT 1'}}))).body).error.code,-32602);
  assert.equal(reads,1);
  set([cred('poc-a',t,-1)]);assert.equal((await send()).status,401);
  set([cred('poc-a',t,8*86400000)]);assert.equal((await send()).status,401);
  set([cred('poc-a',t),cred('poc-b',t)]);assert.equal((await send()).status,401);
  raw='broken';assert.equal((await send()).status,401);
  set([cred('poc-b',u)]);assert.equal((await send()).status,401);assert.equal((await send(call,{token:u})).status,200);
  now+=60000;set();
  let release;hold=new Promise(r=>{release=r});
  const before=reads;
  const first=send(),second=send();
  try{
   for(let i=0;i<200&&reads<before+2;i++)await new Promise(r=>setTimeout(r,5));
   assert.equal(reads,before+2);
   assert.equal((await send()).status,429);
  }finally{release();hold=null;await Promise.all([first,second])}
  now+=60000;set();
  for(let i=0;i<30;i++)assert.equal((await send(rpc('ping'))).status,200);
  assert.equal((await send(rpc('ping'))).status,429);
  now+=60000;set();
  assert.equal((await send(rpc('ping'))).status,200);
  assert.ok(!success.body.includes(t));
  console.log('PASS MCP loopback HTTP: real sockets, synthetic reader, auth, expiry, rotation, host, payload and quotas');
 }finally{await transport.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
