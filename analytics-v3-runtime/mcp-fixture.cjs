'use strict';
// Internal protocol core. NOT an HTTP endpoint. Trusted host must authenticate before dispatch.
// Only the synthetic fixture capability is accepted. No SQL, identifiers or operational tables.
const versions=['2025-11-25','2025-06-18','2025-03-26'];
const months=['2026-01','2026-02'];
const names=['consultar_ocorrencias','consultar_estatisticas','comparar_periodos','consultar_geografia','analisar_historicos','consultar_unidades_especializadas','dados_relatorio','consultar_dicionario'];
const active=['consultar_estatisticas','comparar_periodos','dados_relatorio','consultar_dicionario'];
const own=(o,k)=>Object.hasOwn(o,k);
const plain=o=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
const keys=(o,allowed,required=[])=>plain(o)&&Object.keys(o).every(k=>allowed.includes(k))&&required.every(k=>own(o,k));
const month={type:'string',enum:months};
const schema=(properties={},required=[])=>({type:'object',properties,required,additionalProperties:false});
const period=schema({inicio:month,fim:month},['inicio','fim']);
const pValid=p=>keys(p,['inicio','fim'],['inicio','fim'])&&months.includes(p.inicio)&&months.includes(p.fim)&&p.inicio<=p.fim;
const label='HOMOLOGAÇÃO — DADOS FICTÍCIOS';
function tools(){
 return names.map(name=>({name,description:active.includes(name)?
   (name==='consultar_dicionario'?'Dicionário da fixture e limites.':'Totais mensais da fixture sintética, não ocorrências reais.')+' '+label:
   'Indisponível nesta etapa: a fixture não contém essa informação.',
   inputSchema:name==='comparar_periodos'?schema({anterior:month,atual:month},['anterior','atual']):
    ['consultar_estatisticas','dados_relatorio'].includes(name)?schema({periodo:period},['periodo']):schema(),
   annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
}
function error(id,code,message){return {jsonrpc:'2.0',id,error:{code,message}}}
function result(id,value){return {jsonrpc:'2.0',id,result:value}}
function toolResult(data,isError=false){return {content:[{type:'text',text:JSON.stringify({ambiente:label,dados_ficticios:true,...data})}],isError}}
function createFixtureMcp({readFixture}={}){
 if(typeof readFixture!=='function')throw Error('CONFIG_REJECTED');
 async function snapshot(){
  const r=await readFixture();
  if(!Array.isArray(r)||r.length!==2||r.some((x,i)=>!keys(x,['mes','registros'],['mes','registros'])||x.mes!==months[i]||x.registros!==[20,25][i]))throw Error('FIXTURE_REJECTED');
  return r.map(x=>({mes:x.mes,registros:x.registros}));
 }
 return Object.freeze({async dispatch(msg){
  if(!keys(msg,['jsonrpc','id','method','params'],['jsonrpc','method'])||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return error(null,-32600,'Requisição inválida');
  if(!own(msg,'id'))return msg.method==='notifications/initialized'?null:error(null,-32600,'Notificação não suportada');
  if(!(typeof msg.id==='string'&&msg.id.length<=128)&&!(typeof msg.id==='number'&&Number.isSafeInteger(msg.id)))return error(null,-32600,'ID inválido');
  const id=msg.id,p=own(msg,'params')?msg.params:{};
  if(msg.method==='initialize'){
   if(!keys(p,['protocolVersion','capabilities','clientInfo'],['protocolVersion'])||typeof p.protocolVersion!=='string')return error(id,-32602,'Parâmetros inválidos');
   return result(id,{protocolVersion:versions.includes(p.protocolVersion)?p.protocolVersion:versions[0],serverInfo:{name:'sie-cpc-analytics-v3-fixture',version:'0.3.0-draft'},capabilities:{tools:{listChanged:false}},instructions:label+'; não utilizar como estatística oficial.'});
  }
  if(msg.method==='ping'||msg.method==='tools/list'){
   if(!keys(p,[]))return error(id,-32602,'Parâmetros inválidos');
   return result(id,msg.method==='ping'?{}:{tools:tools()});
  }
  if(msg.method!=='tools/call')return error(id,-32601,'Método não autorizado');
  if(!keys(p,['name','arguments'],['name'])||!names.includes(p.name))return error(id,-32602,'Ferramenta não autorizada');
  const args=own(p,'arguments')?p.arguments:{},name=p.name;
  if(!active.includes(name)){
   if(!keys(args,[]))return error(id,-32602,'Parâmetros não suportados');
   return result(id,toolResult({estado:'indisponivel',aviso:'A fixture não contém essa informação.'},true));
  }
  if(name==='consultar_dicionario'){
   if(!keys(args,[]))return error(id,-32602,'Parâmetros inválidos');
   return result(id,toolResult({estado:'sintetico',medidas:['registros'],periodos:[...months],disponiveis:[...active],indisponiveis:names.filter(n=>!active.includes(n)),criterio:'Valores de controle mensais, não BOs. Sem dados pessoais, bairros, unidades ou relatos.'}));
  }
  if(name==='comparar_periodos'){
   if(!keys(args,['anterior','atual'],['anterior','atual'])||!months.includes(args.anterior)||!months.includes(args.atual)||args.anterior>=args.atual)return error(id,-32602,'Períodos inválidos');
  }else if(!keys(args,['periodo'],['periodo'])||!pValid(args.periodo))return error(id,-32602,'Período inválido');
  try{
   const rows=await snapshot();
   if(name==='comparar_periodos'){
    const a=rows.find(x=>x.mes===args.anterior).registros,b=rows.find(x=>x.mes===args.atual).registros;
    return result(id,toolResult({estado:'sintetico',anterior:{mes:args.anterior,registros:a},atual:{mes:args.atual,registros:b},diferenca:b-a,variacao_percentual:a===0?null:Math.round((b-a)/a*10000)/100}));
   }
   const series=rows.filter(x=>x.mes>=args.periodo.inicio&&x.mes<=args.periodo.fim);
   return result(id,toolResult({estado:'sintetico',periodo:{inicio:args.periodo.inicio,fim:args.periodo.fim},total:series.reduce((s,r)=>s+r.registros,0),por_mes:series,...(name==='dados_relatorio'?{identificacao:label,criterio:'Total fictício de controle, não BOs; não gera PDF.'}:{})}));
  }catch(_){return result(id,toolResult({estado:'falha',aviso:'Consulta sintética não validada.'},true))}
 }});
}
module.exports={createFixtureMcp};
