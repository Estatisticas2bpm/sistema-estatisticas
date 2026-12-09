/* SIE-CPC — Visualizador documental do comando, exclusivamente leitura.
 * Reutiliza RPC invoker e SELECT com RLS; não cria links de edição ou anexos fictícios.
 */
(function(global){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));
const tabelas=Object.freeze({
  ocorrencias:'Boletim de ocorrência / cadastro policial',
  tcos:'Termo circunstanciado de ocorrência',
  cipa_fauna:'CIPA · registro de fauna',
  cipa_termos_embargo:'CIPA · termo de embargo',
  cipa_autos_infracao:'CIPA · auto de infração ambiental',
  cipg_servicos_guarda:'CIPG · relatório de serviço',
  cipg_eventos_guarda:'CIPG · evento de guarda',
  cavalaria_servicos_produtividade:'Cavalaria · serviço de policiamento',
  ciptur_autos_infracao:'CIPTUR · auto de infração',
  giro_abordagens:'GIRO · registro de abordagem',
  cpc_atividades_documentadas:'Atividade operacional documentada'
});
const rotulos=Object.freeze({
  numero_bo:'Número do BO',numero_tco:'Número do TCO',tipo_registro:'Tipo de registro',
  data_ocorrencia:'Data da ocorrência',hora_inicial:'Hora inicial',hora_final:'Hora final',
  ocorrencia:'Natureza da ocorrência',crime:'Crime',historico_resumido:'Relato / histórico resumido',
  detalhes:'Detalhes registrados',observacao:'Observações',observacao_final:'Observações finais',
  endereco:'Endereço',endereco_formatado:'Endereço formatado',bairro:'Bairro',municipio:'Município',
  latitude:'Latitude GPS',longitude:'Longitude GPS',numero_endereco:'Número do endereço',
  vtr:'Viatura',comandante:'Comandante',componente_2:'Integrante 2',componente_3:'Integrante 3',
  componente_4:'Integrante 4',numero_conduzidos:'Pessoas conduzidas',conducoes_operacionais:'Conduções',
  veiculos_recuperados:'Veículos recuperados',materialidade:'Materialidade',
  natureza_itens:'Naturezas',naturezas_itens:'Naturezas detalhadas',crimes_itens:'Crimes detalhados',
  data_tco:'Data do TCO',data_registro:'Data do registro',numero_tr:'Número do termo de fauna',
  nome_comum:'Nome comum',nome_cientifico:'Nome científico',quantidade:'Quantidade',
  procedimento:'Procedimento',destinacao:'Destinação',data_embargo:'Data do embargo',
  area_embargada_ha:'Área embargada (ha)',data_autuacao:'Data da autuação',
  valor_multa:'Valor da multa (R$)',descricao_infracao:'Descrição da infração',
  data_servico:'Data do serviço',numero_sei:'Número SEI',documento_referencia:'Documento de referência',
  intercorrencias:'Intercorrências',situacao:'Situação',efetivo_ordinario:'Efetivo ordinário',
  efetivo_svi:'Efetivo SVI',tipo_evento:'Tipo de evento',data_evento:'Data do evento',
  observacoes:'Observações',data_infracao:'Data da infração',codigo_infracao:'Código da infração',
  descricao_snapshot:'Descrição da infração',valor_snapshot:'Valor registrado (R$)',
  registrado_em:'Data e hora do registro',tipo_abordagem:'Tipo de abordagem',
  quantidade_pessoas:'Pessoas abordadas',pessoas:'Pessoas registradas',
  ativo:'Registro ativo',unidade_sigla:'Unidade',unidade_nome:'Nome da unidade',subunidade_operacional_id:'Identificador da subunidade operacional',
  cia_unidade_apuracao:'Companhia de apuração',companhia:'Companhia',dia_semana:'Dia da semana',turno:'Turno',
  status_atendimento:'Situação do atendimento',motivo_repressao:'Motivo da repressão',origem_acionamento:'Origem do acionamento',
  origem_acionamento_detalhe:'Detalhe do acionamento',origem_ocorrencia:'Origem da ocorrência',origem_ocorrencia_detalhe:'Detalhe da origem',
  tipo_nome:'Tipo de ocorrência',subtipo_nome:'Subtipo de ocorrência',fundamento_legal:'Fundamentação legal',tipo_id:'Código do tipo',subtipo_id:'Código do subtipo',
  natureza:'Natureza',naturezas_meios:'Naturezas e meios',ppe_naturezas_originais:'Naturezas originais do PPE',
  nome:'Nome',tipo:'Tipo',categoria:'Categoria',calibre:'Calibre',descricao:'Descrição',sexo:'Sexo',idade:'Idade',nacionalidade:'Nacionalidade',
  vitima_tipo:'Tipo de vítima',vitima_sexo:'Sexo da vítima',vitima_idade:'Idade da vítima',vitima_nacionalidade:'Nacionalidade da vítima',
  infrator_sexo:'Sexo do infrator',infrator_idade:'Idade do infrator',infrator_nacionalidade:'Nacionalidade do infrator',
  vitimas_adicionais:'Vítimas adicionais',infratores_adicionais:'Infratores adicionais',envolvidos_adicionais:'Outros envolvidos',
  armas_itens:'Armas registradas',municoes_itens:'Munições registradas',entorpecentes_itens:'Entorpecentes registrados',
  armas:'Armas (registro legado)',municoes:'Munições (registro legado)',quantidade_armas:'Quantidade de armas',quantidade_municoes:'Quantidade de munições',
  arma_branca:'Arma branca',quantidade_arma_branca:'Quantidade de armas brancas',balanca_precisao:'Balança de precisão',
  entorpecentes:'Entorpecentes',cocaina:'Cocaína',pasta_base:'Pasta base',bens_subtraidos:'Bens subtraídos',itens_recuperados:'Itens recuperados',
  veiculos_restricao:'Veículos com restrição',foragidos:'Foragidos localizados',orientacoes:'Orientações',numero_prisoes:'Prisões (registro histórico)',
  local_entrega:'Local de apresentação / entrega',providencia_1:'Providência 1',providencia_2:'Providência 2',auto_resistencia:'Auto de resistência',
  auto_resistencia_resultou_morte:'Auto de resistência resultou em morte',auto_infracao:'Auto de infração',quantidade_autos_infracao:'Quantidade de autos de infração',
  escola_nome:'Escola',escola_id:'Identificador da escola',tatico_setorial:'Tático setorial',aisc:'AISC',sisc:'SISC',territorio_bairro:'Bairro territorial'
});
const tecnicos=new Set(['id','unidade_id','criado_por','atualizado_por','sync_id','sync_version','sync_origin',
  'sync_status','sync_error','last_synced_at','updated_at','criado_em','atualizado_em']);
