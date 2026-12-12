// Synthetic-only prototype. Never connect to an operational database.
// Generated core is verified against muse-analytics-synthetic.cjs by contract tests.
// Do not deploy until separately authorized.
const PROJECT_REF="yswmkrviuwzoanovlrqf";
const VERSION="0.2.1";
const VERSIONS=["2025-11-25","2025-06-18","2025-03-26"];
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
// BEGIN GENERATED CORE
function createSyntheticAnalytics(){
  // Pure in-memory prototype. No SQL, network, credentials, or operational records.
  const version="sintetico-v2.1";
  const units=["UNIDADE A (FICTÍCIA)","UNIDADE B (FICTÍCIA)","UNIDADE C (FICTÍCIA)"];
  const domains={
    ocorrencias:{label:"Ocorrências policiais",date:"data do fato",dims:["unidade","mes","bairro","natureza","origem","resultado","turno","faixa_etaria","contexto","tipo_registro","meio_empregado","perfil_vitima","perfil_infrator"],metrics:{registros:"contagem de ocorrências distintas",conducoes:"soma de conduzidos",recuperacoes:"soma de veículos recuperados",armas:"soma de armas registradas",municoes:"soma de munições registradas",orientacoes:"soma de orientações",bens_recuperados:"soma de bens recuperados",entorpecentes_gramas:"soma de massa fictícia em gramas"}},
    tcos:{label:"Termos circunstanciados",date:"data do termo",dims:["unidade","mes"],metrics:{registros:"contagem de termos"}},
    ambiental:{label:"Procedimentos ambientais",date:"data do procedimento",dims:["unidade","mes","tipo"],metrics:{registros:"contagem de procedimentos",multas_reais:"soma em reais",area_embargada_ha:"soma em hectares",area_desmatada_ha:"soma em hectares",animais:"soma de animais"}},
    transito:{label:"Autos de trânsito",date:"data da infração",dims:["unidade","mes","tipo"],metrics:{registros:"contagem de autos",autos_com_remocao:"autos sinalizados com remoção",testes_etilometro:"autos sinalizados com teste"}},
    guarda:{label:"Relatórios de guarda",date:"data do serviço",dims:["unidade","mes","tipo"],metrics:{registros:"contagem de relatórios",empregos_efetivo:"soma de empregos de efetivo, não pessoas únicas",eventos:"soma de eventos"}},
    abordagens:{label:"Abordagens",date:"data do registro",dims:["unidade","mes","tipo"],metrics:{registros:"contagem de abordagens",pessoas_abordadas:"soma de pessoas por abordagem"}},
    atividades:{label:"Atividades documentadas",date:"data da atividade",dims:["unidade","mes","tipo"],metrics:{registros:"contagem de atividades, não ocorrências policiais"}}
  };
  const a=units[0],b=units[1],c=units[2];
  const occ=(mes,unidade,bairro,natureza,origem,resultado,turno,faixa_etaria,contexto,conducoes,recuperacoes)=>({mes,unidade,bairro,natureza,origem,resultado,turno,faixa_etaria,contexto,conducoes,recuperacoes});
  const dv="MARIA DA PENHA / VIOLÊNCIA DOMÉSTICA",rv="ROUBO DE VEÍCULO";
  const records={
    ocorrencias:[
      occ("2026-01",a,"BAIRRO ALFA (FICTÍCIO)",[dv,dv],"ACIONAMENTO","CONDUÇÃO","DIURNO","ADULTO","CONFLITO RELATADO",1,0),
      occ("2026-01",a,"BAIRRO ALFA (FICTÍCIO)",[rv],"PATRULHAMENTO","RECUPERAÇÃO","NOTURNO","ADULTO","BEM RECUPERADO",0,1),
      occ("2026-01",b,"BAIRRO BETA (FICTÍCIO)",["HOMICÍDIO"],"ACIONAMENTO","ORIENTAÇÃO","DIURNO","NÃO INFORMADO","NÃO CLASSIFICADO",0,0),
      occ("2026-02",a,"BAIRRO ALFA (FICTÍCIO)",[dv,rv],"ACIONAMENTO","CONDUÇÃO","NOTURNO","ADULTO","CONFLITO RELATADO",2,1),
      occ("2026-02",b,"BAIRRO BETA (FICTÍCIO)",[dv],"ACIONAMENTO","ORIENTAÇÃO","DIURNO","ADULTO","CONFLITO RELATADO",0,0),
      occ("2026-02",b,"BAIRRO BETA (FICTÍCIO)",["TENTATIVA DE HOMICÍDIO"],"PATRULHAMENTO","CONDUÇÃO","NOTURNO","NÃO INFORMADO","NÃO CLASSIFICADO",1,0),
      occ("2026-02",c,"NÃO INFORMADO",[rv],"PATRULHAMENTO","RECUPERAÇÃO","DIURNO","NÃO INFORMADO","BEM RECUPERADO",0,1),
      occ("2026-03",a,"BAIRRO ALFA (FICTÍCIO)",[dv],"ACIONAMENTO","ORIENTAÇÃO","DIURNO","ADULTO","CONFLITO RELATADO",0,0),
      occ("2026-03",b,"BAIRRO BETA (FICTÍCIO)",["HOMICÍDIO CULPOSO"],"ACIONAMENTO","CONDUÇÃO","NOTURNO","ADULTO","NÃO CLASSIFICADO",1,0)
    ],
    tcos:[{mes:"2026-01",unidade:a},{mes:"2026-02",unidade:a},{mes:"2026-03",unidade:b}],
    ambiental:[{mes:"2026-01",unidade:c,tipo:"AUTO DE INFRAÇÃO",multas_reais:1200,area_embargada_ha:0,area_desmatada_ha:2.5,animais:0},{mes:"2026-02",unidade:c,tipo:"EMBARGO",multas_reais:0,area_embargada_ha:4,area_desmatada_ha:0,animais:0},{mes:"2026-03",unidade:c,tipo:"FAUNA",multas_reais:0,area_embargada_ha:0,area_desmatada_ha:0,animais:3}],
    transito:[{mes:"2026-02",unidade:c,tipo:"AUTO",autos_com_remocao:1,testes_etilometro:0},{mes:"2026-03",unidade:c,tipo:"AUTO",autos_com_remocao:0,testes_etilometro:1}],
    guarda:[{mes:"2026-01",unidade:c,tipo:"SERVIÇO",empregos_efetivo:4,eventos:1},{mes:"2026-02",unidade:c,tipo:"SERVIÇO",empregos_efetivo:3,eventos:0}],
    abordagens:[{mes:"2026-02",unidade:c,tipo:"PESSOAS",pessoas_abordadas:3},{mes:"2026-02",unidade:c,tipo:"PESSOAS",pessoas_abordadas:2}],
    atividades:[{mes:"2026-01",unidade:c,tipo:"VISITA EDUCATIVA"},{mes:"2026-02",unidade:c,tipo:"POLICIAMENTO MONTADO"}]
  };
  // Campos adicionais exclusivamente fictícios; não reproduzem registros policiais.
  records.ocorrencias.forEach((r,i)=>Object.assign(r,{tipo_registro:"BO FICTÍCIO",meio_empregado:["NÃO INFORMADO","OUTRO","SEM MEIO REGISTRADO"][i%3],perfil_vitima:["ADULTO","NÃO INFORMADO","PESSOA JURÍDICA"][i%3],perfil_infrator:["ADULTO","NÃO INFORMADO"][i%2],armas:i===2?1:0,municoes:i===2?4:0,orientacoes:r.resultado==="ORIENTAÇÃO"?1:0,bens_recuperados:r.recuperacoes,entorpecentes_gramas:i===5?25:0}));
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
  const invalid=()=>{throw new Error("Parâmetros inválidos ou não autorizados");};
  const keys=(obj,allowed)=>{if(!plain(obj)||Object.keys(obj).some(k=>!allowed.includes(k)))invalid();};
  const months=["2026-01","2026-02","2026-03"];
  const period=p=>{keys(p,["inicio","fim"]);if(!months.includes(p.inicio)||!months.includes(p.fim)||p.inicio>p.fim)invalid();return {inicio:p.inicio,fim:p.fim};};
  const list=(x,allowed,max)=>{if(!Array.isArray(x)||x.length>max||x.some(v=>typeof v!=="string"||!allowed.includes(v))||new Set(x).size!==x.length)invalid();return [...x];};
  const vals=(domain,k)=>[...new Set(records[domain].flatMap(r=>Array.isArray(r[k])?r[k]:[r[k]]))].sort();
  function query(args,forced){
    keys(args,["dominio","periodo","filtros","agrupar_por","medidas"]);
    const domain=forced||(args.dominio===undefined?"ocorrencias":args.dominio);
    if(typeof domain!=="string"||!own(domains,domain)||(forced&&args.dominio!==undefined&&args.dominio!==forced))invalid();
    const d=domains[domain],p=period(args.periodo),f=args.filtros===undefined?{}:args.filtros;
    keys(f,d.dims.filter(k=>k!=="mes"));
    const filters={};
    for(const k of Object.keys(f)){filters[k]=list(f[k],vals(domain,k),12);if(!filters[k].length)invalid();}
    const group=list(args.agrupar_por===undefined?[]:args.agrupar_por,d.dims,2);
    const measures=list(args.medidas===undefined?["registros"]:args.medidas,Object.keys(d.metrics),5);
    if(!measures.length)invalid();
    const match=(r,k,v)=>(Array.isArray(r[k])?r[k]:[r[k]]).some(x=>v.includes(x));
    const rows=records[domain].filter(r=>r.mes>=p.inicio&&r.mes<=p.fim&&Object.keys(filters).every(k=>match(r,k,filters[k])));
    const totals=Object.fromEntries(measures.map(k=>[k,0])),groups=new Map();
    const add=(target,r)=>{for(const k of measures)target[k]+=k==="registros"?1:r[k];};
    for(const r of rows){
      add(totals,r);
      if(group.length){
        let combinations=[[]];
        for(const k of group)combinations=combinations.flatMap(x=>[...new Set(Array.isArray(r[k])?r[k]:[r[k]])].filter(v=>!own(filters,k)||filters[k].includes(v)).map(v=>[...x,v]));
        for(const combo of combinations){
          const key=JSON.stringify(combo);
          if(!groups.has(key))groups.set(key,{dimensoes:Object.fromEntries(group.map((k,i)=>[k,combo[i]])),valores:Object.fromEntries(measures.map(k=>[k,0]))});
          add(groups.get(key).valores,r);
        }
      }
    }
    return {fonte:version,dados_ficticios:true,dominio:domain,periodo:p,criterio_data:d.date,medidas:Object.fromEntries(measures.map(k=>[k,d.metrics[k]])),total:totals,grupos:[...groups.values()].sort((x,y)=>JSON.stringify(x.dimensoes).localeCompare(JSON.stringify(y.dimensoes))),aviso:group.includes("natureza")?"Uma ocorrência pode pertencer a mais de uma natureza; grupos não necessariamente somáveis.":"Somente dados sintéticos; não representa a atividade real."};
  }
  function dictionary(args){
    keys(args,["dominio"]);
    const names=args.dominio===undefined?Object.keys(domains):[args.dominio];
    if(names.some(x=>typeof x!=="string"||!own(domains,x)))invalid();
    return {fonte:version,dados_ficticios:true,dominios:names.map(n=>({dominio:n,descricao:domains[n].label,criterio_data:domains[n].date,dimensoes:domains[n].dims.map(k=>({campo:k,valores_ficticios:vals(n,k)})),medidas:{...domains[n].metrics}})),limites:"Protótipo agregado. Não inclui texto livre, identificadores, endereços exatos ou dados reais. Perfis e materiais são exemplos sintéticos, não cobertura integral do cadastro."};
  }
  function compare(args){
    keys(args,["dominio","anterior","atual","filtros","medidas"]);
    const prev=period(args.anterior),next=period(args.atual);if(prev.fim>=next.inicio)invalid();
    const input={dominio:args.dominio,filtros:args.filtros,medidas:args.medidas};
    const x=query({...input,periodo:prev}),y=query({...input,periodo:next});
    return {fonte:version,dados_ficticios:true,anterior:prev,atual:next,dominio:x.dominio,comparacao:Object.keys(x.total).map(k=>({medida:k,anterior:x.total[k],atual:y.total[k],diferenca:y.total[k]-x.total[k],variacao_percentual:x.total[k]===0?null:Math.round((y.total[k]-x.total[k])/x.total[k]*10000)/100})),aviso:"Base anterior zero: variação percentual indefinida. Períodos de duração diferente exigem interpretação."};
  }
  function report(args){
    keys(args,["dominio","periodo","filtros","medidas"]);
    const base=query(args),d=domains[base.dominio];
    return {fonte:version,dados_ficticios:true,identificacao:"HOMOLOGAÇÃO — DADOS FICTÍCIOS",resumo:base,por_mes:query({...args,agrupar_por:["mes"]}).grupos,por_unidade:query({...args,agrupar_por:["unidade"]}).grupos,por_categoria:d.dims.includes("natureza")?query({...args,agrupar_por:["natureza"]}).grupos:d.dims.includes("tipo")?query({...args,agrupar_por:["tipo"]}).grupos:[],aviso:"Identificar todas as páginas como fictícias. Não somar categorias de naturezas como se fossem ocorrências distintas."};
  }
  function geo(args){keys(args,["periodo","filtros","medidas"]);return query({...args,agrupar_por:["bairro"]},"ocorrencias");}
  function historical(args){keys(args,["periodo","filtros"]);return {...query({...args,agrupar_por:["contexto"]},"ocorrencias"),aviso:"Categorias contextuais sintéticas pré-classificadas; não realiza leitura de relatos livres."};}
  function specialized(args){if(!plain(args)||!own(args,"dominio")||args.dominio==="ocorrencias")invalid();return query(args);}
  const handlers={
    consultar_ocorrencias:args=>query(args,"ocorrencias"),
    consultar_estatisticas:args=>query(args),
    comparar_periodos:compare,
    consultar_geografia:geo,
    analisar_historicos:historical,
    consultar_unidades_especializadas:specialized,
    dados_relatorio:report,
    consultar_dicionario:dictionary
  };
  return Object.freeze({version,tools:Object.freeze(Object.keys(handlers)),call:(name,args)=>{if(!own(handlers,name))throw new Error("Ferramenta não autorizada");return handlers[name](args);}});
}
// END GENERATED CORE
const ANALYTICS=createSyntheticAnalytics();
const catalog=ANALYTICS.call("consultar_dicionario",{}).dominios;
const MONTHS=["2026-01","2026-02","2026-03"];
const e=values=>({type:"string",enum:values});
const array=(values,max,min=0)=>({type:"array",items:e(values),minItems:min,maxItems:max,uniqueItems:true});
const schema=(properties,required=[])=>({type:"object",properties,required,additionalProperties:false});
const period=schema({inicio:e(MONTHS),fim:e(MONTHS)},["inicio","fim"]);
const domainNames=catalog.map(d=>d.dominio);
const occ=catalog.find(d=>d.dominio==="ocorrencias");
const dims=ds=>[...new Set(ds.flatMap(d=>d.dimensoes.map(x=>x.campo)))];
const metrics=ds=>[...new Set(ds.flatMap(d=>Object.keys(d.medidas)))];
const filterSchema=ds=>schema(Object.fromEntries(dims(ds).filter(k=>k!=="mes").map(k=>[k,array([...new Set(ds.flatMap(d=>d.dimensoes.filter(x=>x.campo===k).flatMap(x=>x.valores_ficticios)))],12,1)])));
const props=(ds,group=true)=>({periodo:period,filtros:filterSchema(ds),...(group?{agrupar_por:array(dims(ds),2)}:{}),medidas:array(metrics(ds),5,1)});
const hints={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const tool=(name,description,inputSchema)=>({name,description:description+" Somente dados fictícios v2, janeiro a março de 2026; consulte o dicionário para valores e medidas válidos por domínio.",inputSchema,annotations:hints});
const TOOLS=[
 tool("consultar_ocorrencias","Contagens e medidas de ocorrências fictícias, com filtros combináveis e até dois agrupamentos.",schema(props([occ]),["periodo"])),
 tool("consultar_estatisticas","Consulta agregada por domínio. Medidas e filtros precisam pertencer ao domínio selecionado.",schema({dominio:e(domainNames),...props(catalog)},["periodo"])),
 tool("comparar_periodos","Compara períodos não sobrepostos; base anterior zero retorna percentual nulo.",schema({dominio:e(domainNames),anterior:period,atual:period,filtros:filterSchema(catalog),medidas:array(metrics(catalog),5,1)},["anterior","atual"])),
 tool("consultar_geografia","Agrupamento por bairros fictícios; sem endereços ou coordenadas reais.",schema(props([occ],false),["periodo"])),
 tool("analisar_historicos","Contagens por contexto pré-classificado fictício. Não lê textos livres.",schema({periodo:period,filtros:filterSchema([occ])},["periodo"])),
 tool("consultar_unidades_especializadas","Indicadores fictícios de termos, ambiente, trânsito, guarda, abordagens e atividades.",schema({dominio:e(domainNames.filter(n=>n!=="ocorrencias")),...props(catalog.filter(d=>d!==occ))},["dominio","periodo"])),
 tool("dados_relatorio","Agregados para relatório com séries mensais, por unidade e categoria. Não gera PDF no servidor.",schema({dominio:e(domainNames),...props(catalog,false)},["periodo"])),
 tool("consultar_dicionario","Catálogo de dimensões, valores, medidas e limites dos sete domínios fictícios.",schema({dominio:e(domainNames)}))
];
function valid(s,v){
 if(s.type==="string")return typeof v==="string"&&s.enum.includes(v);
 if(s.type==="array")return Array.isArray(v)&&v.length>=s.minItems&&v.length<=s.maxItems&&new Set(v).size===v.length&&v.every(x=>valid(s.items,x));
 if(s.type==="object")return obj(v)&&s.required.every(k=>Object.hasOwn(v,k))&&Object.keys(v).every(k=>Object.hasOwn(s.properties,k)&&valid(s.properties[k],v[k]));
 return false;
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
async function authorized(req,now){
 if((Deno.env.get("SUPABASE_URL")??"")!=="https://"+PROJECT_REF+".supabase.co")return null;
 const provided=req.headers.get("authorization")??"";
 if(!provided.startsWith("Bearer ")||!TOKEN_FORMAT.test(provided.slice(7)))return null;
 const raw=Deno.env.get("SIE_CPC_MUSE_ANALYTICS_CREDENTIALS")??"";
 if(!raw||raw.length>8192)return null;
 let credentials;try{credentials=JSON.parse(raw)}catch(_){return null}
 if(!Array.isArray(credentials)||credentials.length<1||credentials.length>8)return null;
 const ids=new Set(),hashes=new Set();
 for(const c of credentials){
  if(!obj(c)||Object.keys(c).length!==3||typeof c.id!=="string"||!/^poc-[a-z0-9-]{1,32}$/.test(c.id)||typeof c.token_sha256!=="string"||!/^[a-f0-9]{64}$/.test(c.token_sha256)||typeof c.expires_at!=="string"||!Number.isFinite(Date.parse(c.expires_at))||ids.has(c.id)||hashes.has(c.token_sha256))return null;
  ids.add(c.id);hashes.add(c.token_sha256);
 }
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(provided.slice(7))))).map(x=>x.toString(16).padStart(2,"0")).join("");
 const match=credentials.find(c=>equalSecret(c.token_sha256,hash));
 if(!match)return null;
 const expiry=Date.parse(match.expires_at);
 return expiry>now&&expiry<=now+7*86400000?match.id:null;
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
let windowStart=0,requestCount=0;const identityCounts=new Map();
function quota(now,identity){if(now-windowStart>=60000){windowStart=now;requestCount=0;identityCounts.clear()}const count=(identityCounts.get(identity)??0)+1;identityCounts.set(identity,count);return ++requestCount<=120&&count<=60;}
Deno.serve(async req=>{
 const now=Date.now(),id=crypto.randomUUID();let identity="unauthenticated";
 const log=(outcome,method="http",tool="none")=>console.log(JSON.stringify({component:"muse-cpc-analytics-teste",request_id:id,identity,outcome,method,tool,at:new Date(now).toISOString()}));
 try{
  const actor=await authorized(req,now);if(!actor){log("denied");return json({error:"Acesso não autorizado" },401,{"WWW-Authenticate":"Bearer"})}
  identity=actor;
  if(req.headers.has("origin")||new URL(req.url).search){log("denied_origin_or_query");return json({error:"Origem ou parâmetros de URL não permitidos"},403)}
  if(!quota(now,identity)){log("rate_limited");return json({error:"Limite temporário"},429,{"Retry-After":"60"})}
  if(req.method!=="POST")return json({error:"Método não permitido"},405,{"Allow":"POST"});
  const version=req.headers.get("mcp-protocol-version");
  if(version&&!VERSIONS.includes(version))return json({error:"Versão MCP não suportada"},400);
  if((req.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!=="application/json")return json({error:"Content-Type deve ser application/json"},415);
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
   result={protocolVersion:VERSIONS.includes(msg.params.protocolVersion)?msg.params.protocolVersion:VERSIONS[0],capabilities:{tools:{listChanged:false}},serverInfo:{name:"sie-cpc-muse-analytics-homologacao",version:VERSION},instructions:"Somente dados fictícios de homologação. Nunca apresente os números como dados reais."};
  }else if(msg.method==="ping"){result={}}
  else if(msg.method==="tools/list"){result={tools:TOOLS}}
  else if(msg.method==="tools/call"){
   if(!obj(msg.params)||typeof msg.params.name!=="string")return rpcError(rid,-32602,"Parâmetros inválidos");
   const name=msg.params.name;
   if(!TOOLS.some(t=>t.name===name)){log("unknown_tool","tools/call");return rpcError(rid,-32602,"Ferramenta não autorizada")}
   const args=Object.hasOwn(msg.params,"arguments")?msg.params.arguments:{};
   let data;try{if(Object.keys(msg.params).some(k=>k!=="name"&&k!=="arguments")||!valid(TOOLS.find(t=>t.name===name).inputSchema,args))throw new Error("invalid");data=ANALYTICS.call(name,args);}catch(_){log("invalid_args","tools/call",name);return rpcError(rid,-32602,"Filtros ou períodos inválidos")}
   data={...data,ambiente:"HOMOLOGAÇÃO — DADOS FICTÍCIOS"};
   log("ok","tools/call",name);
   result={content:[{type:"text",text:JSON.stringify(data)}]};
  }else{log("unknown_method");return rpcError(rid,-32601,"Método não encontrado")}
  if(msg.method!=="tools/call")log("ok",msg.method);
  return json({jsonrpc:"2.0",id:rid,result});
 }catch(_){log("internal_error");return rpcError(null,-32603,"Falha interna",500)}
});
