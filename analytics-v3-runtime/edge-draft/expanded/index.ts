// @ts-nocheck
// Homologation only: all domain rows generated from private fixture. No operational relation access.
import pg from 'npm:pg@8.23.1';
import * as tls from 'node:tls';
// BEGIN CORE
// Internal only. Fixed queries, no arbitrary SQL or network. Reference labels need institutional review before release.
const spec={
  "ocorrencias": {
    "table": "ocorrencias",
    "date": "data_ocorrencia",
    "active": true,
    "metrics": [
      "numero_prisoes",
      "numero_conduzidos",
      "orientacoes",
      "veiculos_recuperados",
      "quantidade_armas",
      "quantidade_arma_branca",
      "quantidade_municoes",
      "veiculos_restricao",
      "foragidos",
      "quantidade_autos_infracao"
    ],
    "decimals": [
      "maconha",
      "cocaina",
      "pasta_base",
      "crack",
      "skank"
    ],
    "flags": [
      "tatico_setorial",
      "ame"
    ],
    "dims": [
      "natureza",
      "unidade",
      "subunidade",
      "bairro",
      "origem_acionamento",
      "origem_ocorrencia",
      "vitima_sexo",
      "infrator_sexo",
      "vitima_nacionalidade",
      "infrator_nacionalidade",
      "vitima_idade",
      "infrator_idade",
      "vitima_tipo",
      "status_atendimento",
      "tipo_registro",
      "disparo",
      "auto_resistencia",
      "auto_resistencia_resultou_morte",
      "dia_semana",
      "turno",
      "mes"
    ],
    "note": "registros ativos; pessoas principais, não total de pessoas; natureza PPE associada, não consolidação oficial; valores legados de drogas com unidade a conciliar"
  },
  "tcos": {
    "table": "tcos",
    "date": "data_tco",
    "dims": [
      "unidade"
    ],
    "note": "registros TCO separados de ocorrencias"
  },
  "ambiental": {
    "table": "cipa_ocorrencias_ambientais",
    "date": "data_registro_inicio",
    "tz": true,
    "flags": [
      "resultado_procedimento_administrativo",
      "resultado_educacao_ambiental"
    ],
    "note": "data documental"
  },
  "transito": {
    "table": "ciptur_autos_infracao",
    "date": "data_infracao",
    "metrics": [
      "pontos_snapshot"
    ],
    "decimals": [
      "valor_snapshot"
    ],
    "flags": [
      "houve_remocao",
      "houve_teste_etilometro"
    ],
    "dims": [
      "unidade",
      "gravidade_snapshot"
    ],
    "note": "autos, não veículos únicos"
  },
  "guarda_servicos": {
    "table": "cipg_servicos_guarda",
    "date": "data_servico",
    "metrics": [
      "rondas_realizadas",
      "intercorrencias",
      "efetivo_ordinario",
      "efetivo_svi",
      "saidas_autorizadas"
    ],
    "decimals": [
      "km_rodados",
      "litros_abastecidos"
    ],
    "flags": [
      "alteracao_pessoal",
      "alteracao_instalacoes",
      "alteracao_material"
    ],
    "dims": [
      "unidade"
    ],
    "note": "registros de serviços; efetivo somado não é total de policiais únicos"
  },
  "guarda_eventos": {
    "table": "cipg_eventos_guarda",
    "date": "data_evento",
    "flags": [
      "acionou_viatura"
    ],
    "note": "eventos separados de serviços"
  },
  "abordagens": {
    "table": "giro_abordagens",
    "date": "registrado_em",
    "tz": true,
    "metrics": [
      "quantidade_pessoas"
    ],
    "dims": [
      "unidade",
      "bairro"
    ],
    "note": "registros e pessoas contabilizadas, não pessoas únicas"
  },
  "cavalaria_legado": {
    "table": "cavalaria_servicos_produtividade",
    "date": "data_servico",
    "metrics": [
      "abordagens_pessoas",
      "abordagens_motos",
      "abordagens_carros",
      "rops_produzidos",
      "veiculos_removidos",
      "foragidos_presos",
      "armas_apreendidas"
    ],
    "dims": [
      "unidade",
      "bairro"
    ],
    "note": "fonte legada, não somar ao cadastro unificado"
  },
  "ambiental_autos": {
    "table": "cipa_autos_infracao",
    "date": "data_autuacao",
    "decimals": [
      "valor_multa",
      "area_embargada_ha",
      "area_desmatada_constatada_ha"
    ],
    "note": "autos e valores registrados, não arrecadacao"
  },
  "ambiental_notificacoes": {
    "table": "cipa_autos_notificacao",
    "date": "data_notificacao"
  },
  "ambiental_embargos": {
    "table": "cipa_termos_embargo",
    "date": "data_embargo",
    "decimals": [
      "area_embargada_ha"
    ],
    "note": "área registrada, sem deduplicacao geográfica"
  },
  "ambiental_fauna": {
    "table": "cipa_fauna",
    "date": "data_registro",
    "metrics": [
      "quantidade"
    ],
    "note": "quantidade registrada, não animais únicos"
  },
  "ambiental_educacao": {
    "table": "cipa_educacao_ambiental",
    "date": "data_acao",
    "metrics": [
      "publico_estimado"
    ],
    "note": "público estimado, não pessoas únicas"
  },
  "atividades_documentadas": {
    "table": "cpc_atividades_documentadas",
    "date": "data_atividade",
    "dims": [
      "unidade",
      "subunidade"
    ],
    "note": "atividades não equivalem a ocorrências"
  },
  "acoes_preventivas": {
    "table": "acoes_preventivas",
    "date": "data_acao",
    "metrics": [
      "quantidade"
    ],
    "note": "unidades de quantidade heterogêneas; soma bloqueada até validar tipo"
  },
  "ambiental_pessoas": {
    "table": "cipa_pessoas_envolvidas",
    "linked": true,
    "flags": [
      "auto_resistencia_prisao",
      "conduzido"
    ],
    "note": "registros de pessoas vinculados à data do fato, não pessoas únicas"
  },
  "ambiental_tcos": {
    "table": "cipa_tcos_ambientais",
    "linked": true,
    "note": "TCOs ambientais vinculados à data do fato"
  },
  "ambiental_tdba": {
    "table": "cipa_tdba",
    "linked": true,
    "decimals": [
      "valor_bens"
    ],
    "note": "quantidade heterogênea não somada; valor registrado"
  }
};
const enums={
  "origem_acionamento": [
    "CICC",
    "PATRULHAMENTO",
    "ABORDAGEM",
    "MISSAO",
    "OPERACAO",
    "OUTRA"
  ],
  "vitima_sexo": [
    "F",
    "M",
    "OUTRO",
    "NI — NÃO INFORMADO"
  ],
  "infrator_sexo": [
    "F",
    "M",
    "OUTRO",
    "NI — NÃO INFORMADO"
  ],
  "vitima_nacionalidade": [
    "BR",
    "VE",
    "GY",
    "HT",
    "CO",
    "CU",
    "PE",
    "BO",
    "AR",
    "PY",
    "SR",
    "FR",
    "OUTRA",
    "NI"
  ],
  "infrator_nacionalidade": [
    "BR",
    "VE",
    "GY",
    "HT",
    "CO",
    "CU",
    "PE",
    "BO",
    "AR",
    "PY",
    "SR",
    "FR",
    "OUTRA",
    "NI"
  ],
  "vitima_tipo": [
    "ESTADO_RORAIMA",
    "PESSOA_FISICA"
  ],
  "status_atendimento": [
    "ATENDIDA",
    "DEMANDA REPRIMIDA"
  ],
  "tipo_registro": [
    "BO",
    "ROP",
    "TS",
    "AME",
    "TCO",
    "NI — NÃO INFORMADO"
  ],
  "disparo": [
    "SIM",
    "NÃO",
    "NI — NÃO INFORMADO"
  ],
  "auto_resistencia": [
    "SIM",
    "NÃO",
    "NI — NÃO INFORMADO"
  ],
  "auto_resistencia_resultou_morte": [
    "SIM",
    "NÃO"
  ],
  "gravidade_snapshot": [
    "LEVE",
    "MÉDIA",
    "GRAVE",
    "GRAVÍSSIMA"
  ]
};
function build(spec,enums){
 const own=(o,k)=>Object.hasOwn(o,k);
 const exact=(x,k)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===k.length&&k.every(y=>own(x,y));
 const quoted=s=>"'"+s.replaceAll("'","''")+"'";
 const date=d=>d.linked?"o.data_ocorrencia":d.tz?`(s.${d.date} AT TIME ZONE 'America/Boa_Vista')::date`:`s.${d.date}`;
 function plan(input){
  if(!exact(input,['dominio','mes','indicador'])||typeof input.dominio!=='string'||!own(spec,input.dominio)||typeof input.mes!=='string'||!/^20\d\d-(0[1-9]|1[0-2])$/.test(input.mes)||typeof input.indicador!=='string')throw Error('INVALID_REQUEST');
  const d=spec[input.dominio],k=input.indicador;
  let from=`public.${d.table} s`,condition=d.active?' AND s.ativo IS TRUE':'';
  if(d.linked){from+=' JOIN public.ocorrencias o ON o.id=s.ocorrencia_id';condition=' AND o.ativo IS TRUE'}
  const dt=date(d),where=`${dt} >= $1::date AND ${dt} < ($1::date + interval '1 month')${condition}`;
  let expr="'TOTAL'::text",value="count(*)::text",support="count(*)",basis=d.note||'contagem de registros da fonte';
  if(k==='registros'){}
  else if((d.metrics||[]).includes(k)||(d.decimals||[]).includes(k)){
   if(input.dominio==='acoes_preventivas'&&k==='quantidade')throw Error('UNIT_REVIEW_REQUIRED');
   // Legacy drug masses deliberately count nonzero records, not unverified mass totals.
   const drugs=input.dominio==='ocorrencias'&&(d.decimals||[]).includes(k);
   support=`count(*) FILTER (WHERE s.${k} > 0)`;
   value=drugs?`${support}::text`:`CASE WHEN count(*) FILTER (WHERE s.${k} IS NULL OR s.${k}<0)=0 THEN sum(s.${k})::text ELSE NULL END`;
   if(drugs)basis+='; registros com valor positivo, massa/unidade não certificada';
  }else if((d.flags||[]).includes(k)){support=`count(*) FILTER (WHERE s.${k} IS TRUE)`;value=`${support}::text`}
  else if((d.dims||[]).includes(k)){
   if(k==='natureza'){from+=' JOIN public.ocorrencias_naturezas_ppe l ON l.ocorrencia_id=s.id JOIN public.naturezas_ppe n ON n.id=l.natureza_id';expr="coalesce(nullif(trim(n.descricao_padronizada),''),'SEM CLASSIFICAÇÃO')";value="count(DISTINCT s.id)::text";support="count(DISTINCT s.id)";basis+='; BO distinto por natureza; grupos podem se sobrepor'}
   else if(k==='unidade'||k==='subunidade'){const field=k==='unidade'?'unidade_id':input.dominio==='ocorrencias'?'subunidade_operacional_id':'subunidade_id';from+=` LEFT JOIN public.unidades u ON u.id=s.${field}`;expr="coalesce(nullif(trim(u.sigla),''),'NÃO CLASSIFICADO')"}
   else if(k==='bairro'){expr="coalesce((SELECT min(b.nome) FROM public.bairros b WHERE upper(trim(b.nome))=upper(trim(s.bairro))), 'NÃO CLASSIFICADO')"}
   else if(k==='origem_ocorrencia'){expr="coalesce((SELECT min(b.nome) FROM public.bope_origens_ocorrencia b WHERE upper(trim(b.nome))=upper(trim(s.origem_ocorrencia))), 'NÃO CLASSIFICADO')"}
   else if(k==='vitima_idade'||k==='infrator_idade'){expr=`CASE WHEN s.${k} BETWEEN 0 AND 17 THEN '0–17' WHEN s.${k} BETWEEN 18 AND 29 THEN '18–29' WHEN s.${k} BETWEEN 30 AND 59 THEN '30–59' WHEN s.${k} BETWEEN 60 AND 120 THEN '60+' ELSE 'NÃO CLASSIFICADO' END`}
   else if(k==='mes')expr=`to_char(${dt},'YYYY-MM')`;
   else if(k==='dia_semana')expr=`extract(isodow from ${dt})::text`;
   else if(k==='turno')expr="CASE WHEN s.hora_inicial IS NULL THEN 'NÃO CLASSIFICADO' WHEN extract(hour from s.hora_inicial)<6 THEN '00–05' WHEN extract(hour from s.hora_inicial)<12 THEN '06–11' WHEN extract(hour from s.hora_inicial)<18 THEN '12–17' ELSE '18–23' END";
   else if(own(enums,k)){expr=`CASE WHEN upper(trim(s.${k})) IN (${enums[k].map(quoted).join(',')}) THEN upper(trim(s.${k})) ELSE 'NÃO CLASSIFICADO' END`}
   else throw Error('INVALID_DIMENSION');
  }else throw Error('INVALID_INDICATOR');
  return {dominio:input.dominio,mes:input.mes,indicador:k,basis,text:`SELECT ${expr} AS categoria, ${value} AS valor FROM ${from} WHERE ${where} GROUP BY 1 HAVING ${support} >= 5 AND count(*) >= 5 ORDER BY 1 LIMIT 101`,values:[input.mes+'-01']};
 }
 function dictionary(){return Object.entries(spec).map(([dominio,d])=>({dominio,indicadores:['registros',...(d.metrics||[]).filter(x=>!(dominio==='acoes_preventivas'&&x==='quantidade')),...(d.decimals||[]),...(d.flags||[]),...(d.dims||[])],criterio:d.note||'contagem de registros da fonte'}))}
 function review(input,rows){const p=plan(input);if(!Array.isArray(rows)||rows.length>100)throw Error('RESULT_LIMIT');const seen=new Set();const values=rows.map(r=>{if(!exact(r,['categoria','valor'])||typeof r.categoria!=='string'||!r.categoria.trim()||r.categoria.length>200||/[\x00-\x1f\x7f]/.test(r.categoria)||seen.has(r.categoria)||!(r.valor===null||typeof r.valor==='string'&&/^\d{1,15}(?:\.\d{1,8})?$/.test(r.valor)))throw Error('INVALID_RESULT');seen.add(r.categoria);return {categoria:r.categoria,valor:r.valor}});return {estado:'internal_review_only',dominio:p.dominio,mes:p.mes,indicador:p.indicador,criterio:p.basis,grupos:values,aviso:'Grupos pequenos e resultados incompletos podem ser omitidos; não interpretar ausência como zero.'}}
 return Object.freeze({plan,dictionary,review});
}
const expanded=build(spec,enums);

