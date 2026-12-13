// @ts-nocheck
// Conector MCP estatístico do SIE-CPC para o Muse — PRODUÇÃO, SOMENTE LEITURA.
//
// Garantias, em camadas:
//  1. Autenticação própria: Bearer comparado ao SHA-256 guardado no segredo
//     SIE_CPC_MUSE_TOKEN_SHA256 (sem segredo => tudo recusado).
//  2. Só consultas fixas deste arquivo, com parâmetros; nenhum SQL vindo do cliente.
//  3. Cada leitura roda em BEGIN READ ONLY + SET LOCAL ROLE sie_cpc_muse_leitor,
//     papel sem login que só possui SELECT/EXECUTE de leitura (migração
//     20261212200000). Antes de ler, a transação confirma papel e modo somente leitura.
//  4. TLS com verificação do certificado do banco pela CA do Supabase
//     (segredo SIE_CPC_MUSE_DB_CA_PEM); sem CA => recusa.
import pg from 'npm:pg@8.23.1';
import {criarHandler} from './nucleo.mjs';

const PAPEL='sie_cpc_muse_leitor';
for(const oid of [1082,1114,1184,1083,1266])pg.types.setTypeParser(oid,v=>v);

// Campos repassados ao núcleo para estatística e listagem. O cadastro completo
// (histórico, observações, guarnição, pessoas) sai por SQL.completas, apenas em
// listar_ocorrencias(completo) e detalhar_ocorrencia (autorizado pelo responsável).
const CAMPOS_OCORRENCIA=['id','numero_bo','endereco','endereco_formatado','latitude','longitude','comandante','vtr','data_ocorrencia','hora_inicial','turno','tipo_registro','status_atendimento','ocorrencia','crime','naturezas_itens',
 'bairro','territorio_bairro','aisc','sisc','setor','companhia','municipio','unidade_id','unidade_sigla','subunidade_operacional_id','subunidade_operacional_sigla',
 'unidade_territorial_sigla','numero_prisoes','numero_conduzidos','conducoes_operacionais','orientacoes','foragidos','veiculos_restricao','veiculos_recuperados',
 'quantidade_armas','quantidade_arma_branca','quantidade_municoes','quantidade_autos_infracao','entorpecentes','vitima_tipo','vitima_nacionalidade','vitima_sexo',
 'vitima_idade','infrator_nacionalidade','infrator_sexo','infrator_idade','origem_acionamento','disparo','auto_resistencia','auto_resistencia_resultou_morte',
 'origem_ocorrencia','tatico_setorial','ame','cavalaria_classe_registro','cavalaria_tipo_atividade','escola_nome','cipa_area_tipo'];
const CAMPOS_TCO=['id','data_tco','ocorrencia_id','bairro','territorio_bairro','aisc','sisc','setor','unidade_id','unidade_sigla','subunidade_operacional_id',
 'subunidade_operacional_sigla','unidade_territorial_sigla'];
const MARCA='[[PESSOAS_ENVOLVIDAS]]';

