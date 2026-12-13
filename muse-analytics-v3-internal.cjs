// Internal draft only. No connection, network, credentials, MCP endpoint or external release.
// Physical aggregates, not certified dashboard indicators. Do not expose reviewAggregate to clients.
'use strict';
const catalog = {
  "ocorrencias": {
    "table": "ocorrencias",
    "date": "data_ocorrencia",
    "where": "ativo IS TRUE",
    "basis": "data do fato; somente ativo=true; total físico, não consolidado oficial",
    "measures": {
      "prisoes_registradas": ["numero_prisoes", "sum"],
      "armas_registradas": ["quantidade_armas", "sum"],
      "conduzidos_registrados": [
        "numero_conduzidos",
        "sum"
      ],
      "orientacoes_registradas": [
        "orientacoes",
        "sum"
      ],
      "veiculos_recuperados_registrados": [
        "veiculos_recuperados",
        "sum"
      ]
    }
  },
  "tcos": {
    "table": "tcos",
    "date": "data_tco",
    "basis": "data TCO; contagem física, sem somar a BO",
    "measures": {}
  },
  "ambiental": {
    "table": "cipa_ocorrencias_ambientais",
    "date": "data_registro_inicio",
    "tz": true,
    "basis": "início do registro documental, não data do fato",
    "measures": {
      "procedimentos_administrativos": [
        "resultado_procedimento_administrativo",
        "flag"
      ],
      "educacao_ambiental": [
        "resultado_educacao_ambiental",
        "flag"
      ]
    }
  },
  "transito": {
    "table": "ciptur_autos_infracao",
    "date": "data_infracao",
    "basis": "data da infração; autos, não veículos únicos",
    "measures": {
      "autos_com_remocao": [
        "houve_remocao",
        "flag"
      ],
      "autos_com_etilometro": [
        "houve_teste_etilometro",
        "flag"
      ]
    }
  },
  "guarda_servicos": {
    "table": "cipg_servicos_guarda",
    "date": "data_servico",
    "basis": "data do serviço; registros de serviço",
    "measures": {}
  },
  "guarda_eventos": {
    "table": "cipg_eventos_guarda",
    "date": "data_evento",
    "basis": "data do evento; fonte separada de serviços",
    "measures": {}
  },
  "abordagens": {
    "table": "giro_abordagens",
    "date": "registrado_em",
    "tz": true,
    "basis": "data de registro; número de registros, não pessoas",
    "measures": {}
  },
  "cavalaria_legado": {
    "table": "cavalaria_servicos_produtividade",
    "date": "data_servico",
    "basis": "fonte legada isolada; não somar a cadastro unificado",
    "measures": {
      "abordagens_pessoas_registradas": [
        "abordagens_pessoas",
        "sum"
      ],
      "abordagens_motos_registradas": [
        "abordagens_motos",
        "sum"
      ],
      "abordagens_carros_registradas": [
        "abordagens_carros",
        "sum"
      ]
    }
  },
  "ambiental_autos": {
    "table": "cipa_autos_infracao",
    "date": "data_autuacao",
    "basis": "contagem física de autos por data de autuação; não somar a ocorrências",
    "measures": {}
  },
  "ambiental_notificacoes": {
    "table": "cipa_autos_notificacao",
    "date": "data_notificacao",
    "basis": "contagem de notificações por data documental",
    "measures": {}
  },
  "ambiental_embargos": {
    "table": "cipa_termos_embargo",
    "date": "data_embargo",
    "basis": "contagem de termos por data documental",
    "measures": {}
  },
  "ambiental_fauna": {
    "table": "cipa_fauna",
    "date": "data_registro",
    "basis": "registros de fauna e quantidade registrada; não equivale a animais únicos",
    "measures": {
      "quantidade_registrada": [
        "quantidade",
        "sum"
      ]
    }
  },
  "ambiental_educacao": {
    "table": "cipa_educacao_ambiental",
    "date": "data_acao",
    "basis": "ações e público estimado; não equivale a pessoas únicas",
    "measures": {
      "publico_estimado": [
        "publico_estimado",
        "sum"
      ]
    }
  },
  "atividades_documentadas": {
    "table": "cpc_atividades_documentadas",
    "date": "data_atividade",
    "basis": "atividade documentada; não equivale a ocorrência policial",
    "measures": {}
  },
  "acoes_preventivas": {
    "table": "acoes_preventivas",
    "date": "data_acao",
    "basis": "registros de ações; quantidade heterogênea ainda não consolidada",
    "measures": {}
  }
};
function own(o,k){return Object.prototype.hasOwnProperty.call(o,k)}

