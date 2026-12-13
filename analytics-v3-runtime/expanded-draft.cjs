'use strict';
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
module.exports=build(spec,enums);
