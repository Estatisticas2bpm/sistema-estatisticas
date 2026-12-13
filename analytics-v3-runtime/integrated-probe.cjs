'use strict';
// One-shot HTTP -> MCP -> fixture reader -> pinned pg. Local-only, no public service.
const {randomBytes,createHash}=require('node:crypto');
const {createLocalTransport}=require('./mcp-local-http.cjs');
const {createFixtureOnlyReader}=require('../muse-analytics-v3-connection.cjs');
const {loadPinnedDriver}=require('./probe.cjs');
async function runIntegratedProbe({env=process.env,loadDriver=loadPinnedDriver,createReader=createFixtureOnlyReader}={}){
 if(env.SIE_CPC_ANALYTICS_MODE!=='homologation'||
    env.SIE_CPC_ANALYTICS_INTEGRATED_PROBE_ENABLED!=='true'||
    env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('PROBE_NOT_ENABLED');
 let reader,transport,raw='',token='';
 try{
  reader=createReader({Pool:loadDriver(),env});
  token=randomBytes(32).toString('base64url');
  raw=JSON.stringify([{id:'poc-integrated-probe',token_sha256:createHash('sha256').update(token).digest('hex'),expires_at:new Date(Date.now()+120000).toISOString()}]);
  transport=createLocalTransport({readFixture:reader.readFixture,readCredentials:()=>raw});
  const port=await transport.start();
  const url='http://127.0.0.1:'+port+'/mcp';
  let serial=0;
  async function request(method,params={},auth=token,notification=false){
   const id=++serial;
   const res=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25',...(auth?{Authorization:'Bearer '+auth}:{})},
    body:JSON.stringify({jsonrpc:'2.0',method,params,...(notification?{}:{id})})});
   const body=await res.text();
   if(body.length>32768)throw Error();
   const data=body?JSON.parse(body):null;
   if(res.status===200&&(!data||data.jsonrpc!=='2.0'||data.id!==id))throw Error();
   return {status:res.status,data};
  }
  const check=x=>{if(!x)throw Error('CHECK_FAILED')};
  const invoke=async(name,args={})=>{
   const r=await request('tools/call',{name,arguments:args});
   check(r.status===200&&r.data.result?.isError===false);
   const d=JSON.parse(r.data.result.content[0].text);
   check(d.dados_ficticios===true&&d.estado==='sintetico');
   return d;
  };
  check((await request('tools/list',{},'')).status===401);
  check((await request('tools/list',{},randomBytes(32).toString('base64url'))).status===401);
  const init=await request('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'local-fixture-probe',version:'0.1.0'}});
  check(init.status===200&&init.data.result?.protocolVersion==='2025-11-25');
  check((await request('notifications/initialized',{},token,true)).status===202);
  const list=await request('tools/list');
  const tools=list.data?.result?.tools;
  const expected=['consultar_ocorrencias','consultar_estatisticas','comparar_periodos','consultar_geografia','analisar_historicos','consultar_unidades_especializadas','dados_relatorio','consultar_dicionario'];
  check(list.status===200&&Array.isArray(tools)&&tools.length===8&&expected.every(n=>tools.some(t=>t.name===n&&t.annotations?.readOnlyHint===true)));
  const dict=await invoke('consultar_dicionario');
  check(dict.disponiveis.length===4&&dict.indisponiveis.length===4);
  const periodo={inicio:'2026-01',fim:'2026-02'};
  const stats=await invoke('consultar_estatisticas',{periodo});
  check(stats.total===45&&stats.por_mes.length===2&&stats.por_mes[0].mes==='2026-01'&&stats.por_mes[0].registros===20&&stats.por_mes[1].mes==='2026-02'&&stats.por_mes[1].registros===25);
  const compare=await invoke('comparar_periodos',{anterior:'2026-01',atual:'2026-02'});
  check(compare.diferenca===5&&compare.variacao_percentual===25);
  const report=await invoke('dados_relatorio',{periodo});
  check(report.total===45&&report.identificacao==='HOMOLOGAÇÃO — DADOS FICTÍCIOS');
  for(const name of ['consultar_ocorrencias','consultar_geografia','analisar_historicos','consultar_unidades_especializadas']){
   const r=await request('tools/call',{name,arguments:{}});
   check(r.status===200&&r.data.result?.isError===true&&JSON.parse(r.data.result.content[0].text).estado==='indisponivel');
  }
  const bad=await request('tools/call',{name:'execute_sql',arguments:{sql:'SELECT 1'}});
  check(bad.status===200&&bad.data.error?.code===-32602);
  raw='[]';
  check((await request('tools/list')).status===401);
  return {state:'integrated_fixture_verified',transport:'loopback_http',tools_listed:8,tools_available:4,tools_unavailable:4,fixture_total:45,variation_percent:25,auth_checks:'passed',token_revoked:true};
 }catch(_){throw Error('INTEGRATED_PROBE_FAILED')}
 finally{
  raw='[]';token='';
  let failed=false;
  if(transport)try{await transport.close()}catch(_){failed=true}
  if(reader)try{await reader.close()}catch(_){failed=true}
  if(failed)throw Error('INTEGRATED_PROBE_FAILED');
 }
}
if(require.main===module){
 runIntegratedProbe().then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.message==='PROBE_NOT_ENABLED'?'PROBE_NOT_ENABLED':'INTEGRATED_PROBE_FAILED');process.exitCode=1});
}
module.exports={runIntegratedProbe};
