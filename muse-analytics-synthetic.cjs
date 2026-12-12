'use strict';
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
module.exports={createSyntheticAnalytics};
