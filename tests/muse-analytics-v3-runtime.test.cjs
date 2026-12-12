'use strict';
const assert=require('node:assert/strict');
const {runProbe}=require('../analytics-v3-runtime/probe.cjs');
const lock=require('../analytics-v3-runtime/package-lock.json');
const manifest=require('../analytics-v3-runtime/package.json');
assert.equal(lock.lockfileVersion,3);
assert.equal(lock.name,manifest.name);
assert.equal(lock.packages[''].dependencies.pg,manifest.dependencies.pg);
assert.equal(lock.packages['node_modules/pg'].version,manifest.dependencies.pg);
for(const [name,p] of Object.entries(lock.packages)){
 if(!name)continue;
 assert.ok(name.startsWith('node_modules/'));
 assert.ok(/^https:\/\/registry\.npmjs\.org\/[a-z0-9@_./-]+\.tgz$/.test(p.resolved));
 assert.ok(/^sha512-[A-Za-z0-9+/]{86}==$/.test(p.integrity));
 assert.ok(!p.link&&!p.hasInstallScript);
}
console.log('PASS lockfile: pinned driver, registry origins and integrity metadata');
const env={SIE_CPC_ANALYTICS_MODE:'homologation',SIE_CPC_ANALYTICS_PROBE_ENABLED:'true'};
(async()=>{
 let opened=0,closed=0;
 const loadDriver=()=>class SyntheticPool{};
 const createReader=()=>{opened++;return {
  async probe(){return {state:'homologation_fixture_verified',records:2,total:45,ignored:'synthetic'}},
  async close(){closed++}
 }};
 const args={env,loadDriver,createReader};
 assert.deepEqual(await runProbe(args),{state:'homologation_fixture_verified',records:2,total:45});
 assert.equal(opened,1);assert.equal(closed,1);
 for(const patch of [{SIE_CPC_ANALYTICS_MODE:'production'},{SIE_CPC_ANALYTICS_PROBE_ENABLED:'false'},{NODE_TLS_REJECT_UNAUTHORIZED:'0'}]){
  await assert.rejects(runProbe({...args,env:{...env,...patch}}),/^Error: PROBE_NOT_ENABLED$/);
 }
 assert.equal(opened,1);
 await assert.rejects(runProbe({...args,loadDriver(){throw Error('DRIVER_NOT_VERIFIED')}}),/^Error: DRIVER_NOT_VERIFIED$/);
 for(const probe of [async()=>({state:'homologation_fixture_verified',records:3,total:45}),async()=>{throw Error('private connection detail')} ]){
  let n=0;await assert.rejects(runProbe({...args,createReader:()=>({probe,async close(){n++}})}),/^Error: PROBE_FAILED$/);assert.equal(n,1);
 }
 await assert.rejects(runProbe({...args,createReader:()=>({async probe(){return {state:'homologation_fixture_verified',records:2,total:45}},async close(){throw Error('private')}})}),/^Error: PROBE_FAILED$/);
 console.log('PASS runtime probe: fail-closed activation, sanitized results and cleanup (simulated)');
})().catch(e=>{console.error(e);process.exitCode=1});
