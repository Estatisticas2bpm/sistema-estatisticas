'use strict';
const assert=require('node:assert/strict');
const {readInternal}=require('../muse-analytics-v3-reader.cjs');
function fixture({role=true,rows=[{registros:'20'}],failAt='',rollbackFails=false}={}){
 const calls=[];let releases=0;let connected=0;
 const pool={async connect(){connected++;return {
 async query(sql,values){calls.push({sql,values});
 if(sql===failAt||(rollbackFails&&sql==='ROLLBACK'))throw Error('private connection detail');
 if(sql.includes('AS reader_ok'))return {rows:[{reader_ok:role}]};
 if(sql.startsWith('SELECT count(*)'))return {rows};
 return {rows:[]};
 },release(destroy){assert.equal(destroy,true);releases++;}
 }}};
 return {pool,calls,get releases(){return releases},get connected(){return connected}};
}
(async()=>{
 const input={domain:'tcos',month:'2026-01'};
 const a=fixture(),v=await readInternal(a.pool,input);
 assert.equal(v.records,20);assert.equal(v.state,'internal_review_only');assert.equal(a.calls[0].sql,'BEGIN READ ONLY');
 assert.equal(a.calls.at(-1).sql,'COMMIT');assert.deepEqual(a.calls.at(-2).values,['2026-01-01']);assert.equal(a.releases,1);
 const b=fixture({role:false});await assert.rejects(readInternal(b.pool,input),/^Error: INTERNAL_READ_FAILED$/);
 assert.equal(b.calls.at(-1).sql,'ROLLBACK');assert.equal(b.calls.some(x=>x.sql.startsWith('SELECT count(*)')),false);assert.equal(b.releases,1);
 const c=fixture({rows:[{registros:'1',unexpected:'private'}]});await assert.rejects(readInternal(c.pool,input),/INTERNAL_READ_FAILED/);assert.equal(c.calls.at(-1).sql,'ROLLBACK');assert.equal(c.releases,1);
 const d=fixture({failAt:'COMMIT',rollbackFails:true});await assert.rejects(readInternal(d.pool,input),/INTERNAL_READ_FAILED/);assert.equal(d.releases,1);
 const e=fixture();await assert.rejects(readInternal(e.pool,{...input,sql:'SELECT *'}),/INVALID_REQUEST/);assert.equal(e.connected,0);
 const z=fixture({rows:[]});await assert.rejects(readInternal(z.pool,input),/INTERNAL_READ_FAILED/);assert.equal(z.releases,1);
 console.log('PASS adapter: six simulated scenarios');
})().catch(e=>{console.error(e);process.exitCode=1});
