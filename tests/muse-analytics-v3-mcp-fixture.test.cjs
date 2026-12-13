'use strict';
const assert=require('node:assert/strict');
const tls=require('node:tls');
const {createFixtureOnlyReader}=require('../muse-analytics-v3-connection.cjs');
const {createFixtureMcp}=require('../analytics-v3-runtime/mcp-fixture.cjs');
const ref='abcdefghijklmnopqrst',env={SIE_CPC_ANALYTICS_MODE:'homologation',SIE_CPC_ANALYTICS_HOMOLOGATION_REF:ref,SUPABASE_URL:'https://'+ref+'.supabase.co',SIE_CPC_ANALYTICS_READER_PASSWORD:'synthetic-only-not-real-1234567890abcdef',SIE_CPC_ANALYTICS_DB_CA_PEM:tls.rootCertificates[0]};
const calls=[];let connections=0,closed=0,released=0,role=true,guard=true,rows=[{mes:'2026-01',records:20},{mes:'2026-02',records:25}];
class Pool{
 on(){}
 async connect(){connections++;return {async query(sql){calls.push(sql);if(sql.includes('AS reader_ok'))return {rows:[{reader_ok:role}]};if(sql.includes('AS fixture_ok'))return {rows:[{fixture_ok:guard}]};if(sql.startsWith('SELECT to_char'))return {rows};return {rows:[]}},release(destroy){assert.equal(destroy,true);released++}}}
 async end(){closed++}
}
(async()=>{
 const r=createFixtureOnlyReader({Pool,env});assert.deepEqual(Object.keys(r).sort(),['close','readFixture']);
 const m=createFixtureMcp({readFixture:r.readFixture});
 const rpc=(method,params={})=>m.dispatch({jsonrpc:'2.0',id:1,method,params});
 const call=(name,args={})=>rpc('tools/call',{name,arguments:args});
 const data=x=>JSON.parse(x.result.content[0].text);
 assert.equal((await rpc('initialize',{protocolVersion:'2025-11-25'})).result.protocolVersion,'2025-11-25');
 assert.equal((await rpc('tools/list')).result.tools.length,8);
 assert.equal(data(await call('consultar_dicionario')).disponiveis.length,4);
 for(const name of ['consultar_ocorrencias','consultar_geografia','analisar_historicos','consultar_unidades_especializadas'])assert.equal((await call(name)).result.isError,true);
 assert.equal(connections,0);
 const periodo={inicio:'2026-01',fim:'2026-02'};
 const q=data(await call('consultar_estatisticas',{periodo}));assert.equal(q.total,45);assert.equal(q.dados_ficticios,true);
 assert.deepEqual(q.por_mes,[{mes:'2026-01',registros:20},{mes:'2026-02',registros:25}]);
 assert.equal(data(await call('comparar_periodos',{anterior:'2026-01',atual:'2026-02'})).variacao_percentual,25);
 assert.equal(data(await call('dados_relatorio',{periodo})).total,45);
 assert.equal(connections,3);
 for(const [name,args] of [['execute_sql',{sql:'SELECT 1'}],['consultar_estatisticas',{periodo,sql:'SELECT 1'}],['consultar_estatisticas',{periodo:{inicio:'2026-01',fim:'2026-03'}}],['consultar_estatisticas',{periodo:{inicio:'2026-02',fim:'2026-01'}}],['comparar_periodos',{anterior:'2026-01',atual:'2026-01'}],['consultar_dicionario',{dominio:'public'}]])assert.equal((await call(name,args)).error.code,-32602);
 assert.equal(connections,3);
 assert.equal((await rpc('delete')).error.code,-32601);
 assert.equal(await m.dispatch({jsonrpc:'2.0',method:'notifications/initialized'}),null);
 for(const bad of [null,[],{jsonrpc:'2.0',method:'tools/call',id:1,extra:true}])assert.equal((await m.dispatch(bad)).error.code,-32600);
 role=false;assert.equal((await call('consultar_estatisticas',{periodo})).result.isError,true);role=true;
 guard=false;assert.equal((await call('consultar_estatisticas',{periodo})).result.isError,true);guard=true;
 rows=[{mes:'2026-01',records:21},{mes:'2026-02',records:24}];assert.equal((await call('consultar_estatisticas',{periodo})).result.isError,true);
 rows=[{mes:'2026-01',records:20,internal_note:'private'},{mes:'2026-02',records:25}];const fail=await call('dados_relatorio',{periodo});assert.equal(fail.result.isError,true);assert.ok(!JSON.stringify(fail).includes('private'));
 assert.ok(calls.every(sql=>!sql.includes('FROM public.')));
 assert.equal(released,connections);await r.close();assert.equal(closed,1);
 assert.equal((await call('consultar_estatisticas',{periodo})).result.isError,true);
 console.log('PASS MCP v3 fixture: 8 names, 4 available, narrow adapter, SQL guard and sanitized rejection (simulated pool)');
})().catch(e=>{console.error(e);process.exitCode=1});
