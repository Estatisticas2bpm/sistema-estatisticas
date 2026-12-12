// SIE-CPC: prova de conceito isolada. Somente agregados fictícios.
// Não acessa banco de dados, outras funções, redes externas ou chaves do Supabase.
// Implantar exclusivamente em homologação, com verify_jwt=false e autenticação própria.
const PROJECT_REF = "yswmkrviuwzoanovlrqf";
const VERSION = "0.1.0";
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const MONTHS = ["2026-01", "2026-02", "2026-03"];
const UNITS = ["UNIDADE A (FICTÍCIA)", "UNIDADE B (FICTÍCIA)"];
const NATURES = ["VIOLÊNCIA DOMÉSTICA", "ROUBO DE VEÍCULO", "OUTRAS NATUREZAS"];
// Each entry is an aggregate count, not a record about a person or a real event.
const FIXTURE = [
  [0,0,0,20],[0,0,1,10],[0,0,2,30],[0,1,0,15],[0,1,1,5],[0,1,2,20],
  [1,0,0,25],[1,0,1,15],[1,0,2,30],[1,1,0,20],[1,1,1,10],[1,1,2,20],
  [2,0,0,15],[2,0,1,8],[2,0,2,22],[2,1,0,15],[2,1,1,10],[2,1,2,20]
].map(([m,u,n,total])=>({mes:MONTHS[m],unidade:UNITS[u],natureza:NATURES[n],total}));
const enumSchema = (values)=>({type:"string",enum:values});
const FILTERS = {unidade:enumSchema(UNITS),natureza:enumSchema(NATURES)};
const QUERY = {type:"object",additionalProperties:false,properties:{mes_inicial:enumSchema(MONTHS),mes_final:enumSchema(MONTHS),...FILTERS,agrupar_por:enumSchema(["mes","unidade","natureza","nenhum"])},required:["mes_inicial","mes_final"]};
const COMPARE = {type:"object",additionalProperties:false,properties:{mes_anterior:enumSchema(MONTHS),mes_atual:enumSchema(MONTHS),...FILTERS},required:["mes_anterior","mes_atual"]};
const REPORT = {type:"object",additionalProperties:false,properties:{mes_inicial:enumSchema(MONTHS),mes_final:enumSchema(MONTHS),...FILTERS},required:["mes_inicial","mes_final"]};
const HINTS = {readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const TOOLS = [
 {name:"consultar_ocorrencias_teste",description:"Consulta contagens exclusivamente fictícias, de janeiro a março de 2026. Filtra por unidade fictícia e natureza; pode agrupar por mês, unidade ou natureza. Nunca representa estatística real.",inputSchema:QUERY,annotations:HINTS},
 {name:"comparar_meses_teste",description:"Compara dois meses completos fictícios. Retorna contagem anterior, atual, diferença e variação percentual.",inputSchema:COMPARE,annotations:HINTS},
 {name:"dados_relatorio_teste",description:"Retorna os agregados fictícios necessários para criar um relatório PDF pelo cliente, com total e três séries. Não gera arquivo no servidor.",inputSchema:REPORT,annotations:HINTS}
];
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const obj=(v)=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const sum=(rows)=>rows.reduce((n,r)=>n+r.total,0);
const base=(rows,a,b)=>({ambiente:"HOMOLOGAÇÃO — DADOS FICTÍCIOS",fonte:"Base sintética SIE-CPC v1",versao:VERSION,periodo:{mes_inicial:a,mes_final:b},criterio:"Soma de contagens sintéticas agregadas; não são registros operacionais.",total:sum(rows)});
const select=(a,b,args)=>FIXTURE.filter(r=>r.mes>=a&&r.mes<=b&&(!args.unidade||r.unidade===args.unidade)&&(!args.natureza||r.natureza===args.natureza));
function group(rows,key) {
 const values=key==="mes"?MONTHS:key==="unidade"?UNITS:NATURES;
 return values.filter(v=>rows.some(r=>r[key]===v)).map(v=>({[key]:v,total:sum(rows.filter(r=>r[key]===v))}));
}
function validate(schema,args) {
 if(!obj(args)) return false;
 return schema.required.every(k=>Object.hasOwn(args,k))&&Object.keys(args).every(k=>Object.hasOwn(schema.properties,k)&&schema.properties[k].enum.includes(args[k]));
}
function invoke(name,args){
 const tool=TOOLS.find(t=>t.name===name);
 if(!tool||!validate(tool.inputSchema,args))return null;
 if(name==="comparar_meses_teste"){
  if(args.mes_anterior>=args.mes_atual)return null;
  const prev=sum(select(args.mes_anterior,args.mes_anterior,args)),curr=sum(select(args.mes_atual,args.mes_atual,args));
  return {...base([],args.mes_anterior,args.mes_atual),total:curr,comparacao:{mes_anterior:args.mes_anterior,total_anterior:prev,mes_atual:args.mes_atual,total_atual:curr,diferenca:curr-prev,variacao_percentual:prev===0?null:Math.round((curr-prev)/prev*10000)/100},filtros:{unidade:args.unidade??"Todas",natureza:args.natureza??"Todas"}};
 }
 const a=args.mes_inicial,b=args.mes_final;
 if(a>b)return null;
 const rows=select(a,b,args);
 const data={...base(rows,a,b),filtros:{unidade:args.unidade??"Todas",natureza:args.natureza??"Todas"}};
 if(name==="dados_relatorio_teste")return {...data,por_mes:group(rows,"mes"),por_unidade:group(rows,"unidade"),por_natureza:group(rows,"natureza"),orientacao:"Gerar PDF no cliente e rotular todas as páginas como DADOS FICTÍCIOS — HOMOLOGAÇÃO."};
 const key=args.agrupar_por??"mes";
 return {...data,agrupamento:key,series:key==="nenhum"?[]:group(rows,key)};
}
function json(v,status=200,extra={}){
 return new Response(JSON.stringify(v),{status,headers:{...headers,...extra}});
}
function rpcError(id,code,message,status=200){return json({jsonrpc:"2.0",id,error:{code,message}},status);}
function equalSecret(a,b){
 if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;
 let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;
}
const TOKEN_FORMAT=/^[A-Za-z0-9_-]{43,128}$/;
function authorized(req,now){
 const project=Deno.env.get("SUPABASE_URL")??"";
 if(project!=="https://"+PROJECT_REF+".supabase.co")return false;
 const token=Deno.env.get("SIE_CPC_MUSE_POC_TOKEN")??"";
 const expiry=Date.parse(Deno.env.get("SIE_CPC_MUSE_POC_EXPIRES_AT")??"");
 const provided=req.headers.get("authorization")??"";
 return TOKEN_FORMAT.test(token)&&Number.isFinite(expiry)&&expiry>now&&expiry<=now+7*86400000&&equalSecret(provided,"Bearer "+token);
}
const BODY_LIMIT=8192;
async function readBody(req){
 if(!req.body)return null;
 const size=Number(req.headers.get("content-length")??0);
 if(size>BODY_LIMIT)return null;
 const reader=req.body.getReader();let count=0,buffer="";
 const decoder=new TextDecoder("utf-8",{fatal:true});
 try {
  while(true){const {done,value}=await reader.read();if(done)break;count+=value.byteLength;
   if(count>BODY_LIMIT){await reader.cancel();return null}
   buffer+=decoder.decode(value,{stream:true});
  }
  return buffer+decoder.decode();
 }catch(_){return null}finally{reader.releaseLock()}
}
// Per-isolate request budget only. Not a distributed rate limiter.
let windowStart=0,requestCount=0;
function quota(now){if(now-windowStart>=60000){windowStart=now;requestCount=0}return ++requestCount<=60;}
Deno.serve(async req=>{
 const now=Date.now(),id=crypto.randomUUID();
 const log=(outcome,method="http",tool="none")=>console.log(JSON.stringify({component:"muse-cpc-teste",request_id:id,identity:"poc-restrita",outcome,method,tool,at:new Date(now).toISOString()}));
 try{
  if(!authorized(req,now)){log("denied");return json({error:"Acesso não autorizado" },401,{"WWW-Authenticate":"Bearer"})}
  if(req.headers.has("origin")||new URL(req.url).search){log("denied_origin_or_query");return json({error:"Origem ou parâmetros de URL não permitidos"},403)}
  if(!quota(now)){log("rate_limited");return json({error:"Limite temporário"},429,{"Retry-After":"60"})}
  if(req.method!=="POST")return json({error:"Método não permitido"},405,{"Allow":"POST"});
  const version=req.headers.get("mcp-protocol-version");
  if(version&&!VERSIONS.includes(version))return json({error:"Versão MCP não suportada"},400);
  if(!(req.headers.get("content-type")??"").toLowerCase().startsWith("application/json"))return json({error:"Content-Type deve ser application/json"},415);
  const accept=req.headers.get("accept")??"*/*";
  if(!accept.includes("application/json")&&!accept.includes("*/*")&&!accept.includes("application/*"))return json({error:"Resposta disponível em application/json"},406);
  const raw=await readBody(req);
  if(raw===null)return json({error:"Corpo ausente, inválido ou acima de 8 KiB"},413);
  let msg;try{msg=JSON.parse(raw)}catch(_){return rpcError(null,-32700,"JSON inválido",400)}
  if(!obj(msg)||msg.jsonrpc!=="2.0"||typeof msg.method!=="string")return rpcError(null,-32600,"Requisição inválida",400);
  if(!Object.hasOwn(msg,"id")){
   if(msg.method==="notifications/initialized"||msg.method==="notifications/cancelled")return new Response(null,{status:202,headers:{"Cache-Control":"no-store"}});
   return rpcError(null,-32600,"Notificação não suportada",400);
  }
  if(typeof msg.id!=="string"&&!(typeof msg.id==="number"&&Number.isFinite(msg.id)))return rpcError(null,-32600,"ID inválido",400);
  const rid=msg.id;
  let result;
  if(msg.method==="initialize"){
   if(!obj(msg.params)||typeof msg.params.protocolVersion!=="string")return rpcError(rid,-32602,"Parâmetros inválidos");
   result={protocolVersion:VERSIONS.includes(msg.params.protocolVersion)?msg.params.protocolVersion:VERSIONS[0],capabilities:{tools:{listChanged:false}},serverInfo:{name:"sie-cpc-muse-homologacao",version:VERSION},instructions:"Somente dados fictícios de homologação. Nunca apresente os números como dados reais."};
  }else if(msg.method==="ping"){result={}}
  else if(msg.method==="tools/list"){result={tools:TOOLS}}
  else if(msg.method==="tools/call"){
   if(!obj(msg.params)||typeof msg.params.name!=="string")return rpcError(rid,-32602,"Parâmetros inválidos");
   const name=msg.params.name;
   if(!TOOLS.some(t=>t.name===name)){log("unknown_tool","tools/call");return rpcError(rid,-32602,"Ferramenta não autorizada")}
   const data=invoke(name,msg.params.arguments??{});
   if(!data){log("invalid_args","tools/call",name);return rpcError(rid,-32602,"Filtros ou períodos inválidos")}
   log("ok","tools/call",name);
   result={content:[{type:"text",text:JSON.stringify(data)}]};
  }else{log("unknown_method");return rpcError(rid,-32601,"Método não encontrado")}
  if(msg.method!=="tools/call")log("ok",msg.method);
  return json({jsonrpc:"2.0",id:rid,result});
 }catch(_){log("internal_error");return rpcError(null,-32603,"Falha interna",500)}
});
