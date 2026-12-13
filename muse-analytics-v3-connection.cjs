'use strict';
// Server-side only. Draft homologation adapter; never import from the site or MCP request handler.
// The trusted host supplies its reviewed, pinned node-postgres Pool implementation.
// No network activity occurs until read() is called. No connection URI or arbitrary SQL accepted.
const tls=require('node:tls');
const {X509Certificate}=require('node:crypto');
const {readInternal,probeInternal,readFixtureMonthly}=require('./muse-analytics-v3-reader.cjs');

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
 return Object.freeze({
  async probe(){
   if(closed)throw Error('READER_CLOSED');
   return probeInternal(pool);
  },
  async readFixture(){
   if(closed)throw Error('READER_CLOSED');
   return readFixtureMonthly(pool);
  },
  async read(input){
   if(closed)throw Error('READER_CLOSED');
   return readInternal(pool,input,{requireFixture:true});
  },
  async close(){
   if(closed)return;
   closed=true;
   try{await pool.end()}catch(_){throw Error('READER_CLOSE_FAILED')}
  }
 });
}
// Separate narrow capability: only fixed synthetic fixture reads, never read(input).
function createFixtureOnlyReader(options){
 const reader=createHomologationReader(options);
 return Object.freeze({readFixture:()=>reader.readFixture(),close:()=>reader.close()});
}
module.exports={createHomologationReader,createFixtureOnlyReader};
