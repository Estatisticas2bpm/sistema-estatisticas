'use strict';
// Internal metadata triage, not a semantic certification or authorization to release data.
// No row contents, credentials, or live schema inventory are embedded.
const plans={
  "ocorrencias": [
    "data_ocorrencia",
    "ativo",
    "numero_conduzidos",
    "numero_prisoes",
    "quantidade_armas",
    "orientacoes",
    "veiculos_recuperados"
  ],
  "tcos": [
    "data_tco"
  ],
  "cipa_ocorrencias_ambientais": [
    "data_registro_inicio",
    "resultado_procedimento_administrativo",
    "resultado_educacao_ambiental"
  ],
  "ciptur_autos_infracao": [
    "data_infracao",
    "houve_remocao",
    "houve_teste_etilometro"
  ],
  "cipg_servicos_guarda": [
    "data_servico"
  ],
  "cipg_eventos_guarda": [
    "data_evento"
  ],
  "giro_abordagens": [
    "registrado_em"
  ],
  "cavalaria_servicos_produtividade": [
    "data_servico",
    "abordagens_pessoas",
    "abordagens_motos",
    "abordagens_carros"
  ],
  "cipa_autos_infracao": [
    "data_autuacao"
  ],
  "cipa_autos_notificacao": [
    "data_notificacao"
  ],
  "cipa_termos_embargo": [
    "data_embargo"
  ],
  "cipa_fauna": [
    "data_registro",
    "quantidade"
  ],
  "cipa_educacao_ambiental": [
    "data_acao",
    "publico_estimado"
  ],
  "cpc_atividades_documentadas": [
    "data_atividade"
  ],
  "acoes_preventivas": [
    "data_acao"
  ]
};
const operational=[
  "acoes_preventivas",
  "bope_origens_ocorrencia",
  "cavalaria_servicos_produtividade",
  "cipa_autos_infracao",
  "cipa_autos_notificacao",
  "cipa_educacao_ambiental",
  "cipa_fauna",
  "cipa_ocorrencias_ambientais",
  "cipa_pessoas_envolvidas",
  "cipa_tcos_ambientais",
  "cipa_tdba",
  "cipa_termos_embargo",
  "cipg_eventos_guarda",
  "cipg_servicos_guarda",
  "ciptur_autos_infracao",
  "cpc_atividades_documentadas",
  "giro_abordagens",
  "ocorrencias",
  "ocorrencias_naturezas_ppe",
  "tcos"
];
const reference=[
  "bairros",
  "cipa_catalogo_animais",
  "ciptur_catalogo_infracoes",
  "naturezas_ppe",
  "naturezas_ppe_sinonimos",
  "subtipos_ocorrencia",
  "tipos_ocorrencia",
  "unidades"
];
const excluded=[
  "auditoria_perfil_operacional",
  "cipg_acessos_caderno",
  "giro_acessos_abordagem",
  "google_sheets_sync_outbox",
  "logs_sistema",
  "modulos_sistema",
  "naturezas_ppe_auditoria",
  "perfis_usuarios",
  "sessoes_presenca",
  "sessoes_revogadas",
  "unidades_integracoes",
  "unidades_modulos",
  "usuarios_unidades_escopo"
];
function classify(row){
 const t=row.table_name,c=row.column_name,ty=row.data_type;
 if(excluded.includes(t))return "fora_escopo";
 if(!operational.includes(t)&&!reference.includes(t))return "revisao_fonte";
 if(/(?:^|_)(?:senha|password|token|secret|credencial|cpf|rg|telefone|email|matricula|nome|endereco|latitude|longitude|coordenada|placa|chassi|numero_bo|vtr|comandante|componente)(?:_|$)/.test(c))return "restrito_identificacao";
 if(/(?:^|_)(?:historico|relato|observacao|detalhe|detalhes|justificativa|descricao|materialidade)(?:_|$)/.test(c)||["json","jsonb","ARRAY"].includes(ty))return "tratamento_interno";
 if(/^(?:id|criado_por|atualizado_por|criado_em|atualizado_em|updated_at|last_synced_at|sync_.*)$/.test(c)||ty==="uuid")return "vinculo_ou_metadado";
 if(plans[t]?.includes(c))return "agregado_interno_implementado";
 if(reference.includes(t))return "referencia_revisar";
 return "semantica_pendente";
}
function audit(rows){
 if(!Array.isArray(rows)||rows.length===0||rows.length>10000)throw Error("INVALID_INVENTORY");
 const keys=new Set(),counts={},tables=new Set(),central={};
 for(const row of rows){
  if(!row||Object.getPrototypeOf(row)!==Object.prototype||!["table_name","column_name","data_type"].every(k=>typeof row[k]==="string"&&row[k].length>0&&row[k].length<200)||!/^[a-z_][a-z0-9_]*$/.test(row.table_name)||!/^[a-z_][a-z0-9_]*$/.test(row.column_name))throw Error("INVALID_INVENTORY");
  const key=row.table_name+"."+row.column_name;if(keys.has(key))throw Error("DUPLICATE_FIELD");keys.add(key);tables.add(row.table_name);
  const bucket=classify(row);counts[bucket]=(counts[bucket]||0)+1;
  if(row.table_name==="ocorrencias")central[bucket]=(central[bucket]||0)+1;
 }
 const missing=Object.entries(plans).flatMap(([t,cols])=>cols.filter(c=>!keys.has(t+"."+c)).map(c=>t+"."+c));
 return {status:"internal_inventory_only",fields:keys.size,tables:tables.size,counts,central,missing_plan_fields:missing,external_fields_approved:0};
}
module.exports={audit};
