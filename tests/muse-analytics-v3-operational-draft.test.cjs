'use strict';
const assert=require('node:assert/strict');
const {createOperationalDraft}=require('../analytics-v3-runtime/operational-draft.cjs');
const {dictionary,reviewAggregate}=require('../muse-analytics-v3-internal.cjs');
(async()=>{
 let reads=0;
 const readMonth=async i=>{
  reads++;
  const n=i.month==='2026-01'?20:i.month==='2026-02'?25:3;
  const row={registros:String(n)};
  for(const k of dictionary().find(d=>d.domain===i.domain).measures.slice(1)){
   row[k]='5';row[k+'_positivos']=String(Math.min(n,5));row[k+'_invalidos']='0';
   if(k==='autos_com_remocao'||k==='autos_com_etilometro'||k==='procedimentos_administrativos'||k==='educacao_ambiental')row[k]=row[k+'_positivos'];
  }
  return reviewAggregate(i,row);
 };
 const api=createOperationalDraft({readMonth});
 const d=await api.call('consultar_dicionario',{});assert.equal(d.dominios.length,15);assert.equal(reads,0);
 const p={dominio:'ocorrencias',periodo:{inicio:'2026-01',fim:'2026-02'}};
 for(const name of ['consultar_estatisticas','dados_relatorio']){
  const r=await api.call(name,p);assert.equal(r.total,45);assert.equal(r.medidas.prisoes_registradas,10);assert.equal(r.estado,'internal_review_only');
 }
 const c=await api.call('comparar_periodos',{dominio:'ocorrencias',anterior:'2026-01',atual:'2026-02'});assert.equal(c.diferenca,5);assert.equal(c.variacao_percentual,25);
 const n=reads;
 for(const [tool,args] of [
  ['execute_sql',{}],['delete',{}],['update',{}],['consultar_ocorrencias',{}],
  ['consultar_estatisticas',{...p,sql:'SELECT * FROM x'}],
  ['consultar_estatisticas',{...p,dominio:'__proto__'}],
  ['consultar_estatisticas',{...p,periodo:{inicio:'2026-01',fim:'2026-04'}}],
  ['consultar_estatisticas',{...p,periodo:{inicio:'2026-02',fim:'2026-01'}}],
  ['comparar_periodos',{dominio:'ocorrencias',anterior:'2026-01',atual:'2026-01'}]
 ])await assert.rejects(()=>api.call(tool,args));
 assert.equal(reads,n);
 const small=await api.call('consultar_estatisticas',{dominio:'ocorrencias',periodo:{inicio:'2026-02',fim:'2026-03'}});assert.equal(small.total,null);assert.equal(small.por_mes[1].registros,null);assert.equal(small.medidas.prisoes_registradas,null);
 const cmp=await api.call('comparar_periodos',{dominio:'ocorrencias',anterior:'2026-02',atual:'2026-03'});assert.equal(cmp.diferenca,null);
 const bad=createOperationalDraft({readMonth:async i=>({...await readMonth(i),raw:'forbidden'})});await assert.rejects(()=>bad.call('consultar_estatisticas',p));
 for(const x of d.dominios){const v=await api.call('consultar_estatisticas',{dominio:x.domain,periodo:{inicio:'2026-01',fim:'2026-01'}});assert.equal(v.total,20)}
 console.log('PASS Operational draft: fixed domains, totals, comparison, rejected writes, bounded range and proposed small-cell suppression');
})().catch(e=>{console.error(e);process.exitCode=1});