const SQL={
 // Mesma função do dashboard; do texto livre só sai o bloco estruturado de pessoas
 // que listaPessoas() do dashboard lê.
 ocorrencias:`SELECT (SELECT jsonb_object_agg(k, x->k) FROM unnest($3::text[]) k)
   || jsonb_build_object('observacao_final', CASE WHEN strpos(x->>'observacao_final',$4)>0 THEN substr(x->>'observacao_final',strpos(x->>'observacao_final',$4)) ELSE '' END) AS r
   FROM jsonb_array_elements(public.obter_dados_dashboard_territorial($1::date,$2::date)) x`,
 tcos:`SELECT (SELECT jsonb_object_agg(k, x->k) FROM unnest($3::text[]) k) AS r
   FROM jsonb_array_elements(public.obter_tcos_dashboard_territorial($1::date,$2::date)) x`,
 unidades:`SELECT id::text, sigla, nome, parent_id::text, tipo FROM public.unidades WHERE ativo IS TRUE ORDER BY sigla`,
 // Cadastro completo: todas as colunas, menos o controle técnico de sincronização.
 completas:`SELECT to_jsonb(o) - ARRAY['sync_id','sync_version','sync_origin','sync_status','last_synced_at','sync_error']
   || jsonb_build_object('unidade_sigla', u.sigla, 'subunidade_operacional_sigla', su.sigla) AS r
   FROM public.ocorrencias o LEFT JOIN public.unidades u ON u.id = o.unidade_id LEFT JOIN public.unidades su ON su.id = o.subunidade_operacional_id
   WHERE o.id = ANY($1::uuid[]) AND o.ativo IS NOT FALSE ORDER BY o.data_ocorrencia DESC, o.hora_inicial DESC NULLS LAST LIMIT 100`,
 buscarBo:`SELECT o.id::text AS id FROM public.ocorrencias o
   WHERE o.ativo IS NOT FALSE AND strpos(upper(o.numero_bo), upper($1::text)) > 0 ORDER BY o.data_ocorrencia DESC LIMIT 20`,
 vinculos:`SELECT 'tcos' AS tipo, t.ocorrencia_id::text AS ocorrencia_id, to_jsonb(t) AS r FROM public.tcos t WHERE t.ocorrencia_id = ANY($1::uuid[])
   UNION ALL SELECT 'cipa_ocorrencia_ambiental', a.ocorrencia_id::text, to_jsonb(a) FROM public.cipa_ocorrencias_ambientais a WHERE a.ocorrencia_id = ANY($1::uuid[])
   UNION ALL SELECT 'cipa_autos_infracao', a.ocorrencia_id::text, to_jsonb(a) FROM public.cipa_autos_infracao a WHERE a.ocorrencia_id = ANY($1::uuid[])
   UNION ALL SELECT 'cipa_termos_embargo', e.ocorrencia_id::text, to_jsonb(e) FROM public.cipa_termos_embargo e WHERE e.ocorrencia_id = ANY($1::uuid[])
   UNION ALL SELECT 'cipa_fauna', f.ocorrencia_id::text, to_jsonb(f) FROM public.cipa_fauna f WHERE f.ocorrencia_id = ANY($1::uuid[])`,
 // Mesmas colunas/datas de cpc-indicadores-dashboard.js, cipa-home.js e cipg-home.js.
 GIRO:`SELECT id::text,unidade_id::text,registrado_em,quantidade_pessoas,tipo_abordagem,bairro FROM public.giro_abordagens
   WHERE registrado_em >= ($1::text||'T00:00:00-04:00')::timestamptz AND registrado_em <= ($2::text||'T23:59:59.999-04:00')::timestamptz`,
 CAVALARIA:`SELECT id::text,unidade_id::text,data_servico,tipo_policiamento,contexto_atividade,abordagens_pessoas,bairro FROM public.cavalaria_servicos_produtividade
   WHERE data_servico >= $1::date AND data_servico <= $2::date`,
 CIPTUR:`SELECT id::text,unidade_id::text,data_infracao,houve_remocao,tipo_veiculo_removido,codigo_infracao,descricao_snapshot,base_legal_snapshot,
   gravidade_snapshot,pontos_snapshot,valor_snapshot,valor_texto_snapshot,houve_teste_etilometro,agente_codigo_snapshot,agente_nome_snapshot FROM public.ciptur_autos_infracao
   WHERE data_infracao >= $1::date AND data_infracao <= $2::date`,
 CIPA_FAUNA:`SELECT id::text,data_registro,quantidade,ocorrencia_id::text,nome_comum FROM public.cipa_fauna WHERE data_registro >= $1::date AND data_registro <= $2::date`,
 CIPA_EMBARGOS:`SELECT id::text,data_embargo,area_embargada_ha,ocorrencia_id::text FROM public.cipa_termos_embargo WHERE data_embargo >= $1::date AND data_embargo <= $2::date`,
 CIPA_AUTOS:`SELECT id::text,data_autuacao,valor_multa,ocorrencia_id::text FROM public.cipa_autos_infracao WHERE data_autuacao >= $1::date AND data_autuacao <= $2::date`,
 CIPG_SERVICOS:`SELECT id::text,unidade_id::text,data_servico,instituicao,tipo_local,modalidade,situacao,efetivo_ordinario,efetivo_svi,rondas_realizadas,intercorrencias
   FROM public.cipg_servicos_guarda WHERE data_servico >= $1::date AND data_servico <= $2::date`,
 CIPG_EVENTOS:`SELECT e.id::text,e.servico_id::text,e.tipo_evento,e.data_evento FROM public.cipg_eventos_guarda e
   WHERE e.servico_id IN (SELECT s.id FROM public.cipg_servicos_guarda s WHERE s.data_servico >= $1::date AND s.data_servico <= $2::date)`
};
const VERIFICA=`SELECT (current_user = '${PAPEL}'
  AND current_setting('transaction_read_only') = 'on'
  AND NOT r.rolsuper AND NOT r.rolbypassrls AND NOT r.rolcreaterole AND NOT r.rolcreatedb AND NOT r.rolcanlogin AND NOT r.rolreplication
  AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_class c, aclexplode(c.relacl) a WHERE a.grantee = r.oid AND a.privilege_type <> 'SELECT')
  AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_attribute t, aclexplode(t.attacl) a WHERE a.grantee = r.oid AND a.privilege_type <> 'SELECT')
 ) AS ok FROM pg_catalog.pg_roles r WHERE r.rolname = current_user`;

