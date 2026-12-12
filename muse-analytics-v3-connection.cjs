'use strict';
// Server-side only. Draft homologation adapter; never import from the site or MCP request handler.
// The trusted host supplies its reviewed, pinned node-postgres Pool implementation.
// No network activity occurs until read() is called. No connection URI or arbitrary SQL accepted.
const tls=require('node:tls');
const {X509Certificate}=require('node:crypto');
const {readInternal}=require('./muse-analytics-v3-reader.cjs');

function config(env){
 if(!env||env.SIE_CPC_ANALYTICS_MODE!=='homologation')throw Error('CONFIG_REJECTED');
 const ref=env.SIE_CPC_ANALYTICS_HOMOLOGATION_REF;
 if(typeof ref!=='string'||!/^[a-z0-9]{20}$/.test(ref)||
    env.SUPABASE_URL!=='https://'+ref+'.supabase.co')throw Error('CONFIG_REJECTED');
 const password=env.SIE_CPC_ANALYTICS_READER_PASSWORD;
 const ca=env.SIE_CPC_ANALYTICS_DB_CA_PEM;
 if(typeof password!=='string'||password.length<32||password.length>256||
    /\s|\x00/.test(password)||typeof ca!=='string'||ca.length>65536)throw Error('CONFIG_REJECTED');
 const certs=ca.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g);
 if(!certs||ca.replace(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g,'').trim()!=='')throw Error('CONFIG_REJECTED');
 try{
  for(const cert of certs)new X509Certificate(cert);
  tls.createSecureContext({ca,minVersion:'TLSv1.2'});
 }catch(_){throw Error('CONFIG_REJECTED')}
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
const FIXTURE_CHECK=`SELECT (count(month_start)=2 AND sum(records)=45) AS fixture_ok
 FROM analytics_v3_fixture.monthly_test`;

function createHomologationReader({Pool,env=process.env}={}){
 if(typeof Pool!=='function')throw Error('CONFIG_REJECTED');
 const cfg=config(env);
 let pool;
 try{
  pool=new Pool(cfg);
  if(typeof pool.connect!=='function'||typeof pool.end!=='function'||typeof pool.on!=='function')throw Error();
  // Never log raw driver errors (may contain configuration or SQL).
  pool.on('error',()=>{});
 }catch(_){throw Error('READER_INIT_FAILED')}
 let closed=false;
 // Restrict to the isolated test fixture before allowing internal query plans.
 // This is an additional environment guard, not a substitute for trusted deployment configuration.
 const guardedPool={async connect(){
  const client=await pool.connect();
  let checked=false;
  return {
   async query(sql,values){
    const result=await client.query(sql,values);
    if(!checked&&sql.includes(' AS reader_ok ')){
     if(result.rows.length!==1||result.rows[0].reader_ok!==true)return result;
     const fixture=await client.query(FIXTURE_CHECK);
     if(fixture.rows.length!==1||fixture.rows[0].fixture_ok!==true)throw Error('FIXTURE_REJECTED');
     checked=true;
    }
    return result;
   },
   release(destroy){client.release(destroy)}
  };
 }};
 return Object.freeze({
  async read(input){
   if(closed)throw Error('READER_CLOSED');
   return readInternal(guardedPool,input);
  },
  async close(){
   if(closed)return;
   closed=true;
   try{await pool.end()}catch(_){throw Error('READER_CLOSE_FAILED')}
  }
 });
}
module.exports={createHomologationReader};
