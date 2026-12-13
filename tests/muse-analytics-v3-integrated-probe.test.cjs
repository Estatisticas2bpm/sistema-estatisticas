'use strict';
const assert=require('node:assert/strict');
const tls=require('node:tls');
const {runIntegratedProbe}=require('../analytics-v3-runtime/integrated-probe.cjs');
const ref='abcdefghijklmnopqrst';
const env={SIE_CPC_ANALYTICS_MODE:'homologation',SIE_CPC_ANALYTICS_INTEGRATED_PROBE_ENABLED:'true',SIE_CPC_ANALYTICS_HOMOLOGATION_REF:ref,SUPABASE_URL:'https://'+ref+'.supabase.co',SIE_CPC_ANALYTICS_READER_PASSWORD:'synthetic-not-real-1234567890abcdef',SIE_CPC_ANALYTICS_DB_CA_PEM:tls.rootCertificates[0]};
let role=true,guard=true,rows=[{mes:'2026-01',records:20},{mes:'2026-02',records:25}],opened=0,closed=0,released=0,connections=0;
const calls=[];
class Pool{
 constructor(){opened++}
 on(){}
 async connect(){connections++;return {async query(sql){calls.push(sql);if(sql.includes('AS reader_ok'))return {rows:[{reader_ok:role}]};if(sql.includes('AS fixture_ok'))return {rows:[{fixture_ok:guard}]};if(sql.startsWith('SELECT to_char'))return {rows};return {rows:[]}},release(destroy){assert.equal(destroy,true);released++}}}
 async end(){closed++}
}
(async()=>{
 const args={env,loadDriver:()=>Pool};
 const result=await runIntegratedProbe(args);
 assert.deepEqual(result,{state:'integrated_fixture_verified',transport:'loopback_http',tools_listed:8,tools_available:4,tools_unavailable:4,fixture_total:45,variation_percent:25,auth_checks:'passed',token_revoked:true});
 assert.equal(connections,3);assert.equal(released,3);assert.equal(closed,1);
 assert.equal(calls.filter(s=>s.startsWith('SELECT to_char')).length,3);
 assert.ok(calls.every(s=>!s.includes('FROM public.')));
 for(const patch of [{SIE_CPC_ANALYTICS_MODE:'production'},{SIE_CPC_ANALYTICS_INTEGRATED_PROBE_ENABLED:'false'},{NODE_TLS_REJECT_UNAUTHORIZED:'0'}])await assert.rejects(runIntegratedProbe({...args,env:{...env,...patch}}),/^Error: PROBE_NOT_ENABLED$/);
 assert.equal(opened,1);
 role=false;await assert.rejects(runIntegratedProbe(args),/^Error: INTEGRATED_PROBE_FAILED$/);role=true;
 guard=false;await assert.rejects(runIntegratedProbe(args),/^Error: INTEGRATED_PROBE_FAILED$/);guard=true;
 rows=[{mes:'2026-01',records:21},{mes:'2026-02',records:24}];await assert.rejects(runIntegratedProbe(args),/^Error: INTEGRATED_PROBE_FAILED$/);
 assert.equal(opened,closed);assert.equal(connections,released);
 await assert.rejects(runIntegratedProbe({...args,loadDriver(){throw Error('private detail')}}),/^Error: INTEGRATED_PROBE_FAILED$/);
 console.log('PASS integrated fixture probe: real HTTP, full chain, simulated pg, negative cases and cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