function plan(input){
 if(!input||Object.getPrototypeOf(input)!==Object.prototype||Object.keys(input).length!==2||!own(input,"domain")||!own(input,"month"))throw Error("INVALID_REQUEST");
 const {domain,month}=input;
 if(typeof domain!=="string"||!own(catalog,domain)||typeof month!=="string"||!/^20[0-9]{2}-(0[1-9]|1[0-2])$/.test(month))throw Error("INVALID_REQUEST");
 const d=catalog[domain], fields=["count(*)::bigint AS registros"];
 for(const [name,[col,kind]] of Object.entries(d.measures)){
   const predicate=kind==="flag"?`${col} IS TRUE`:`${col} > 0`;
   fields.push(`count(*) FILTER (WHERE ${predicate})::bigint AS ${name}_positivos`);
   fields.push(kind==="flag"?`count(*) FILTER (WHERE ${col} IS TRUE)::bigint AS ${name}`:`sum(${col}) FILTER (WHERE ${col} >= 0)::bigint AS ${name}`);
   fields.push(`count(*) FILTER (WHERE ${col} IS NULL${kind==="sum"?` OR ${col} < 0`:""})::bigint AS ${name}_invalidos`);
 }
 const date=d.tz?`(${d.date} AT TIME ZONE 'America/Boa_Vista')::date`:d.date;
 return {domain,month,basis:d.basis,text:`SELECT ${fields.join(", ")} FROM public.${d.table} WHERE ${date} >= $1::date AND ${date} < ($1::date + interval '1 month')${d.where?" AND "+d.where:""}`,values:[month+"-01"]};
}

function integer(v){if(typeof v==="string"&&/^(0|[1-9][0-9]*)$/.test(v))v=Number(v);if(!Number.isSafeInteger(v)||v<0)throw Error("INVALID_RESULT");return v}

function reviewAggregate(input,row){
 const p=plan(input),d=catalog[p.domain];
 if(!row||Object.getPrototypeOf(row)!==Object.prototype)throw Error("INVALID_RESULT");
 const keys=["registros",...Object.keys(d.measures).flatMap(k=>[k,k+"_positivos",k+"_invalidos"])];
 if(Object.keys(row).length!==keys.length||keys.some(k=>!own(row,k)))throw Error("INVALID_RESULT");
 const n=integer(row.registros),metrics={};
 for(const [k,[,kind]] of Object.entries(d.measures)){
 const pos=integer(row[k+"_positivos"]),invalid=integer(row[k+"_invalidos"]);
 if(pos+invalid>n)throw Error("INVALID_RESULT");
 const value=row[k]===null?null:integer(row[k]);
 if((value===null&&(kind==="flag"||pos>0))||(value!==null&&value<pos)||(kind==="flag"&&value!==pos))throw Error("INVALID_RESULT");
 metrics[k]={value,positive_rows:pos,invalid_rows:invalid};
 }
 return {state:"internal_review_only",domain:p.domain,month:p.month,basis:p.basis,records:n,metrics};
}

function dictionary(){return Object.entries(catalog).map(([domain,d])=>({domain,basis:d.basis,measures:["registros",...Object.keys(d.measures)],status:"internal_review_only"}))}
module.exports={plan,reviewAggregate,dictionary};
