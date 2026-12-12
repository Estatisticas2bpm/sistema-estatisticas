'use strict';
const api=require('../muse-analytics-v3-internal.cjs');
function tests(api){
 let n=0;function check(b){if(!b)throw Error("test "+(n+1));n++}function rejects(fn){let fail=false;try{fn()}catch{fail=true}check(fail)}
 const ds=api.dictionary();check(ds.length===15);check(new Set(ds.map(x=>x.domain)).size===15);
 for(const d of ds){const p=api.plan({domain:d.domain,month:"2026-01"});check(p.text.startsWith("SELECT "));check(p.values[0]==="2026-01-01");check(!p.text.includes("SELECT *"));check(p.text.includes("$1::date"));check(d.status==="internal_review_only")}
 for(const x of [{domain:"ocorrencias",month:"2026-13"},{domain:"ocorrencias",month:"2026-01'; DROP TABLE x"},{domain:"__proto__",month:"2026-01"},{domain:"ocorrencias",month:"2026-01",sql:"select 1"},{domain:"ocorrencias",month:"2026-01",filter:{}},null,[],{domain:"ocorrencias",month:202601}])rejects(()=>api.plan(x));
 check(api.plan({domain:"ambiental",month:"2026-12"}).text.includes("America/Boa_Vista"));
 check(api.plan({domain:"ocorrencias",month:"2026-01"}).text.includes("ativo IS TRUE"));
 const i={domain:"transito",month:"2026-01"};const row={registros:"15",autos_com_remocao:"5",autos_com_remocao_positivos:"5",autos_com_remocao_invalidos:"1",autos_com_etilometro:"0",autos_com_etilometro_positivos:"0",autos_com_etilometro_invalidos:"0"};
 const v=api.reviewAggregate(i,row);check(v.records===15);check(v.metrics.autos_com_remocao.invalid_rows===1);check(v.state==="internal_review_only");
 rejects(()=>api.reviewAggregate(i,{...row,nome:"ficticio"}));rejects(()=>api.reviewAggregate(i,{...row,autos_com_remocao:"4"}));rejects(()=>api.reviewAggregate(i,{...row,autos_com_remocao_invalidos:"11"}));rejects(()=>api.reviewAggregate(i,{...row,registros:"9007199254740992"}));rejects(()=>api.reviewAggregate(i,{...row,registros:-1}));
 const z=api.reviewAggregate({domain:"tcos",month:"2026-02"},{registros:"0"});check(z.records===0);check(Object.keys(z.metrics).length===0);
 return n;
}
console.log('PASS',tests(api),'checks');
