'use strict';
const assert=require('node:assert/strict');
const tls=require('node:tls');
const {createHomologationReader}=require('../muse-analytics-v3-connection.cjs');
const ref='abcdefghijklmnopqrst';
const env={
 SIE_CPC_ANALYTICS_MODE:'homologation',
 SIE_CPC_ANALYTICS_HOMOLOGATION_REF:ref,
 SUPABASE_URL:'https://'+ref+'.supabase.co',
 SIE_CPC_ANALYTICS_READER_PASSWORD:'synthetic-only-not-a-real-password-123456789',
 SIE_CPC_ANALYTICS_DB_CA_PEM:tls.rootCertificates[0],
 PGHOST:'untrusted.invalid',PGUSER:'postgres',PGSSLMODE:'disable'
};
function fake({role=true,fixture=true,connectFails=false}={}){
 const calls=[];let config,connections=0,released=0,closed=0;
 class Pool{
  constructor(c){config=c}
  on(event,cb){assert.equal(event,'error');cb(Error('synthetic driver detail'))}
  async connect(){
   connections++;
   if(connectFails)throw Error('synthetic driver detail');
   return {
    async query(sql,values){
     calls.push({sql,values});
     if(sql.includes('AS reader_ok'))return {rows:[{reader_ok:role}]};
     if(sql.includes('AS fixture_ok'))return {rows:[{fixture_ok:fixture}]};
     if(sql.startsWith('SELECT count(*)'))return {rows:[{registros:'20'}]};
     return {rows:[]};
    },
    release(destroy){assert.equal(destroy,true);released++}
   };
  }
  async end(){closed++}
 }
 return {Pool,calls,get config(){return config},get connections(){return connections},
 get released(){return released},get closed(){return closed}};
}
(async()=>{
 const input={domain:'tcos',month:'2026-01'};
 const a=fake(),reader=createHomologationReader({Pool:a.Pool,env});
 assert.equal(a.connections,0);
 assert.deepEqual(Object.keys(reader).sort(),['close','probe','read','readFixture']);
 assert.equal(a.config.host,'db.'+ref+'.supabase.co');
 assert.equal(a.config.port,5432);
 assert.equal(a.config.database,'postgres');
 assert.equal(a.config.user,'sie_cpc_analytics_reader');
 assert.equal(a.config.ssl.rejectUnauthorized,true);
 assert.equal(a.config.ssl.servername,a.config.host);
 assert.equal(a.config.ssl.minVersion,'TLSv1.2');
 assert.equal(a.config.ssl.checkServerIdentity,tls.checkServerIdentity);
 assert.equal(a.config.max,2);
 assert.equal(a.config.connectionString,undefined);
 assert.deepEqual(await reader.probe(),{state:'homologation_fixture_verified',records:2,total:45});
 assert.equal(a.calls[0].sql,'BEGIN READ ONLY');
 const roleSql=a.calls.find(x=>x.sql.includes('AS reader_ok')).sql;
 for(const guard of ['pg_catalog.pg_stat_ssl','s.ssl','r.rolcanlogin','session_user = current_user','pg_auth_members','transaction_read_only','row_security','current_database()','NOT r.rolinherit','r.rolconnlimit BETWEEN 1 AND 2'])assert.ok(roleSql.includes(guard));
 const fixtureSql=a.calls.find(x=>x.sql.includes('AS fixture_ok')).sql;
 for(const guard of ['row_security_active','NOT pg_catalog.has_table_privilege','NOT pg_catalog.has_any_column_privilege','NOT pg_catalog.has_column_privilege','NOT pg_catalog.has_schema_privilege','count(month_start)=2','sum(records)=45'])assert.ok(fixtureSql.includes(guard));
 assert.equal(a.calls.at(-1).sql,'COMMIT');
 assert.equal(a.calls.some(x=>x.sql.startsWith('SELECT count(*)')),false);
 const result=await reader.read(input);
 assert.equal(result.records,20);
 assert.equal(result.state,'internal_review_only');
 assert.deepEqual(a.calls.at(-2).values,['2026-01-01']);
 assert.equal(a.released,2);
 await reader.close();await reader.close();assert.equal(a.closed,1);
 await assert.rejects(reader.probe(),/READER_CLOSED/);
 for(const patch of [
  {SIE_CPC_ANALYTICS_MODE:'production'},
  {SIE_CPC_ANALYTICS_HOMOLOGATION_REF:'pooler.invalid'},
  {SUPABASE_URL:'https://other.supabase.co'},
  {SIE_CPC_ANALYTICS_READER_PASSWORD:'short'},
  {SIE_CPC_ANALYTICS_READER_PASSWORD:'a'.repeat(40)+'\n'},
  {SIE_CPC_ANALYTICS_DB_CA_PEM:'invalid'},
  {SIE_CPC_ANALYTICS_DB_CA_PEM:tls.rootCertificates[0]+'\nprivate-key'},
  {SIE_CPC_ANALYTICS_DB_CA_PEM:'-----BEGIN CERTIFICATE-----\ninvalid\n-----END CERTIFICATE-----'}
 ]){
  const b=fake();assert.throws(()=>createHomologationReader({Pool:b.Pool,env:{...env,...patch}}),/^Error: CONFIG_REJECTED$/);
  assert.equal(b.config,undefined);
 }
 for(const opts of [{role:false},{fixture:false},{connectFails:true}]){
  const b=fake(opts),r=createHomologationReader({Pool:b.Pool,env});
  await assert.rejects(r.read(input),/^Error: INTERNAL_READ_FAILED$/);
  assert.equal(b.calls.some(x=>x.sql.startsWith('SELECT count(*)')),false);
  if(!opts.connectFails){assert.equal(b.calls.at(-1).sql,'ROLLBACK');assert.equal(b.released,1)}
  await r.close();
 }
 const b=fake(),r=createHomologationReader({Pool:b.Pool,env});
 await assert.rejects(r.read({...input,sql:'SELECT *'}),/INVALID_REQUEST/);
 assert.equal(b.connections,0);await r.close();
 assert.throws(()=>createHomologationReader({Pool:class{constructor(){throw Error('synthetic private config')}},env}),/^Error: READER_INIT_FAILED$/);
 console.log('PASS direct connection adapter: config, TLS guards, fixture, read and rejection scenarios (simulated driver)');
})().catch(e=>{console.error(e);process.exitCode=1});
