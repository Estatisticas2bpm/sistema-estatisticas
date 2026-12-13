'use strict';
// Internal operational contract draft, NOT a deployable MCP endpoint.
// No network, secrets, raw rows or live data. Only a trusted injected reader.
// Proposed initial guardrails, subject to institutional release approval.
const {dictionary,plan}=require('../muse-analytics-v3-internal.cjs');
const catalog=new Map(dictionary().map(d=>[d.domain,d]));
const plain=x=>x!==null&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const exact=(x,ks)=>plain(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const month=s=>typeof s==='string'&&/^20[0-9]{2}-(0[1-9]|1[0-2])$/.test(s);
const index=s=>Number(s.slice(0,4))*12+Number(s.slice(5))-1;
const fromIndex=n=>String(Math.floor(n/12))+'-'+String(n%12+1).padStart(2,'0');
const MIN_ROWS=5, MAX_MONTHS=3;
const draft='internal_review_only';
function range(p){
 if(!exact(p,['inicio','fim'])||!month(p.inicio)||!month(p.fim))throw Error('INVALID_PERIOD');
 const a=index(p.inicio),b=index(p.fim);
 if(b<a||b-a>=MAX_MONTHS)throw Error('INVALID_PERIOD');
 return Array.from({length:b-a+1},(_,i)=>fromIndex(a+i));
}
function reviewed(d,m,r){
 const keys=d.measures.slice(1);
 if(!exact(r,['state','domain','month','basis','records','metrics'])||r.state!==draft||r.domain!==d.domain||r.month!==m||r.basis!==d.basis||!integer(r.records)||!exact(r.metrics,keys))throw Error('INVALID_RESULT');
 const metrics={};
 for(const k of keys){
  const x=r.metrics[k];
  if(!exact(x,['value','positive_rows','invalid_rows'])||!integer(x.positive_rows)||!integer(x.invalid_rows)||x.positive_rows+x.invalid_rows>r.records||!(x.value===null||integer(x.value))||(x.value!==null&&x.value<x.positive_rows)||(x.value===null&&x.positive_rows>0))throw Error('INVALID_RESULT');
  // Do not expose quality counters or positive counts; suppress incomplete/small cells.
  metrics[k]=r.records>=MIN_ROWS&&x.positive_rows>=MIN_ROWS&&x.invalid_rows===0?x.value:null;
 }
 return {mes:m,registros:r.records>=MIN_ROWS?r.records:null,medidas:metrics};
}
function total(values){
 if(values.some(x=>x===null))return null;
 const sum=values.reduce((a,b)=>a+b,0);
 if(!integer(sum))throw Error('INVALID_RESULT');
 return sum;
}
function createOperationalDraft({readMonth}={}){
 if(typeof readMonth!=='function')throw Error('INVALID_READER');
 async function read(d,m){
  plan({domain:d.domain,month:m});
  return reviewed(d,m,await readMonth({domain:d.domain,month:m}));
 }
 return Object.freeze({async call(name,args){
  if(name==='consultar_dicionario'){
   if(!exact(args,[]))throw Error('INVALID_REQUEST');
   return {estado:draft,limite_meses:MAX_MONTHS,dominios:dictionary()};
  }
  if(!['consultar_estatisticas','comparar_periodos','dados_relatorio'].includes(name))throw Error('INVALID_TOOL');
  const compare=name==='comparar_periodos';
  if(!exact(args,compare?['dominio','anterior','atual']:['dominio','periodo'])||typeof args.dominio!=='string'||!catalog.has(args.dominio))throw Error('INVALID_REQUEST');
  const d=catalog.get(args.dominio);
  if(compare){
   if(!month(args.anterior)||!month(args.atual)||args.anterior>=args.atual)throw Error('INVALID_PERIOD');
   const a=await read(d,args.anterior),b=await read(d,args.atual);
   const visible=a.registros!==null&&b.registros!==null;
   return {estado:draft,dominio:d.domain,criterio:d.basis,anterior:a,atual:b,diferenca:visible?b.registros-a.registros:null,variacao_percentual:visible&&a.registros>0?Math.round((b.registros-a.registros)/a.registros*10000)/100:null};
  }
  const months=range(args.periodo),rows=[];
  for(const m of months)rows.push(await read(d,m));
  const measures=Object.fromEntries(d.measures.slice(1).map(k=>[k,total(rows.map(r=>r.medidas[k]))]));
  return {estado:draft,dominio:d.domain,criterio:d.basis,periodo:{inicio:months[0],fim:months.at(-1)},total:total(rows.map(r=>r.registros)),medidas:measures,por_mes:rows};
 }});
}
module.exports={createOperationalDraft};