const FIXTURE_PREFIX="WITH fixture_base AS (SELECT month_start,g FROM analytics_v3_fixture.monthly_test CROSS JOIN LATERAL generate_series(1,records) AS g WHERE month_start=$1::date),\nh_ocorrencias AS (SELECT g::bigint AS id, month_start AS data_ocorrencia, true AS ativo, 2::integer AS numero_prisoes, 2::integer AS numero_conduzidos, 2::integer AS orientacoes, 2::integer AS veiculos_recuperados, 2::integer AS quantidade_armas, 2::integer AS quantidade_arma_branca, 2::integer AS quantidade_municoes, 2::integer AS veiculos_restricao, 2::integer AS foragidos, 2::integer AS quantidade_autos_infracao, 1.5::numeric AS maconha, 1.5::numeric AS cocaina, 1.5::numeric AS pasta_base, 1.5::numeric AS crack, 1.5::numeric AS skank, (g<=10) AS tatico_setorial, (g<=10) AS ame, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id, CASE WHEN g<=10 THEN 3 ELSE 4 END AS subunidade_operacional_id, CASE WHEN g<=10 THEN 'BAIRRO FICTÍCIO A' ELSE 'BAIRRO FICTÍCIO B' END AS bairro, CASE WHEN g<=10 THEN 'CICC' ELSE 'PATRULHAMENTO' END AS origem_acionamento, CASE WHEN g<=10 THEN 'ORIGEM FICTÍCIA A' ELSE 'ORIGEM FICTÍCIA B' END AS origem_ocorrencia, CASE WHEN g<=10 THEN 'F' ELSE 'M' END AS vitima_sexo, CASE WHEN g<=10 THEN 'F' ELSE 'M' END AS infrator_sexo, CASE WHEN g<=10 THEN 'BR' ELSE 'VE' END AS vitima_nacionalidade, CASE WHEN g<=10 THEN 'BR' ELSE 'VE' END AS infrator_nacionalidade, CASE WHEN g<=10 THEN 25 ELSE 40 END AS vitima_idade, CASE WHEN g<=10 THEN 25 ELSE 40 END AS infrator_idade, CASE WHEN g<=10 THEN 'ESTADO_RORAIMA' ELSE 'PESSOA_FISICA' END AS vitima_tipo, CASE WHEN g<=10 THEN 'ATENDIDA' ELSE 'DEMANDA REPRIMIDA' END AS status_atendimento, CASE WHEN g<=10 THEN 'BO' ELSE 'ROP' END AS tipo_registro, CASE WHEN g<=10 THEN 'SIM' ELSE 'NÃO' END AS disparo, CASE WHEN g<=10 THEN 'SIM' ELSE 'NÃO' END AS auto_resistencia, CASE WHEN g<=10 THEN 'SIM' ELSE 'NÃO' END AS auto_resistencia_resultou_morte, CASE WHEN g<=10 THEN TIME '08:00' ELSE TIME '14:00' END AS hora_inicial FROM fixture_base),\nh_tcos AS (SELECT g::bigint AS id, month_start AS data_tco, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id FROM fixture_base),\nh_cipa_ocorrencias_ambientais AS (SELECT g::bigint AS id, (month_start::timestamp + interval '12 hours') AT TIME ZONE 'America/Boa_Vista' AS data_registro_inicio, (g<=10) AS resultado_procedimento_administrativo, (g<=10) AS resultado_educacao_ambiental FROM fixture_base),\nh_ciptur_autos_infracao AS (SELECT g::bigint AS id, month_start AS data_infracao, 2::integer AS pontos_snapshot, 1.5::numeric AS valor_snapshot, (g<=10) AS houve_remocao, (g<=10) AS houve_teste_etilometro, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id, CASE WHEN g<=10 THEN 'LEVE' ELSE 'MÉDIA' END AS gravidade_snapshot FROM fixture_base),\nh_cipg_servicos_guarda AS (SELECT g::bigint AS id, month_start AS data_servico, 2::integer AS rondas_realizadas, 2::integer AS intercorrencias, 2::integer AS efetivo_ordinario, 2::integer AS efetivo_svi, 2::integer AS saidas_autorizadas, 1.5::numeric AS km_rodados, 1.5::numeric AS litros_abastecidos, (g<=10) AS alteracao_pessoal, (g<=10) AS alteracao_instalacoes, (g<=10) AS alteracao_material, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id FROM fixture_base),\nh_cipg_eventos_guarda AS (SELECT g::bigint AS id, month_start AS data_evento, (g<=10) AS acionou_viatura FROM fixture_base),\nh_giro_abordagens AS (SELECT g::bigint AS id, (month_start::timestamp + interval '12 hours') AT TIME ZONE 'America/Boa_Vista' AS registrado_em, 2::integer AS quantidade_pessoas, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id, CASE WHEN g<=10 THEN 'BAIRRO FICTÍCIO A' ELSE 'BAIRRO FICTÍCIO B' END AS bairro FROM fixture_base),\nh_cavalaria_servicos_produtividade AS (SELECT g::bigint AS id, month_start AS data_servico, 2::integer AS abordagens_pessoas, 2::integer AS abordagens_motos, 2::integer AS abordagens_carros, 2::integer AS rops_produzidos, 2::integer AS veiculos_removidos, 2::integer AS foragidos_presos, 2::integer AS armas_apreendidas, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id, CASE WHEN g<=10 THEN 'BAIRRO FICTÍCIO A' ELSE 'BAIRRO FICTÍCIO B' END AS bairro FROM fixture_base),\nh_cipa_autos_infracao AS (SELECT g::bigint AS id, month_start AS data_autuacao, 1.5::numeric AS valor_multa, 1.5::numeric AS area_embargada_ha, 1.5::numeric AS area_desmatada_constatada_ha FROM fixture_base),\nh_cipa_autos_notificacao AS (SELECT g::bigint AS id, month_start AS data_notificacao FROM fixture_base),\nh_cipa_termos_embargo AS (SELECT g::bigint AS id, month_start AS data_embargo, 1.5::numeric AS area_embargada_ha FROM fixture_base),\nh_cipa_fauna AS (SELECT g::bigint AS id, month_start AS data_registro, 2::integer AS quantidade FROM fixture_base),\nh_cipa_educacao_ambiental AS (SELECT g::bigint AS id, month_start AS data_acao, 2::integer AS publico_estimado FROM fixture_base),\nh_cpc_atividades_documentadas AS (SELECT g::bigint AS id, month_start AS data_atividade, CASE WHEN g<=10 THEN 1 ELSE 2 END AS unidade_id, CASE WHEN g<=10 THEN 3 ELSE 4 END AS subunidade_id FROM fixture_base),\nh_acoes_preventivas AS (SELECT g::bigint AS id, month_start AS data_acao, 2::integer AS quantidade FROM fixture_base),\nh_cipa_pessoas_envolvidas AS (SELECT g::bigint AS id, g::bigint AS ocorrencia_id, (g<=10) AS auto_resistencia_prisao, (g<=10) AS conduzido FROM fixture_base),\nh_cipa_tcos_ambientais AS (SELECT g::bigint AS id, g::bigint AS ocorrencia_id FROM fixture_base),\nh_cipa_tdba AS (SELECT g::bigint AS id, g::bigint AS ocorrencia_id, 1.5::numeric AS valor_bens FROM fixture_base),\nh_unidades AS (SELECT * FROM (VALUES (1,'UNIDADE FICTÍCIA A'),(2,'UNIDADE FICTÍCIA B'),(3,'SUBUNIDADE FICTÍCIA A'),(4,'SUBUNIDADE FICTÍCIA B')) v(id,sigla)),\nh_bairros AS (SELECT * FROM (VALUES ('BAIRRO FICTÍCIO A'),('BAIRRO FICTÍCIO B')) v(nome)),\nh_bope_origens_ocorrencia AS (SELECT * FROM (VALUES ('ORIGEM FICTÍCIA A'),('ORIGEM FICTÍCIA B')) v(nome)),\nh_ocorrencias_naturezas_ppe AS (SELECT g::bigint AS ocorrencia_id,CASE WHEN g<=10 THEN 1 ELSE 2 END AS natureza_id FROM fixture_base UNION ALL SELECT g::bigint,1 FROM fixture_base WHERE g=1),\nh_naturezas_ppe AS (SELECT * FROM (VALUES (1,'NATUREZA FICTÍCIA A'),(2,'NATUREZA FICTÍCIA B')) v(id,descricao_padronizada))\n";
function fixturePlan(input){const p=expanded.plan(input);if(!['2026-01','2026-02'].includes(input.mes)||!p.text.startsWith('SELECT ')||p.text.includes(';'))throw Error('INVALID_REQUEST');return {text:FIXTURE_PREFIX+p.text.replaceAll('public.','h_'),values:p.values};}
function createExpandedMcp({readFixture}){
 const label='HOMOLOGAÇÃO — DADOS FICTÍCIOS GERADOS A PARTIR DA FIXTURE';
 const names=['consultar_ocorrencias','consultar_estatisticas','comparar_periodos','consultar_geografia','consultar_unidades_especializadas','dados_relatorio','consultar_dicionario'];
 const dict=expanded.dictionary(),domains=dict.map(x=>x.dominio),months=['2026-01','2026-02'];
 const own=(o,k)=>Object.hasOwn(o,k),plain=o=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
 const keys=(o,allowed,required=[])=>plain(o)&&Object.keys(o).every(k=>allowed.includes(k))&&required.every(k=>own(o,k));
 const schema=(properties={},required=[])=>({type:'object',properties,required,additionalProperties:false});
 const month={type:'string',enum:months},period=schema({inicio:month,fim:month},['inicio','fim']);
 const common={dominio:{type:'string',enum:domains},indicador:{type:'string',description:'Indicador disponível para o domínio, conforme consultar_dicionario.'}};
 const tools=names.map(name=>({name,description:name==='consultar_dicionario'?'Lista os 18 domínios, indicadores, períodos e critérios.':name==='consultar_ocorrencias'?'Consulta agregada do domínio ocorrencias.':name==='consultar_geografia'?'Consulta agregada por bairro em domínio compatível.':name==='consultar_unidades_especializadas'?'Consulta agregada de domínio especializado.':name==='comparar_periodos'?'Compara janeiro e fevereiro de 2026 por indicador.':'Consulta mensal agregada por domínio e indicador.',inputSchema:name==='consultar_dicionario'?schema():name==='comparar_periodos'?schema({...common,anterior:month,atual:month},['dominio','indicador','anterior','atual']):schema({...common,periodo:period},['dominio','indicador','periodo']),annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
 const err=(id,code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
 const ok=(id,result)=>({jsonrpc:'2.0',id,result});
 const data=(id,p,isError=false)=>ok(id,{content:[{type:'text',text:JSON.stringify({ambiente:label,dados_ficticios:true,...p})}],isError});
 return {async dispatch(msg){
 if(!keys(msg,['jsonrpc','id','method','params'],['jsonrpc','method'])||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return err(null,-32600,'Requisição inválida');
 if(!own(msg,'id'))return msg.method==='notifications/initialized'?null:err(null,-32600,'Notificação não suportada');
 if(!(typeof msg.id==='string'&&msg.id.length<=128)&&!Number.isSafeInteger(msg.id))return err(null,-32600,'ID inválido');
 const id=msg.id,p=own(msg,'params')?msg.params:{};
 if(msg.method==='initialize'){if(!keys(p,['protocolVersion','capabilities','clientInfo'],['protocolVersion'])||typeof p.protocolVersion!=='string')return err(id,-32602,'Parâmetros inválidos');const vs=['2025-11-25','2025-06-18','2025-03-26'];return ok(id,{protocolVersion:vs.includes(p.protocolVersion)?p.protocolVersion:vs[0],serverInfo:{name:'sie-cpc-analytics-v3-ampliado',version:'0.4.0-homologation'},capabilities:{tools:{listChanged:false}},instructions:label+'; não são indicadores oficiais.'})}
 if(['ping','tools/list'].includes(msg.method))return keys(p,[])?ok(id,msg.method==='ping'?{}:{tools}):err(id,-32602,'Parâmetros inválidos');
 if(msg.method!=='tools/call')return err(id,-32601,'Método não autorizado');
 if(!keys(p,['name','arguments'],['name'])||!names.includes(p.name))return err(id,-32602,'Ferramenta não autorizada');
 const args=own(p,'arguments')?p.arguments:{},name=p.name;
 if(name==='consultar_dicionario')return keys(args,[])?data(id,{dominios:dict,periodos:months,indisponiveis:['analisar_historicos'],aviso:'Cada fonte fictícia possui registros gerados para teste. Não somar domínios.'}):err(id,-32602,'Parâmetros inválidos');
 const compare=name==='comparar_periodos',fields=compare?['dominio','indicador','anterior','atual']:['dominio','indicador','periodo'];
 if(!keys(args,fields,fields)||!dict.some(d=>d.dominio===args.dominio&&d.indicadores.includes(args.indicador)))return err(id,-32602,'Domínio ou indicador inválido');
 if(name==='consultar_ocorrencias'&&args.dominio!=='ocorrencias'||name==='consultar_geografia'&&args.indicador!=='bairro'||name==='consultar_unidades_especializadas'&&['ocorrencias','tcos','acoes_preventivas'].includes(args.dominio))return err(id,-32602,'Escopo incompatível');
 let start,end;if(compare){start=args.anterior;end=args.atual}else{if(!keys(args.periodo,['inicio','fim'],['inicio','fim']))return err(id,-32602,'Período inválido');start=args.periodo.inicio;end=args.periodo.fim}
 if(!months.includes(start)||!months.includes(end)||start>end||compare&&start===end)return err(id,-32602,'Período inválido');
 try{const rows=[];for(const mes of months.filter(x=>x>=start&&x<=end)){const input={dominio:args.dominio,mes,indicador:args.indicador};const v=expanded.review(input,await readFixture(input));rows.push({mes,criterio:v.criterio,grupos:v.grupos})}
 const counts=rows.map(x=>x.grupos.length===1&&x.grupos[0].categoria==='TOTAL'&&x.grupos[0].valor!==null?Number(x.grupos[0].valor):null);
 const valid=counts.every(Number.isSafeInteger);
 return data(id,{dominio:args.dominio,indicador:args.indicador,por_mes:rows,...(compare&&valid?{diferenca:counts[1]-counts[0],variacao_percentual:counts[0]>0?Math.round((counts[1]-counts[0])/counts[0]*10000)/100:null}:!compare&&valid?{total:counts.reduce((s,x)=>s+x,0)}:{}),aviso:'Resultados de teste; categorias podem se sobrepor. Grupos pequenos omitidos; ausência não equivale a zero.'});
 }catch(_){return data(id,{estado:'falha',aviso:'Consulta sintética não validada.'},true)}
 }};
}
// END CORE
const ROLE_CHECK=`SELECT (
 current_user = 'sie_cpc_analytics_reader' AND session_user = current_user
 AND current_database() = 'postgres'
 AND r.rolcanlogin AND NOT r.rolinherit AND r.rolconnlimit BETWEEN 1 AND 2
 AND EXISTS (SELECT 1 FROM pg_catalog.pg_stat_ssl s WHERE s.pid=pg_backend_pid() AND s.ssl)
 AND NOT (r.rolsuper OR r.rolbypassrls OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication)
 AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_auth_members m WHERE m.member=r.oid)
 AND current_setting('transaction_read_only') = 'on'
 AND current_setting('row_security') = 'on'
 ) AS reader_ok FROM pg_catalog.pg_roles r WHERE r.rolname=current_user`;
const FIXTURE_CHECK=`SELECT (
 count(month_start)=2 AND sum(records)=45
 AND pg_catalog.row_security_active('analytics_v3_fixture.monthly_test'::regclass)
 AND NOT pg_catalog.has_table_privilege(current_user,'analytics_v3_fixture.monthly_test','INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES')
 AND NOT pg_catalog.has_any_column_privilege(current_user,'analytics_v3_fixture.monthly_test','INSERT,UPDATE,REFERENCES')
 AND NOT pg_catalog.has_column_privilege(current_user,'analytics_v3_fixture.monthly_test','internal_note','SELECT')
 AND NOT pg_catalog.has_schema_privilege(current_user,'analytics_v3_fixture','CREATE')
 ) AS fixture_ok
 FROM analytics_v3_fixture.monthly_test`;
async function checkFixture(client){
 const result=await client.query(FIXTURE_CHECK);
 if(result.rows.length!==1||result.rows[0].fixture_ok!==true)throw Error('FIXTURE_REJECTED');
}
async function withReader(pool,work){
 let client,stage='connect';
 try{
  client=await pool.connect();
  stage='transaction';
  await client.query('BEGIN READ ONLY');
  await client.query('SET LOCAL search_path = pg_catalog');
  await client.query("SET LOCAL statement_timeout = '3000ms'");
  await client.query("SET LOCAL lock_timeout = '1000ms'");
  await client.query('SET LOCAL row_security = on');
  stage='role';
  const role=await client.query(ROLE_CHECK);
  if(role.rows.length!==1||role.rows[0].reader_ok!==true)throw Error('ROLE_REJECTED');
  stage='fixture';
  const result=await work(client);
  stage='commit';
  await client.query('COMMIT');
  return result;
 }catch(err){
  // Never print the raw error, connection string, certificate or credentials.
  const allowed=['28P01','28000','42501','25006','53300','57014','ENETUNREACH','EHOSTUNREACH','ECONNREFUSED','ECONNRESET','ETIMEDOUT','ENOTFOUND','EAI_AGAIN','ERR_NOT_IMPLEMENTED','ERR_TLS_CERT_ALTNAME_INVALID','SELF_SIGNED_CERT_IN_CHAIN','UNABLE_TO_VERIFY_LEAF_SIGNATURE','UNABLE_TO_GET_ISSUER_CERT_LOCALLY','CERT_HAS_EXPIRED'];
  const code=allowed.includes(err?.code)?err.code:'UNCLASSIFIED';
  console.warn(JSON.stringify({component:'sie-cpc-v3',stage,code}));
  if(client){try{await client.query('ROLLBACK')}catch(_){}}
  throw Error('INTERNAL_READ_FAILED');
 }finally{
  if(client)client.release(true);
 }
}
function config(env){
 if(!env||env.SIE_CPC_ANALYTICS_MODE!=='homologation')throw Error('CONFIG_REJECTED');
 const ref=env.SIE_CPC_ANALYTICS_HOMOLOGATION_REF;
 if(typeof ref!=='string'||!/^[a-z0-9]{20}$/.test(ref)||
    env.SUPABASE_URL!=='https://'+ref+'.supabase.co')throw Error('CONFIG_REJECTED');
 const password=env.SIE_CPC_ANALYTICS_READER_PASSWORD;
 const ca=env.SIE_CPC_ANALYTICS_DB_CA_PEM;
 if(typeof password!=='string'||password.length<32||password.length>256||/\s|\x00/.test(password))throw Error('READER_SECRET_INVALID');
 if(typeof ca!=='string'||ca.length>65536)throw Error('CA_SECRET_INVALID');
 const certs=ca.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g);
 if(!certs||ca.replace(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g,'').trim()!=='')throw Error('CA_SECRET_INVALID');
 // Edge runtime: delegate PEM parsing and chain verification to the actual TLS handshake.
 // No plaintext fallback, no disabled verification, no change to trusted CA or hostname.
 if(typeof tls.checkServerIdentity!=='function')throw Error('TLS_API_UNAVAILABLE');
 const host='db.'+ref+'.supabase.co';
 return {
  host,port:5432,database:'postgres',user:'sie_cpc_analytics_reader',password,
  ssl:{ca,rejectUnauthorized:true,servername:host,minVersion:'TLSv1.2',
       checkServerIdentity:tls.checkServerIdentity},
  application_name:'sie-cpc-analytics-v3-homologation',
  options:'-c default_transaction_read_only=on -c row_security=on -c search_path=pg_catalog',
  max:2,connectionTimeoutMillis:10000,idleTimeoutMillis:1000,
  statement_timeout:3000,lock_timeout:1000,query_timeout:5000,
  allowExitOnIdle:true
 };
}

const versions=new Set(['2025-11-25','2025-06-18','2025-03-26']);
const plain=x=>x!==null&&Object.getPrototypeOf(x)===Object.prototype;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(status,body,extra={})=>new Response(body===null?null:JSON.stringify(body),{status,headers:{...headers,...extra}});
const deny=(status,extra={})=>reply(status,{error:'Requisição recusada'},extra);
async function identity(req,raw,now){
 const token=req.headers.get('authorization')||'';
 if(!/^Bearer [A-Za-z0-9_-]{43,128}$/.test(token)||typeof raw!=='string'||raw.length>8192)return null;
 let entries;try{entries=JSON.parse(raw)}catch(_){return null}
 if(!Array.isArray(entries)||entries.length<1||entries.length>8)return null;
 const ids=new Set(),hashes=new Set();
 for(const c of entries){
  if(!plain(c)||Object.keys(c).length!==3||!['id','token_sha256','expires_at'].every(k=>Object.hasOwn(c,k))||
     typeof c.id!=='string'||!/^poc-[a-z0-9-]{1,32}$/.test(c.id)||typeof c.token_sha256!=='string'||!/^[a-f0-9]{64}$/.test(c.token_sha256)||
     typeof c.expires_at!=='string'||!Number.isFinite(Date.parse(c.expires_at))||new Date(c.expires_at).toISOString()!==c.expires_at||
     ids.has(c.id)||hashes.has(c.token_sha256))return null;
  ids.add(c.id);hashes.add(c.token_sha256);
 }
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token.slice(7))))).map(b=>b.toString(16).padStart(2,'0')).join('');
 let actor=null;
 for(const c of entries){
  let diff=0;for(let i=0;i<64;i++)diff|=hash.charCodeAt(i)^c.token_sha256.charCodeAt(i);
  const expiry=Date.parse(c.expires_at);
  if(diff===0&&expiry>now&&expiry<=now+7*86400000)actor=c.id;
 }
 return actor;
}
async function body(req){
 if(!req.body||Number(req.headers.get('content-length')||0)>8192)return null;
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let n=0,s='',timer;
 try{
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('TIMEOUT')),5000)});
  while(true){
   const {done,value}=await Promise.race([reader.read(),deadline]);if(done)break;
   n+=value.byteLength;if(n>8192)throw Error('LIMIT');
   s+=decoder.decode(value,{stream:true});
  }
  return s+decoder.decode();
 }catch(_){void reader.cancel().catch(()=>{});return null}
 finally{clearTimeout(timer);reader.releaseLock()}
}
function createEdgeFixtureHandler({readFixture,readCredentials,enabled,now=Date.now}={}){
 if(typeof readCredentials!=='function'||typeof enabled!=='function')throw Error('CONFIG_REJECTED');
 const mcp=createExpandedMcp({readFixture});
 let start=0,total=0,inflight=0;const counts=new Map();
 return async req=>{
  let admitted=false;
  try{
   if(!enabled())return deny(503);
   const url=new URL(req.url);
   if(url.search||req.headers.has('origin'))return deny(403);
   const t=now();if(!Number.isFinite(t))return deny(503);
   if(t-start>=60000||t<start){start=t;total=0;counts.clear()}
   if(++total>120)return deny(429,{'Retry-After':'60'});
   const actor=await identity(req,readCredentials(),t);if(!actor)return deny(401,{'WWW-Authenticate':'Bearer'});
   if(!counts.has(actor)&&counts.size>=8)return deny(429,{'Retry-After':'60'});
   const count=(counts.get(actor)||0)+1;counts.set(actor,count);
   if(count>30||inflight>=2)return deny(429,{'Retry-After':'60'});
   if(req.method!=='POST')return deny(405,{Allow:'POST'});
   const v=req.headers.get('mcp-protocol-version');if(v&&!versions.has(v))return deny(400);
   if((req.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!=='application/json')return deny(415);
   if(req.headers.has('content-encoding')&&req.headers.get('content-encoding')!=='identity')return deny(415);
   const accept=(req.headers.get('accept')||'*/*').split(',').map(x=>x.split(';')[0].trim().toLowerCase());
   if(!accept.some(x=>['application/json','application/*','*/*'].includes(x)))return deny(406);
   inflight++;admitted=true;
   const raw=await body(req);if(raw===null)return deny(413);
   let msg;try{msg=JSON.parse(raw)}catch(_){return reply(400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'JSON inválido'}})}
   const result=await mcp.dispatch(msg);
   return reply(result===null?202:200,result);
  }catch(_){return deny(500)}
  finally{if(admitted)inflight--}
 };
}

