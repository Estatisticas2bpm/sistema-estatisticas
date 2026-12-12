'use strict';
// Internal development only. The trusted host must supply a dedicated pool;
// no network connection, password, role creation or MCP release is provided here.
const {plan,reviewAggregate}=require('./muse-analytics-v3-internal.cjs');
const ROLE_CHECK=`SELECT (
 current_user = 'sie_cpc_analytics_reader' AND session_user = current_user
 AND r.rolcanlogin
 AND EXISTS (SELECT 1 FROM pg_catalog.pg_stat_ssl s WHERE s.pid=pg_backend_pid() AND s.ssl)
 AND NOT (r.rolsuper OR r.rolbypassrls OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication)
 AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_auth_members m WHERE m.member=r.oid)
 AND current_setting('transaction_read_only') = 'on'
 AND current_setting('row_security') = 'on'
 ) AS reader_ok FROM pg_catalog.pg_roles r WHERE r.rolname=current_user`;
async function readInternal(pool,input){
 const p=plan(input);
 let client;
 try{
  client=await pool.connect();
  await client.query('BEGIN READ ONLY');
  await client.query("SET LOCAL search_path = pg_catalog");
  await client.query("SET LOCAL statement_timeout = '3000ms'");
  await client.query("SET LOCAL lock_timeout = '1000ms'");
  await client.query("SET LOCAL row_security = on");
  const role=await client.query(ROLE_CHECK);
  if(role.rows.length!==1||role.rows[0].reader_ok!==true)throw Error('ROLE_REJECTED');
  const result=await client.query(p.text,p.values);
  if(result.rows.length!==1)throw Error('INVALID_RESULT');
  const reviewed=reviewAggregate({domain:p.domain,month:p.month},result.rows[0]);
  await client.query('COMMIT');
  return reviewed;
 }catch(_){
  if(client){try{await client.query('ROLLBACK')}catch(_){}}
  throw Error('INTERNAL_READ_FAILED');
 }finally{
  // Destroy checked-out connections to avoid reusing uncertain session state.
  if(client)client.release(true);
 }
}
module.exports={readInternal};