function configuracao(){
 const url=Deno.env.get('SUPABASE_DB_URL'),ca=Deno.env.get('SIE_CPC_MUSE_DB_CA_PEM');
 if(!url)throw Error('DB_URL_AUSENTE');
 if(typeof ca!=='string'||!/-----BEGIN CERTIFICATE-----[\s\S]+-----END CERTIFICATE-----/.test(ca)||ca.length>65536)throw Error('CA_AUSENTE');
 const u=new URL(url);
 return {host:u.hostname,port:Number(u.port||5432),user:decodeURIComponent(u.username),password:decodeURIComponent(u.password),
  database:decodeURIComponent(u.pathname.slice(1)||'postgres'),
  ssl:{ca,rejectUnauthorized:true,servername:u.hostname,minVersion:'TLSv1.2'},
  application_name:'sie-cpc-muse-estatisticas',max:2,connectionTimeoutMillis:10000,idleTimeoutMillis:5000,query_timeout:90000,allowExitOnIdle:true};
}
let pool=null;
function obterPool(){if(!pool){pool=new pg.Pool(configuracao());pool.on('error',()=>{pool=null})}return pool}

async function ler(sql,params){
 let client,etapa='conexao';
 try{
  client=await obterPool().connect();
  etapa='transacao';
  await client.query('BEGIN READ ONLY');
  await client.query(`SET LOCAL ROLE ${PAPEL}`);
  await client.query("SET LOCAL statement_timeout = '80s'");
  await client.query("SET LOCAL lock_timeout = '2s'");
  etapa='papel';
  const v=await client.query(VERIFICA);
  if(v.rows.length!==1||v.rows[0].ok!==true)throw Object.assign(Error('PAPEL_RECUSADO'),{code:'PAPEL_RECUSADO'});
  etapa='consulta';
  const r=await client.query(sql,params);
  await client.query('COMMIT');
  return r.rows;
 }catch(e){
  console.warn(JSON.stringify({componente:'muse-cpc-estatisticas',etapa,codigo:String(e?.code||e?.message||'X').slice(0,40)}));
  if(client){try{await client.query('ROLLBACK')}catch(_){}}
  throw Error('LEITURA_FALHOU');
 }finally{if(client)client.release(etapa!=='consulta'&&etapa!=='papel')}
}
const linhas=rows=>rows.map(x=>x.r);
const leitor={
 ocorrencias:async(i,f)=>linhas(await ler(SQL.ocorrencias,[i,f,CAMPOS_OCORRENCIA,MARCA])),
 tcos:async(i,f)=>linhas(await ler(SQL.tcos,[i,f,CAMPOS_TCO])),
 unidades:async()=>ler(SQL.unidades,[]),
 completas:async ids=>linhas(await ler(SQL.completas,[ids.slice(0,100)])),
 buscarBo:async v=>(await ler(SQL.buscarBo,[v])).map(x=>x.id),
 vinculos:async ids=>ler(SQL.vinculos,[ids.slice(0,100)]),
 async especializada(tipo,i,f){
  if(tipo==='CIPA'){const [fauna,embargos,autos]=await Promise.all([ler(SQL.CIPA_FAUNA,[i,f]),ler(SQL.CIPA_EMBARGOS,[i,f]),ler(SQL.CIPA_AUTOS,[i,f])]);return {fauna,embargos,autos}}
  if(tipo==='CIPG'){const [servicos,eventos]=await Promise.all([ler(SQL.CIPG_SERVICOS,[i,f]),ler(SQL.CIPG_EVENTOS,[i,f])]);return {servicos,eventos}}
  if(!Object.hasOwn(SQL,tipo))throw Error('FONTE');
  return ler(SQL[tipo],[i,f]);
 }
};
// Cache curto por isolamento: uma conversa costuma repetir o mesmo período.
const cache=new Map();
function memo(nome,fn){return async(...a)=>{const k=nome+'|'+a.join('|'),c=cache.get(k);if(c&&Date.now()-c.t<60000)return c.v;const v=await fn(...a);if(cache.size>40)cache.clear();cache.set(k,{t:Date.now(),v});return v}}
const leitorCache={ocorrencias:memo('o',leitor.ocorrencias),tcos:memo('t',leitor.tcos),unidades:memo('u',leitor.unidades),especializada:memo('e',leitor.especializada),completas:leitor.completas,buscarBo:leitor.buscarBo,vinculos:leitor.vinculos};

const handler=criarHandler({
 leitor:leitorCache,
 lerSegredoHash:()=>Deno.env.get('SIE_CPC_MUSE_TOKEN_SHA256'),
 habilitado:()=>Deno.env.get('NODE_TLS_REJECT_UNAUTHORIZED')!=='0',
 log:x=>console.log(JSON.stringify({componente:'muse-cpc-estatisticas',...x}))
});
Deno.serve(handler);