const prioridade=['numero_bo','numero_tco','numero','documento_referencia','numero_sei','data_ocorrencia','data_tco',
  'data_servico','data_registro','data_embargo','data_autuacao','data_infracao','registrado_em',
  'ocorrencia','crime','tipo_evento','tipo_policiamento','tipo_abordagem','situacao',
  'municipio','bairro','endereco','vtr','comandante'];
const historicos=new Set(['historico_resumido','detalhes','observacao','observacao_final','intercorrencias','observacoes',
  'alteracao_pessoal','alteracao_instalacoes','alteracao_material','outros_solicitacoes']);
let cliente=null,unidades=null,versao=0,anteriorFoco=null,ativo=null,iniciado=false;
const secoes=Object.freeze([
  ['Identificação e atendimento',/^(numero(?:_bo|_tco|_sei|_tr|_documento)?$|tipo_registro|data(?:_|$)|hora(?:_|$)|dia_semana|turno|unidade(?:_|$)|subunidade(?:_|$)|cia_|companhia|ativo|status_|situacao|origem_|motivo_repressao|documento_referencia|registrado_em)/],
  ['Naturezas e classificação',/^(ocorrencia$|crime(?:s|_|$)|natureza|ppe_naturezas|fundamento_legal|tipo_nome|subtipo_nome|tipo_id|subtipo_id)/],
  ['Localização',/^(municipio|bairro|endereco|numero_endereco|latitude|longitude|territorio|aisc|sisc|setor|escola|localidade|local_ocorrencia|logradouro|cep)/],
  ['Guarnição e efetivo',/^(vtr|viatura|comandante|motorista|patrulheiro|componente|guarnicao|efetivo|equipe|policial_responsavel|tatico_setorial)/],
  ['Pessoas envolvidas',/^(vitima|infrator|envolvido|pessoa|autor|suspeito|testemunha|envolve_|envolvimento_)/],
  ['Providências e resultados',/^(conducoes|numero_conduzidos|numero_prisoes|orientacoes|providencia|foragidos|local_entrega|auto_|quantidade_autos|disparo|materialidade|resultado|abordagem|tipo_abordagem|tipo_policiamento)/],
  ['Apreensões e materiais',/^(armas?|munic|quantidade_arma|quantidade_munic|entorpecente|maconha|cocaina|pasta_base|crack|skank|balanca|apreens)/],
  ['Bens e veículos',/^(bens|itens_recuperados|veiculos|patrimonio)/]
]);
function tituloCampo(chave){
  return Object.hasOwn(rotulos,chave)?rotulos[chave]:String(chave).replaceAll('_',' ').replace(/^\w/,c=>c.toUpperCase());
}
function vazio(v){return v===null||v===undefined||v===''||v==='__LEGADO_SEM_COORDENADA__'}
function estruturado(k,v){
  if(typeof v!=='string'||historicos.has(k)||!/^\s*[\[{]/.test(v))return v;
  try{const r=JSON.parse(v);return r&&typeof r==='object'?r:v}catch(_){return v}
}
function valor(v,k){
  if(vazio(v))return 'Não informado';
  if(typeof v==='boolean')return v?'Sim':'Não';
  if(typeof v==='string'&&/^(?:data(?:_|$))/.test(k)&&/^\d{4}-\d{2}-\d{2}$/.test(v))return v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4);
  return String(v);
}
function renderValor(v,k){
  v=estruturado(k,v);
  if(Array.isArray(v)){
    if(!v.length)return '<span class="cpcDocAusente">Nenhum registro</span>';
    return '<ol class="cpcDocItens">'+v.map((item,i)=>'<li><div class="cpcDocItemTitulo">Item '+(i+1)+'</div>'+renderValor(item,k)+'</li>').join('')+'</ol>';
  }
  if(v&&typeof v==='object'){
    const entradas=Object.entries(v);
    if(!entradas.length)return '<span class="cpcDocAusente">Nenhum registro</span>';
    return '<dl class="cpcDocSubcampos">'+entradas.map(([chave,x])=>campo(chave,x,true)).join('')+'</dl>';
  }
  return vazio(v)?'<span class="cpcDocAusente">Não informado</span>':esc(valor(v,k));
}
function campo(k,v,nested=false){
  const estruturada=estruturado(k,v),longo=typeof estruturada==='object'&&estruturada!==null||String(v??'').includes('\n')||historicos.has(k)||String(v??'').length>180;
  return '<div class="cpcDocCampo'+(longo?' cpcDocCampoLargo':'')+(nested?' cpcDocCampoInterno':'')+'"><dt>'+esc(tituloCampo(k))+'</dt><dd>'+renderValor(v,k)+'</dd></div>';
}
function entradas(registro){
  return Object.entries(registro||{}).filter(([k])=>!tecnicos.has(k)&&!k.startsWith('sync_'))
    .sort(([a],[b])=>{const ia=prioridade.indexOf(a),ib=prioridade.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b,'pt-BR')});
}
function campos(registro,selecionar){
  return entradas(registro).filter(([k,v])=>selecionar(k,v)).map(([k,v])=>campo(k,v)).join('');
}
function grupo(nome,html){
  return html?'<section class="cpcDocGrupo"><h4>'+esc(nome)+'</h4><dl class="cpcDocCampos">'+html+'</dl></section>':'';
}
function ficha(registro){
  const grupos=secoes.map(([nome])=>({nome,campos:[]}));
  const adicionais=[],historico=[],ausentes=[];
  for(const [k,v] of entradas(registro)){
    if(vazio(v)){ausentes.push(campo(k,v));continue}
    if(historicos.has(k)){historico.push(campo(k,v));continue}
    // Número do endereço é territorial, não identificação do BO.
    const i=k==='numero_endereco'?2:secoes.findIndex(([,re])=>re.test(k));
    (i<0?adicionais:grupos[i].campos).push(campo(k,v));
  }
  const u=Array.isArray(unidades)?unidades.find(x=>String(x.id)===String(registro.unidade_id)):null;
  if(u&&!vazio(u.sigla)&&!registro.unidade_sigla)grupos[0].campos.unshift(campo('unidade_sigla',u.sigla));
  return grupos.map(g=>grupo(g.nome,g.campos.join(''))).join('')+
    grupo('Outras informações registradas',adicionais.join(''))+
    grupo('Relato, histórico e observações',historico.join(''))+
    (ausentes.length?'<details class="cpcDocAusentes"><summary>Campos sem preenchimento ('+ausentes.length+')</summary><dl class="cpcDocCampos">'+ausentes.join('')+'</dl></details>':'');
}
function autorizado(){
  const a=global.SistemaAuth;
  return a?.enabled===true&&a.contexto?.tipo==='COMANDO'&&a.contexto?.somente_leitura_operacional===true&&
    a.temModulo?.('PAINEL_CPC')===true&&a.pode?.('dashboard')===true;
}
function mostrar(mensagem,erro=false){
  const el=$('cpcDocStatus');
  if(el){el.textContent=mensagem;el.classList.toggle('cpcDocErro',erro)}
}
function iniciar(){
  if(iniciado||!$('cpcDocumentoLeitura'))return;
  iniciado=true;
  $('cpcDocFechar').addEventListener('click',fechar);
  $('cpcDocumentoLeitura').addEventListener('click',e=>{if(e.target.id==='cpcDocumentoLeitura')fechar()});
  document.addEventListener('keydown',e=>{
    if($('cpcDocumentoLeitura')?.hidden)return;
    if(e.key==='Escape'){e.preventDefault();fechar();return}
    if(e.key!=='Tab')return;
    const foco=[...$('cpcDocumentoLeitura').querySelectorAll('button:not([disabled]),a[href],summary,[tabindex="0"]')].filter(x=>!x.closest('[hidden]')&&(!x.closest('details:not([open])')||x.tagName==='SUMMARY'));
    if(!foco.length)return;
    const primeiro=foco[0],ultimo=foco[foco.length-1];
    if(e.shiftKey&&document.activeElement===primeiro){e.preventDefault();ultimo.focus()}
    else if(!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primeiro.focus()}
  });
  $('cpcDocVinculo').addEventListener('click',()=>{
    const x=ativo;if(!x)return;
    const id=x.ocorrencia_id||x.servico_id;
    if(!uuid(id))return;
    abrir({registro_id:id,origem_tabela:x.ocorrencia_id?'ocorrencias':'cipg_servicos_guarda',referencia:id});
  });
}
function fechar(){
  ++versao;
  const el=$('cpcDocumentoLeitura');
  if(el){if(typeof el.close==='function'&&el.open)el.close();el.hidden=true}
  ativo=null;
  if($('cpcDocConteudo'))$('cpcDocConteudo').innerHTML='';
  if($('cpcDocIdentificacao'))$('cpcDocIdentificacao').textContent='';
  if(anteriorFoco?.isConnected)anteriorFoco.focus();
}
async function buscar(linha){
  const tabela=linha.origem_tabela,id=linha.registro_id;
  if(tabela==='ocorrencias')return cliente.rpc('obter_ocorrencia_publica',{p_id:id});
  return cliente.from(tabela).select('*').eq('id',id).maybeSingle();
}
const vinculosOcorrencia=Object.freeze([
  ['tcos','TCOs vinculados'],['ocorrencias_naturezas_ppe','Naturezas originais do PPE'],
  ['cipa_ocorrencias_ambientais','Informações ambientais'],['cipa_pessoas_envolvidas','Pessoas envolvidas — CIPA'],
  ['cipa_fauna','Fauna'],['cipa_autos_infracao','Autos de infração ambiental'],['cipa_autos_notificacao','Autos de notificação'],
  ['cipa_termos_embargo','Termos de embargo'],['cipa_tcos_ambientais','TCOs ambientais'],['cipa_tdba','TDBA'],['cipa_educacao_ambiental','Educação ambiental']
]);
async function listarVinculo(tabela,id){
  const rows=[],passo=500;
  for(let p=0;p<100;p++){
    const r=await cliente.from(tabela).select('*').eq('ocorrencia_id',id).order(['cipa_ocorrencias_ambientais','ocorrencias_naturezas_ppe'].includes(tabela)?'ocorrencia_id':'id',{ascending:true}).range(p*passo,(p+1)*passo-1);
    if(r.error)throw Error('Consulta vinculada indisponível');
    const lote=r.data||[];
    rows.push(...lote.filter(x=>String(x.ocorrencia_id)===id));
    if(lote.length<passo)return rows;
  }
  throw Error('Limite de consulta vinculada atingido');
}
async function carregarVinculos(doc,token){
  if(!Array.isArray(unidades))return;
  const u=unidades.find(x=>String(x.id)===String(doc.unidade_id));
  const specs=vinculosOcorrencia.filter(([t])=>!t.startsWith('cipa_')||String(u?.sigla).toUpperCase()==='CIPA');
  const resultados=await Promise.all(specs.map(async ([t,rotulo])=>{
    try{return {rotulo,rows:await listarVinculo(t,doc.id)}}catch(_){return {rotulo,erro:true}}
  }));
  if(token!==versao||!autorizado())return;
  const el=$('cpcDocVinculos');
  if(!el)return;
  el.innerHTML=resultados.map(({rotulo,rows,erro})=>erro?'<p class="cpcDocNota">'+esc(rotulo)+': consulta indisponível para este perfil ou registro.</p>':
    rows.length?rows.map((row,i)=>grupo(rotulo+' · '+(i+1),campos(row,k=>k!=='ocorrencia_id'))).join(''):'').join('');
  if(resultados.some(x=>x.erro))mostrar('Cadastro principal carregado. Algumas fontes vinculadas não puderam ser consultadas.',true);
}
async function abrir(linha){
  iniciar();
  if(!$('cpcDocumentoLeitura'))return;
  const tabela=String(linha?.origem_tabela||''),id=String(linha?.registro_id||'');
  const token=++versao;
  if($('cpcDocumentoLeitura').hidden)anteriorFoco=document.activeElement;
  ativo=null;
  $('cpcDocumentoLeitura').hidden=false;
  if(typeof $('cpcDocumentoLeitura').showModal==='function'&&!$('cpcDocumentoLeitura').open)$('cpcDocumentoLeitura').showModal();
  $('cpcDocFechar').focus();
  $('cpcDocTitulo').textContent=tabelas[tabela]||'Registro documental';
  $('cpcDocIdentificacao').textContent=String(linha?.referencia||id||'');
  $('cpcDocConteudo').innerHTML='';
  const corpo=$('cpcDocCorpo');if(corpo)corpo.scrollTop=0;
  $('cpcDocVinculo').hidden=true;
  mostrar('Consultando o registro com as permissões do usuário...');
  try{
    if(!uuid(id)||!Object.hasOwn(tabelas,tabela))throw Error('Identificador documental indisponível.');
    if(!cliente)throw Error('Consulta não inicializada.');
    if(global.SistemaAuth?.ready)await global.SistemaAuth.ready;
    if(!autorizado())throw Error('O visualizador exige contexto CPC somente leitura.');
    const r=await buscar({origem_tabela:tabela,registro_id:id});
    if(token!==versao)return;
    if(!autorizado())throw Error('Contexto de consulta alterado.');
    if(r.error)throw r.error;
    if(!r.data)throw Error('Registro não encontrado ou acesso não autorizado.');
    const doc=r.data;
    if(doc.id!==id)throw Error('Identificador de origem não corresponde ao registro.');
    const numero=doc.numero_bo||doc.numero_tco||doc.numero_tr||doc.numero_documento||doc.documento_referencia||doc.numero_sei||doc.numero;
    if(numero)$('cpcDocIdentificacao').textContent=(tabela==='ocorrencias'?'BO · ':tabela==='tcos'?'TCO · ':'Registro · ')+String(numero);
    ativo={...linha,ocorrencia_id:doc.ocorrencia_id||linha.ocorrencia_id,
      servico_id:doc.servico_id||linha.servico_id};
    $('cpcDocConteudo').innerHTML=ficha(doc)+
      '<div id="cpcDocVinculos" aria-live="polite"></div><p class="cpcDocNota">Este visualizador mostra os dados salvos no SIE-CPC. O PDF original somente poderá ser aberto quando houver arquivo efetivamente armazenado e acesso autorizado. Nenhum PDF é presumido a partir do número do BO.</p>';
    const vinculo=ativo.ocorrencia_id||ativo.servico_id;
    if(uuid(vinculo)&&vinculo!==id){
      $('cpcDocVinculo').hidden=false;
      $('cpcDocVinculo').textContent=ativo.ocorrencia_id?'Abrir BO vinculado (somente leitura)':'Abrir serviço vinculado (somente leitura)';
    }
    mostrar('Documento carregado para consulta. Inclusão, edição e exclusão não estão disponíveis.');
    if(tabela==='ocorrencias')await carregarVinculos(doc,token);
  }catch(e){
    if(token!==versao)return;
    console.error('Falha ao consultar documento CPC',e);
    mostrar('Não foi possível abrir o documento. Verifique o vínculo, a autorização e a disponibilidade do registro.',true);
  }
}
function configurar(db,catalogo=null){cliente=db;unidades=catalogo}
global.CpcDocumentoLeitura=Object.freeze({configurar,abrir,fechar,autorizado});
})(window);
