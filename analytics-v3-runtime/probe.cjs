'use strict';
// One-shot synthetic probe only. No HTTP listener, production release, or request-supplied SQL.
const fs=require('node:fs');
const path=require('node:path');
const {createHomologationReader}=require('../muse-analytics-v3-connection.cjs');
const manifest=require('./package.json');
function loadPinnedDriver(){
 const expected=manifest.dependencies.pg;
 try{
  const lock=JSON.parse(fs.readFileSync(path.join(__dirname,'package-lock.json'),'utf8'));
  if(lock.lockfileVersion!==3||lock.packages?.['']?.dependencies?.pg!==expected||
     lock.packages?.['node_modules/pg']?.version!==expected||
     !/^sha512-/.test(lock.packages?.['node_modules/pg']?.integrity||''))throw Error();
  // Resolve only the package installed locally in this isolated runtime.
  const installed=require('./node_modules/pg/package.json');
  if(installed.version!==expected)throw Error();
  const pg=require('./node_modules/pg');
  if(typeof pg.Pool!=='function')throw Error();
  return pg.Pool;
 }catch(_){throw Error('DRIVER_NOT_VERIFIED')}
}
async function runProbe({env=process.env,loadDriver=loadPinnedDriver,createReader=createHomologationReader}={}){
 if(env.SIE_CPC_ANALYTICS_MODE!=='homologation'||
    env.SIE_CPC_ANALYTICS_PROBE_ENABLED!=='true'||
    env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('PROBE_NOT_ENABLED');
 let reader;
 try{
  reader=createReader({Pool:loadDriver(),env});
  const result=await reader.probe();
  if(result?.state!=='homologation_fixture_verified'||result.records!==2||result.total!==45)throw Error();
  return {state:'homologation_fixture_verified',records:2,total:45};
 }catch(e){
  if(e?.message==='DRIVER_NOT_VERIFIED')throw Error('DRIVER_NOT_VERIFIED');
  throw Error('PROBE_FAILED');
 }finally{
  if(reader){try{await reader.close()}catch(_){throw Error('PROBE_FAILED')}}
 }
}
if(require.main===module){
 runProbe().then(result=>console.log(JSON.stringify(result))).catch(e=>{
  const allowed=['PROBE_NOT_ENABLED','DRIVER_NOT_VERIFIED','PROBE_FAILED'];
  console.error(allowed.includes(e?.message)?e.message:'PROBE_FAILED');
  process.exitCode=1;
 });
}
module.exports={runProbe,loadPinnedDriver};
