// @ts-nocheck
// Isolated homologation deployment candidate. No operational query capability.
import pg from 'npm:pg@8.23.1';
import * as tls from 'node:tls';
const createFixtureMcp=(()=>{
// Internal protocol core. NOT an HTTP endpoint. Trusted host must authenticate before dispatch.
// Only the synthetic fixture capability is accepted. No SQL, identifiers or operational tables.
const versions=['2025-11-25','2025-06-18','2025-03-26'];
const months=['2026-01','2026-02'];
const names=['consultar_ocorrencias','consultar_estatisticas','comparar_periodos','consultar_geografia','analisar_historicos','consultar_unidades_especializadas','dados_relatorio','consultar_dicionario'];
const active=['consultar_estatisticas','comparar_periodos','dados_relatorio','consultar_dicionario'];
const own=(o,k)=>Object.hasOwn(o,k);
const plain=o=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
const keys=(o,allowed,required=[])=>plain(o)&&Object.keys(o).every(k=>allowed.includes(k))&&required.every(k=>own(o,k));
const month={type:'string',enum:months};
const schema=(properties={},required=[])=>({type:'object',properties,required,additionalProperties:false});
const period=schema({inicio:month,fim:month},['inicio','fim']);
const pValid=p=>keys(p,['inicio','fim'],['inicio','fim'])&&months.includes(p.inicio)&&months.includes(p.fim)&&p.inicio<=p.fim;
const label='HOMOLOGAÇÃO — DADOS FICTÍCIOS';
function tools(){
 return names.map(name=>({name,description:active.includes(name)?
   (name==='consultar_dicionario'?'Dicionário da fixture e limites.':'Totais mensais da fixture sintética, não ocorrências reais.')+' '+label:
   'Indisponível nesta etapa: a fixture não contém essa informação.',
   inputSchema:name==='comparar_periodos'?schema({anterior:month,atual:month},['anterior','atual']):
    ['consultar_estatisticas','dados_relatorio'].includes(name)?schema({periodo:period},['periodo']):schema(),
   annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
}
function error(id,code,message){return {jsonrpc:'2.0',id,error:{code,message}}}
function result(id,value){return {jsonrpc:'2.0',id,result:value}}
function toolResult(data,isError=false){return {content:[{type:'text',text:JSON.stringify({ambiente:label,dados_ficticios:true,...data})}],isError}}
function createFixtureMcp({readFixture}={}){
 if(typeof readFixture!=='function')throw Error('CONFIG_REJECTED');
 async function snapshot(){
  const r=await readFixture();
  if(!Array.isArray(r)||r.length!==2||r.some((x,i)=>!keys(x,['mes','registros'],['mes','registros'])||x.mes!==months[i]||x.registros!==[20,25][i]))throw Error('FIXTURE_REJECTED');
  return r.map(x=>({mes:x.mes,registros:x.registros}));
 }
 return Object.freeze({async dispatch(msg){
  if(!keys(msg,['jsonrpc','id','method','params'],['jsonrpc','method'])||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return error(null,-32600,'Requisição inválida');
  if(!own(msg,'id'))return msg.method==='notifications/initialized'?null:error(null,-32600,'Notificação não suportada');
  if(!(typeof msg.id==='string'&&msg.id.length<=128)&&!(typeof msg.id==='number'&&Number.isSafeInteger(msg.id)))return error(null,-32600,'ID inválido');
  const id=msg.id,p=own(msg,'params')?msg.params:{};
  if(msg.method==='initialize'){
   if(!keys(p,['protocolVersion','capabilities','clientInfo'],['protocolVersion'])||typeof p.protocolVersion!=='string')return error(id,-32602,'Parâmetros inválidos');
   return result(id,{protocolVersion:versions.includes(p.protocolVersion)?p.protocolVersion:versions[0],serverInfo:{name:'sie-cpc-analytics-v3-fixture',version:'0.3.1-homologation'},capabilities:{tools:{listChanged:false}},instructions:label+'; não utilizar como estatística oficial.'});
  }
  if(msg.method==='ping'||msg.method==='tools/list'){
   if(!keys(p,[]))return error(id,-32602,'Parâmetros inválidos');
   return result(id,msg.method==='ping'?{}:{tools:tools()});
  }
  if(msg.method!=='tools/call')return error(id,-32601,'Método não autorizado');
  if(!keys(p,['name','arguments'],['name'])||!names.includes(p.name))return error(id,-32602,'Ferramenta não autorizada');
  const args=own(p,'arguments')?p.arguments:{},name=p.name;
  if(!active.includes(name)){
   if(!keys(args,[]))return error(id,-32602,'Parâmetros não suportados');
   return result(id,toolResult({estado:'indisponivel',aviso:'A fixture não contém essa informação.'},true));
  }
  if(name==='consultar_dicionario'){
   if(!keys(args,[]))return error(id,-32602,'Parâmetros inválidos');
   return result(id,toolResult({estado:'sintetico',medidas:['registros'],periodos:[...months],disponiveis:[...active],indisponiveis:names.filter(n=>!active.includes(n)),criterio:'Valores de controle mensais, não BOs. Sem dados pessoais, bairros, unidades ou relatos.'}));
  }
  if(name==='comparar_periodos'){
   if(!keys(args,['anterior','atual'],['anterior','atual'])||!months.includes(args.anterior)||!months.includes(args.atual)||args.anterior>=args.atual)return error(id,-32602,'Períodos inválidos');
  }else if(!keys(args,['periodo'],['periodo'])||!pValid(args.periodo))return error(id,-32602,'Período inválido');
  try{
   const rows=await snapshot();
   if(name==='comparar_periodos'){
    const a=rows.find(x=>x.mes===args.anterior).registros,b=rows.find(x=>x.mes===args.atual).registros;
    return result(id,toolResult({estado:'sintetico',anterior:{mes:args.anterior,registros:a},atual:{mes:args.atual,registros:b},diferenca:b-a,variacao_percentual:a===0?null:Math.round((b-a)/a*10000)/100}));
   }
   const series=rows.filter(x=>x.mes>=args.periodo.inicio&&x.mes<=args.periodo.fim);
   return result(id,toolResult({estado:'sintetico',periodo:{inicio:args.periodo.inicio,fim:args.periodo.fim},total:series.reduce((s,r)=>s+r.registros,0),por_mes:series,...(name==='dados_relatorio'?{identificacao:label,criterio:'Total fictício de controle, não BOs; não gera PDF.'}:{})}));
  }catch(_){return result(id,toolResult({estado:'falha',aviso:'Consulta sintética não validada.'},true))}
 }});
}
return createFixtureMcp;

})();
const ROLE_CHECK=`SELECT (
 current_user = 'sie_cpc_analytics_reader' AND session_user = current_user
 AND current_database() = 'postgres'
 AND r.rolcanlogin AND NOT r.rolinherit AND r.rolconnlimit BETWEEN 1 AND 2
 AND EXISTS (SELECT 1 FROM pg_catalog.pg_stat_ssl s WHERE s.pid=pg_backend_pid() AND s.ssl)
 AND NOT (r.rolsuper OR r.rolbypassrls OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication)
 AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_auth_members m WHERE m.member=r.oid)
 AND current_setting('transaction_read_only') = 'on'
 AND current_setting('row_security') = 'on'
 ) AS reader_ok FROM pg_catalog.pg_roles r WHERE r.rolname=current_user`;
const FIXTURE_CHECK=`SELECT (
 count(month_start)=2 AND sum(records)=45
 AND pg_catalog.row_security_active('analytics_v3_fixture.monthly_test'::regclass)
 AND NOT pg_catalog.has_table_privilege(current_user,'analytics_v3_fixture.monthly_test','INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES')
 AND NOT pg_catalog.has_any_column_privilege(current_user,'analytics_v3_fixture.monthly_test','INSERT,UPDATE,REFERENCES')
 AND NOT pg_catalog.has_column_privilege(current_user,'analytics_v3_fixture.monthly_test','internal_note','SELECT')
 AND NOT pg_catalog.has_schema_privilege(current_user,'analytics_v3_fixture','CREATE')
 ) AS fixture_ok
 FROM analytics_v3_fixture.monthly_test`;
async function checkFixture(client){
 const result=await client.query(FIXTURE_CHECK);
 if(result.rows.length!==1||result.rows[0].fixture_ok!==true)throw Error('FIXTURE_REJECTED');
}
async function withReader(pool,work){
 let client,stage='connect';
 try{
  client=await pool.connect();
  stage='transaction';
  await client.query('BEGIN READ ONLY');
  await client.query('SET LOCAL search_path = pg_catalog');
  await client.query("SET LOCAL statement_timeout = '3000ms'");
  await client.query("SET LOCAL lock_timeout = '1000ms'");
  await client.query('SET LOCAL row_security = on');
  stage='role';
  const role=await client.query(ROLE_CHECK);
  if(role.rows.length!==1||role.rows[0].reader_ok!==true)throw Error('ROLE_REJECTED');
  stage='fixture';
  const result=await work(client);
  stage='commit';
  await client.query('COMMIT');
  return result;
 }catch(err){
  // Never print the raw error, connection string, certificate or credentials.
  const allowed=['28P01','28000','42501','25006','53300','57014','ENETUNREACH','EHOSTUNREACH','ECONNREFUSED','ECONNRESET','ETIMEDOUT','ENOTFOUND','EAI_AGAIN','ERR_NOT_IMPLEMENTED','ERR_TLS_CERT_ALTNAME_INVALID','SELF_SIGNED_CERT_IN_CHAIN','UNABLE_TO_VERIFY_LEAF_SIGNATURE','UNABLE_TO_GET_ISSUER_CERT_LOCALLY','CERT_HAS_EXPIRED'];
  const code=allowed.includes(err?.code)?err.code:'UNCLASSIFIED';
  console.warn(JSON.stringify({component:'sie-cpc-v3',stage,code}));
  if(client){try{await client.query('ROLLBACK')}catch(_){}}
  throw Error('INTERNAL_READ_FAILED');
 }finally{
  if(client)client.release(true);
 }
}
async function readFixtureMonthly(pool){
 return withReader(pool,async client=>{
  await checkFixture(client);
  const r=await client.query("SELECT to_char(month_start,'YYYY-MM') AS mes, records FROM analytics_v3_fixture.monthly_test ORDER BY month_start");
  if(!Array.isArray(r.rows)||r.rows.length!==2||
     r.rows.some((x,i)=>!x||Object.keys(x).length!==2||x.mes!==['2026-01','2026-02'][i]||x.records!==[20,25][i]))throw Error('FIXTURE_REJECTED');
  return r.rows.map(x=>({mes:x.mes,registros:x.records}));
 });
}

function config(env){
 if(!env||env.SIE_CPC_ANALYTICS_MODE!=='homologation')throw Error('CONFIG_REJECTED');
 const ref=env.SIE_CPC_ANALYTICS_HOMOLOGATION_REF;
 if(typeof ref!=='string'||!/^[a-z0-9]{20}$/.test(ref)||
    env.SUPABASE_URL!=='https://'+ref+'.supabase.co')throw Error('CONFIG_REJECTED');
 const password=env.SIE_CPC_ANALYTICS_READER_PASSWORD;
 const ca=env.SIE_CPC_ANALYTICS_DB_CA_PEM;
 if(typeof password!=='string'||password.length<32||password.length>256||/\s|\x00/.test(password))throw Error('READER_SECRET_INVALID');
 if(typeof ca!=='string'||ca.length>65536)throw Error('CA_SECRET_INVALID');
 const certs=ca.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g);
 if(!certs||ca.replace(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g,'').trim()!=='')throw Error('CA_SECRET_INVALID');
 // Edge runtime: delegate PEM parsing and chain verification to the actual TLS handshake.
 // No plaintext fallback, no disabled verification, no change to trusted CA or hostname.
 if(typeof tls.checkServerIdentity!=='function')throw Error('TLS_API_UNAVAILABLE');
 const host='db.'+ref+'.supabase.co';
 return {
  host,port:5432,database:'postgres',user:'sie_cpc_analytics_reader',password,
  ssl:{ca,rejectUnauthorized:true,servername:host,minVersion:'TLSv1.2',
       checkServerIdentity:tls.checkServerIdentity},
  application_name:'sie-cpc-analytics-v3-homologation',
  options:'-c default_transaction_read_only=on -c row_security=on -c search_path=pg_catalog',
  max:2,connectionTimeoutMillis:10000,idleTimeoutMillis:1000,
  statement_timeout:3000,lock_timeout:1000,query_timeout:5000,
  allowExitOnIdle:true
 };
}

function createFixtureOnlyReader({Pool,env}){
 const cfg=config(env);
 const pool=new Pool({...cfg,max:1});
 pool.on('error',()=>{});
 return {readFixture:()=>readFixtureMonthly(pool),close:()=>pool.end()};
}
// Draft Web Request transport. Never deploy before review. Synthetic capability only.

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
function createEdgeFixtureHandler({readFixture,readCredentials,enabled,now=Date.now}={}){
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

const ref='yswmkrviuwzoanovlrqf';
const enabled=()=>Deno.env.get('SUPABASE_URL')==='https://'+ref+'.supabase.co'&&
 Deno.env.get('SIE_CPC_ANALYTICS_EDGE_FIXTURE_ENABLED')==='true'&&Deno.env.get('NODE_TLS_REJECT_UNAUTHORIZED')!=='0';
const handler=createEdgeFixtureHandler({
 enabled,
 readCredentials:()=>Deno.env.get('SIE_CPC_MUSE_V3_EDGE_CREDENTIALS'),
 async readFixture(){
  if(!enabled())throw Error('CONFIG_REJECTED');
  const env={
   SIE_CPC_ANALYTICS_MODE:'homologation',
   SIE_CPC_ANALYTICS_HOMOLOGATION_REF:ref,
   SUPABASE_URL:'https://'+ref+'.supabase.co',
   SIE_CPC_ANALYTICS_READER_PASSWORD:Deno.env.get('SIE_CPC_ANALYTICS_READER_PASSWORD'),
   SIE_CPC_ANALYTICS_DB_CA_PEM:Deno.env.get('SIE_CPC_ANALYTICS_DB_CA_PEM')
  };
  let reader;
  try{reader=createFixtureOnlyReader({Pool:pg.Pool,env})}catch(err){
   const codes=['READER_SECRET_INVALID','CA_SECRET_INVALID','TLS_API_UNAVAILABLE','CONFIG_REJECTED'];
   console.warn(JSON.stringify({component:'sie-cpc-v3',stage:'config',code:codes.includes(err?.message)?err.message:'UNCLASSIFIED'}));
   throw Error('INTERNAL_READ_FAILED');
  }
  try{return await reader.readFixture()}finally{await reader.close()}
 }
});
Deno.serve(handler);
