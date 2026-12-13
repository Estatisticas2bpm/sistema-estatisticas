'use strict';
// Internal development only. A trusted server supplies a dedicated pool.
const {plan,reviewAggregate}=require('./muse-analytics-v3-internal.cjs');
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
 let client;
 try{
  client=await pool.connect();
  await client.query('BEGIN READ ONLY');
  await client.query('SET LOCAL search_path = pg_catalog');
  await client.query("SET LOCAL statement_timeout = '3000ms'");
  await client.query("SET LOCAL lock_timeout = '1000ms'");
  await client.query('SET LOCAL row_security = on');
  const role=await client.query(ROLE_CHECK);
  if(role.rows.length!==1||role.rows[0].reader_ok!==true)throw Error('ROLE_REJECTED');
  const result=await work(client);
  await client.query('COMMIT');
  return result;
 }catch(_){
  if(client){try{await client.query('ROLLBACK')}catch(_){}}
  throw Error('INTERNAL_READ_FAILED');
 }finally{
  if(client)client.release(true);
 }
}
async function readInternal(pool,input,{requireFixture=false}={}){
 const p=plan(input);
 return withReader(pool,async client=>{
  if(requireFixture)await checkFixture(client);
  const result=await client.query(p.text,p.values);
  if(result.rows.length!==1)throw Error('INVALID_RESULT');
  return reviewAggregate({domain:p.domain,month:p.month},result.rows[0]);
 });
}
async function probeInternal(pool){
 return withReader(pool,async client=>{
  await checkFixture(client);
  return Object.freeze({state:'homologation_fixture_verified',records:2,total:45});
 });
}
// Fixed synthetic-only query. No client parameters or operational table access.
async function readFixtureMonthly(pool){
 return withReader(pool,async client=>{
  await checkFixture(client);
  const r=await client.query("SELECT to_char(month_start,'YYYY-MM') AS mes, records FROM analytics_v3_fixture.monthly_test ORDER BY month_start");
  if(!Array.isArray(r.rows)||r.rows.length!==2||
     r.rows.some((x,i)=>!x||Object.keys(x).length!==2||x.mes!==['2026-01','2026-02'][i]||x.records!==[20,25][i]))throw Error('FIXTURE_REJECTED');
  return r.rows.map(x=>({mes:x.mes,registros:x.records}));
 });
}
module.exports={readInternal,probeInternal,readFixtureMonthly};