const ref='yswmkrviuwzoanovlrqf';
const enabled=()=>Deno.env.get('SUPABASE_URL')==='https://'+ref+'.supabase.co'&&Deno.env.get('SIE_CPC_ANALYTICS_EXPANDED_ENABLED')==='true'&&Deno.env.get('NODE_TLS_REJECT_UNAUTHORIZED')!=='0';
const handler=createEdgeFixtureHandler({enabled,readCredentials:()=>Deno.env.get('SIE_CPC_MUSE_V3_EXPANDED_CREDENTIALS'),async readFixture(input){
 if(!enabled())throw Error('CONFIG_REJECTED');const q=fixturePlan(input);
 const env={SIE_CPC_ANALYTICS_MODE:'homologation',SIE_CPC_ANALYTICS_HOMOLOGATION_REF:ref,SUPABASE_URL:'https://'+ref+'.supabase.co',SIE_CPC_ANALYTICS_READER_PASSWORD:Deno.env.get('SIE_CPC_ANALYTICS_READER_PASSWORD'),SIE_CPC_ANALYTICS_DB_CA_PEM:Deno.env.get('SIE_CPC_ANALYTICS_DB_CA_PEM')};
 let pool;try{pool=new pg.Pool({...config(env),max:1});pool.on('error',()=>{});return await withReader(pool,async client=>{await checkFixture(client);return (await client.query(q.text,q.values)).rows})}catch(e){const allowed=['READER_SECRET_INVALID','CA_SECRET_INVALID','TLS_API_UNAVAILABLE','CONFIG_REJECTED'];if(allowed.includes(e?.message))console.warn(JSON.stringify({component:'sie-cpc-v3-expanded',stage:'config',code:e.message}));throw Error('INTERNAL_READ_FAILED')}finally{if(pool)await pool.end()}
}});
Deno.serve(handler);
