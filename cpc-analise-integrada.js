/* SIE-CPC — Análises do Dashboard Completo incorporadas ao Painel Geral.
 * Consultas exclusivamente de leitura, lazy-load, RLS via RPC SECURITY INVOKER.
 * Dados pessoais de vítimas/infratores são usados somente para contagens agregadas.
 */
(function(global){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v??'').trim();
const chave=v=>norm(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const ni=v=>!chave(v)||['NI','N/I','N','NA','NAO INFORMADO'].includes(chave(v));
const num=v=>Number(v)||0;
const inteiro=v=>Math.max(0,num(v));
const fmt=v=>num(v).toLocaleString('pt-BR',{maximumFractionDigits:2});
const uuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));
const dataBr=v=>String(v||'').slice(0,10).split('-').reverse().join('/');
let db=null,config=null,versao=0,carregou=false,iniciado=false,linhas=[],grupos=[],indicadores=[],comparando=false,graficoDias=null;
const diasSemana=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
const turnos=['MADRUGADA','MANHÃ','TARDE','NOITE','NÃO INFORMADO'];
function diaSemana(valor){
  const data=String(valor||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(data))return null;
  const d=new Date(data+'T12:00:00Z');
  return Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==data?null:d.getUTCDay();
}
function turnoAnalise(valor){
  const t=chave(valor);
  return ['MADRUGADA','MANHA','TARDE','NOITE'].includes(t)?(t==='MANHA'?'MANHÃ':t):'NÃO INFORMADO';
}
function tipoDocumento(valor){
  const t=chave(valor);
  return !t?'BO (tipo não informado)':t==='BO'||t==='B.O.'?'BO':norm(valor);
}
function naturezaConsolidadaCpc(nome){
  const k=chave(nome);
  // Complemento local: aliases de trânsito, sem agrupar delitos autônomos do CTB.
  if(/^(?:ACIDENTE|SINISTRO)(?: DE TRANSITO)? (?:COM|SEM) VITIMAS?$/.test(k))return 'SINISTRO DE TRANSITO';
  return k;
}
function naturezas(o){
  return [...new Set(global.SieNaturezasEstatisticas.nomes(o).map(naturezaConsolidadaCpc).filter(Boolean))];
}
function unidadeComandante(o,unidades){
  const sigla=(id,valor,nome)=>{
    const u=(unidades||[]).find(x=>id&&String(x.id)===String(id));
    return norm(valor)||norm(u?.sigla)||norm(nome)||norm(u?.nome);
  };
  const unidade=sigla(o.unidade_id,o.unidade_sigla,o.unidade_nome);
  const sub=sigla(o.subunidade_operacional_id,o.subunidade_operacional_sigla,o.subunidade_operacional_nome);
  return sub&&chave(sub)!==chave(unidade)?[unidade,sub].filter(Boolean).join(' / '):unidade||'Unidade não informada';
}
function hierarquiaIds(id,unidades){
  if(!id)return null;
  const ids=new Set(),fila=[String(id)];
  while(fila.length){
    const x=fila.shift();
    if(ids.has(x))continue;
    ids.add(x);
    (unidades||[]).filter(u=>String(u.parent_id||'')===x).forEach(u=>fila.push(String(u.id)));
  }
  return ids;
}
function contem(a,b){return chave(a).includes(chave(b))}
function idBairroAnalise(valor){
  const k=chave(valor).replace(/[^A-Z0-9]+/g,' ').trim();
  if(!k)return null;
  const territorio=config?.territorio||{};
  const alias=(territorio.aliases||[]).find(x=>x.alias_chave===k);
  if(alias)return String(alias.bairro_id);
  const oficial=(territorio.bairros||[]).find(x=>chave(x.nome).replace(/[^A-Z0-9]+/g,' ').trim()===k);
  return oficial?.id?String(oficial.id):null;
}
function bairroConfereAnalise(o,valor){
  if(contem(o.bairro,valor)||contem(o.territorio_bairro,valor))return true;
  const a=idBairroAnalise(valor),b=idBairroAnalise(o.bairro)||idBairroAnalise(o.territorio_bairro);
  return Boolean(a&&b&&a===b);
}
function filtro(o,a,ids){
  if(ids&&!ids.has(String(o.unidade_id||''))&&!ids.has(String(o.subunidade_operacional_id||'')))return false;
  if(a.p_aisc&&chave(o.aisc)!==chave(a.p_aisc))return false;
  if(a.p_sisc&&chave(o.sisc)!==chave(a.p_sisc))return false;
  if(a.p_setor&&chave(o.setor)!==chave(a.p_setor))return false;
  if(a.p_companhia&&chave(o.companhia)!==chave(a.p_companhia))return false;
  if(a.p_turno&&chave(o.turno)!==chave(a.p_turno))return false;
  if(a.p_bairro&&!bairroConfereAnalise(o,a.p_bairro))return false;
  if(a.p_ocorrencia&&!global.SieNaturezasEstatisticas.busca(o,a.p_ocorrencia))return false;
  return true;
}
function pessoas(o,tipo){
  const prefixo=tipo==='Vítimas'?'vitima':'infrator';
  const encontrados=[];
  const direto={sexo:o[prefixo+'_sexo'],nacionalidade:o[prefixo+'_nacionalidade'],idade:o[prefixo+'_idade']};
  if([direto.sexo,direto.nacionalidade,direto.idade].some(x=>!ni(x)))encontrados.push(direto);
  const texto=String(o.observacao_final||''),marca='[[PESSOAS_ENVOLVIDAS]]',pos=texto.indexOf(marca);
  if(pos>=0){
    try{
      const dados=JSON.parse(texto.slice(pos+marca.length));
      const chaveP=tipo==='Vítimas'?'vitimas':'infratores';
      if(Array.isArray(dados[chaveP]))dados[chaveP].forEach(p=>{
        if(p&&[p.sexo,p.nacionalidade,p.idade].some(x=>!ni(x)))encontrados.push(p);
      });
    }catch(_){}
  }
  return encontrados;
}
function sexo(v){
  const k=chave(v);
  return k==='M'||k==='MASCULINO'?'Masculino':k==='F'||k==='FEMININO'?'Feminino':ni(v)?'Não informado':'Outro';
}
function nacionalidade(v){
  const k=chave(v);
  if(['BR','BRASILEIRO','BRASILEIRA','BR - BRASILEIRA','BR — BRASILEIRA'].includes(k))return 'Brasileira';
  if(['VE','VENEZUELANO','VENEZUELANA','VE - VENEZUELANA','VE — VENEZUELANA'].includes(k))return 'Venezuelana';
  return ni(v)?'Não informada':norm(v);
}
function faixa(v){
  if(ni(v))return 'Não informada';
  const n=Number(v);
  if(!Number.isInteger(n)||n<0||n>120)return 'Não informada';
  return n<12?'0–11 anos':n<18?'12–17 anos':n<30?'18–29 anos':n<45?'30–44 anos':n<60?'45–59 anos':'60 anos ou mais';
}
function sumarizar(registros){
  const out={total:registros.length,conducoes:0,veiculos:0,armas:0,municoes:0,drogas:0,foragidos:0,bens:0};
  registros.forEach(o=>{
    out.conducoes+=inteiro(o.conducoes_operacionais);
    out.veiculos+=inteiro(o.veiculos_recuperados);
    out.foragidos+=inteiro(o.foragidos);
    const itens=(campo,legado)=>Array.isArray(o[campo])&&o[campo].length?o[campo].reduce((s,i)=>s+inteiro(i.quantidade),0):inteiro(o[legado]);
    out.armas+=itens('armas_itens','quantidade_armas');
    out.municoes+=itens('municoes_itens','quantidade_municoes');
    if((Array.isArray(o.entorpecentes_itens)&&o.entorpecentes_itens.some(i=>inteiro(i.quantidade)>0))||
      ['maconha','cocaina','pasta_base','crack','skank'].some(k=>inteiro(o[k])>0)||chave(o.entorpecentes)==='SIM')out.drogas++;
    (Array.isArray(o.bens_subtraidos)?o.bens_subtraidos:[]).forEach(b=>out.bens+=Math.max(1,inteiro(b.quantidade)));
  });
  return out;
}
function ranking(registros,extrair){
  const map=new Map();
  registros.forEach(o=>{
    const valor=extrair(o);
    if(ni(valor))return;
    const k=norm(valor);
    map.set(k,(map.get(k)||0)+1);
  });
  return [...map].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR'));
}
function gerarGrupos(registros){
  const linhas=[],map=new Map();
  const adicionar=(nome,o,quantidade=1,descricao='')=>{
    if(!uuid(o.id)||quantidade<=0)return;
    const k=nome+'|'+o.id;
    const atual=map.get(k);
    if(atual){atual.quantidade+=quantidade;return}
    const linha={fonte:'BO / ocorrência',data:dataBr(o.data_ocorrencia),referencia:norm(o.numero_bo)||String(o.id),
      descricao:descricao||norm(o.ocorrencia)||'Ocorrência',quantidade,unidade:'',criterio:'data_ocorrencia',unidade_operacional:unidadeComandante(o,config?.unidades),
      indicadores:[nome],registro_id:o.id,origem_tabela:'ocorrencias'};
    map.set(k,linha);linhas.push(linha);
  };
  const soma=new Map();
  const somar=(nome,o,q=1,desc='')=>{if(q<=0)return;soma.set(nome,(soma.get(nome)||0)+q);adicionar(nome,o,q,desc)};
  registros.forEach(o=>{
    if(!uuid(o.id))return;
    somar('BOs cadastrados',o);
    const nome=norm(o.comandante);
    if(!ni(nome)){
      const unidade=unidadeComandante(o,config?.unidades);
      const indicador='Comandante · '+nome+' — '+unidade;
      if(!map.has(indicador+'|'+o.id)){
        somar(indicador,o);
        map.get(indicador+'|'+o.id).unidade=unidade;
      }
    }
    somar('Documentos · '+tipoDocumento(o.tipo_registro),o);
    naturezas(o).forEach(n=>{
      const indicador='Naturezas · '+n;
      if(!map.has(indicador+'|'+o.id))somar(indicador,o);
    });
    if(!ni(o.territorio_bairro)||!ni(o.bairro))somar('Bairros · '+chave(o.territorio_bairro||o.bairro),o);
    const endereco=norm(o.endereco)||norm(o.endereco_formatado);
    if(!ni(endereco))somar('Logradouros · '+endereco,o);
    const dia=diaSemana(o.data_ocorrencia);
    if(dia!==null){
      const d=diasSemana[dia],turno=turnoAnalise(o.turno);
      somar('Dias da semana · '+d,o);
      somar('Dia e turno · '+d+' · '+turno,o);
    }
    const medidas=[
      ['Conduções',inteiro(o.conducoes_operacionais)],
      ['Veículos recuperados',inteiro(o.veiculos_recuperados)],
      ['Foragidos localizados',inteiro(o.foragidos)]
    ];
    medidas.forEach(([k,q])=>somar(k,o,q));
    const itens=(campo,legado)=>Array.isArray(o[campo])&&o[campo].length?o[campo].reduce((s,i)=>s+inteiro(i.quantidade),0):inteiro(o[legado]);
    somar('Armas registradas',o,itens('armas_itens','quantidade_armas'));
    somar('Munições registradas',o,itens('municoes_itens','quantidade_municoes'));
    const armas=Array.isArray(o.armas_itens)&&o.armas_itens.length?o.armas_itens:[{tipo:o.armas,quantidade:o.quantidade_armas}];
    armas.forEach(i=>{const q=inteiro(i.quantidade);if(q)somar('Armas por tipo · '+(ni(i.tipo)?'Não informado':norm(i.tipo)),o,q)});
    const municoes=Array.isArray(o.municoes_itens)&&o.municoes_itens.length?o.municoes_itens:[{calibre:o.municoes,quantidade:o.quantidade_municoes}];
    municoes.forEach(i=>{const q=inteiro(i.quantidade);if(q)somar('Munições por calibre · '+(ni(i.calibre)?'Não informado':norm(i.calibre)),o,q)});
    const drogas=(Array.isArray(o.entorpecentes_itens)&&o.entorpecentes_itens.some(i=>inteiro(i.quantidade)>0))||
      ['maconha','cocaina','pasta_base','crack','skank'].some(k=>inteiro(o[k])>0)||chave(o.entorpecentes)==='SIM';
    if(drogas)somar('Ocorrências com entorpecentes',o);
    const tipos=new Set();
    (Array.isArray(o.entorpecentes_itens)?o.entorpecentes_itens:[]).forEach(i=>{if(inteiro(i.quantidade)>0)tipos.add(ni(i.tipo)?'NÃO INFORMADO':chave(i.tipo))});
    [['MACONHA','maconha'],['COCAINA','cocaina'],['PASTA BASE','pasta_base'],['CRACK','crack'],['SKANK','skank']].forEach(([tipo,campo])=>{if(inteiro(o[campo])>0)tipos.add(tipo)});
    (Array.isArray(o.entorpecentes_tipos_legados)?o.entorpecentes_tipos_legados:[]).forEach(tipo=>{
      if(!ni(tipo))tipos.add(chave(tipo));
    });
    if(drogas&&!tipos.size)tipos.add('NÃO INFORMADO');
    tipos.forEach(tipo=>somar('Entorpecentes por tipo · '+tipo,o,1));
    (Array.isArray(o.bens_subtraidos)?o.bens_subtraidos:[]).forEach(b=>{
      const cat=ni(b.categoria)?'Não informada':norm(b.categoria);
      const q=Math.max(1,inteiro(b.quantidade));
      somar('Bens subtraídos · '+cat,o,q,norm(b.descricao)||norm(o.ocorrencia));
      somar('Bens subtraídos',o,q);
    });
    ['Infratores','Vítimas'].forEach(tipo=>{
      pessoas(o,tipo).forEach(p=>{
        somar(tipo+' · Sexo · '+sexo(p.sexo),o);
        somar(tipo+' · Nacionalidade · '+nacionalidade(p.nacionalidade),o);
        somar(tipo+' · Idade · '+faixa(p.idade),o);
      });
    });
  });
  return {linhas,totais:soma};
}
function tabelaRanking(id,pares,prefixo,limite=10){
  const el=$(id);
  if(!el)return;
  el.innerHTML=pares.length?pares.slice(0,limite).map(([nome,q],i)=>
    '<button type="button" class="cpcAnaliseLinha" data-analise-indicador="'+esc(prefixo+nome)+'">'+
    '<span class="cpcAnalisePos">'+(i+1)+'º</span><span class="cpcAnaliseNome">'+esc(nome)+'</span>'+
    '<strong>'+fmt(q)+'</strong></button>').join(''):'<p class="empty">Sem registros informados no período.</p>';
}
function pares(totais,prefixo){
  return [...totais].filter(([k])=>k.startsWith(prefixo)).map(([k,v])=>[k.slice(prefixo.length),v])
    .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR'));
}
function renderizarMatriz(totais){
  const tbody=$('cpcAnaliseMatrizTurnos');
  if(!tbody)return;
  const cabecalhos=turnos.map(t=>'<th scope="col">'+esc(t==='NÃO INFORMADO'?'Não informado':t[0]+t.slice(1).toLowerCase())+'</th>').join('');
  const thead=$('cpcAnaliseMatrizCabecalho');
  if(thead)thead.innerHTML='<tr><th scope="col">Dia</th>'+cabecalhos+'<th scope="col">Total</th></tr>';
  const botao=(nome,valor)=>{
    if(!valor)return '<span class="cpcAnaliseZero">0</span>';
    return '<button type="button" class="cpcAnaliseNumero" data-analise-indicador="'+esc(nome)+'" aria-label="Consultar '+esc(nome)+'">'+fmt(valor)+'</button>';
  };
  tbody.innerHTML=diasSemana.map(d=>{
    const celulas=turnos.map(t=>{
      const k='Dia e turno · '+d+' · '+t;
      return '<td>'+botao(k,totais.get(k)||0)+'</td>';
    }).join('');
    const k='Dias da semana · '+d;
    return '<tr><th scope="row">'+esc(d)+'</th>'+celulas+'<td>'+botao(k,totais.get(k)||0)+'</td></tr>';
  }).join('');
  const canvas=$('cpcAnaliseGraficoDias');
  if(graficoDias){graficoDias.destroy();graficoDias=null}
  if(canvas&&typeof global.Chart==='function'){
    graficoDias=new global.Chart(canvas,{type:'bar',data:{
      labels:diasSemana.map(d=>d.replace('-feira','')),
      datasets:[{label:'Ocorrências policiais',data:diasSemana.map(d=>totais.get('Dias da semana · '+d)||0),backgroundColor:'#236a9d'}]
    },options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
      onClick:(evento,elementos)=>{if(!elementos?.length)return;const k='Dias da semana · '+diasSemana[elementos[0].index];abrirIndicador(k)}
    }});
  }
}
function abrirIndicador(indicador){
  if(!carregou||!config)return;
  global.CpcDetalhamentoOrigem?.registrar('ANALISE',grupos,false,config.args.data_inicio,config.args.data_fim);
  global.CpcDetalhamentoOrigem?.abrir('ANALISE',indicador);
}
function cards(totais){
  const spec=[
    ['Conduções','Pessoas conduzidas','M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0-4 0 M16 11h6 M19 8l3 3-3 3'],
    ['Veículos recuperados','Veículos','M3 17v-5l2-5h14l2 5v5 M3 12h18 M5 17v2 M19 17v2 M7 15h.01 M17 15h.01'],
    ['Armas registradas','Quantidade de armas','M12 3l8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M9 12l2 2 4-4'],
    ['Munições registradas','Quantidade de munições','M6 5h12l3 4v11H3V9z M3 9h18 M9 13h6'],
    ['Ocorrências com entorpecentes','BOs distintos','M8 3h8v4l4 4v9H4v-9l4-4z M8 7h8 M9 14h6'],
    ['Foragidos localizados','Pessoas localizadas','M10 6a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M3 21v-3a5 5 0 0 1 5-5h6 M19 15v6 M16 18h6']
  ];
  $('cpcAnaliseProdutividade').innerHTML=spec.map(([rotulo,unidade,icone])=>
    '<button type="button" class="cpcAnaliseCartao" data-analise-indicador="'+esc(rotulo)+'">'+
    '<span class="cpcAnaliseCardTopo"><small>'+esc(rotulo)+'</small><span class="cpcAnaliseIcone" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icone+'"/></svg></span></span>'+
    '<strong>'+fmt(totais.get(rotulo)||0)+'</strong><span class="cpcAnaliseUnidade">'+esc(unidade)+'</span>'+
    '<span class="cpcAnaliseLink">Consultar BOs de origem <span aria-hidden="true">→</span></span></button>').join('');
}
function render(registros,escopo,esperado){
  linhas=registros;
  const calculado=sumarizar(registros),dados=gerarGrupos(registros);
  grupos=dados.linhas;indicadores=[...dados.totais];
  cards(dados.totais);
  tabelaRanking('cpcAnaliseComandantes',pares(dados.totais,'Comandante · '),'Comandante · ');
  tabelaRanking('cpcAnaliseDocumentos',pares(dados.totais,'Documentos · '),'Documentos · ',30);
  tabelaRanking('cpcAnaliseNaturezas',pares(dados.totais,'Naturezas · '),'Naturezas · ',15);
  tabelaRanking('cpcAnaliseBairros',pares(dados.totais,'Bairros · '),'Bairros · ',15);
  tabelaRanking('cpcAnaliseLogradouros',pares(dados.totais,'Logradouros · '),'Logradouros · ',20);
  renderizarMatriz(dados.totais);
  tabelaRanking('cpcAnaliseBens',pares(dados.totais,'Bens subtraídos · '),'Bens subtraídos · ');
  tabelaRanking('cpcAnaliseArmasTipos',pares(dados.totais,'Armas por tipo · '),'Armas por tipo · ');
  tabelaRanking('cpcAnaliseMunicoesCalibres',pares(dados.totais,'Munições por calibre · '),'Munições por calibre · ');
  tabelaRanking('cpcAnaliseDrogasTipos',pares(dados.totais,'Entorpecentes por tipo · '),'Entorpecentes por tipo · ');
  ['Infratores','Vítimas'].forEach(tipo=>{
    const id=tipo==='Infratores'?'Infratores':'Vitimas';
    tabelaRanking('cpcAnalise'+id+'Sexo',pares(dados.totais,tipo+' · Sexo · '),tipo+' · Sexo · ');
    tabelaRanking('cpcAnalise'+id+'Nacionalidade',pares(dados.totais,tipo+' · Nacionalidade · '),tipo+' · Nacionalidade · ');
    tabelaRanking('cpcAnalise'+id+'Idade',pares(dados.totais,tipo+' · Idade · '),tipo+' · Idade · ');
  });
  $('cpcAnaliseEscopo').textContent=escopo;
  $('cpcAnaliseTotal').innerHTML='<button type="button" class="cpcValorOrigem" data-analise-indicador="BOs cadastrados">'+fmt(calculado.total)+'</button>';
  $('cpcAnaliseStatus').textContent='Indicadores calculados sobre os BOs autorizados pelos filtros. Pessoas e materiais são contabilizados por quantidade; ocorrências, por documento.';
  const alerta=$('cpcAnaliseConferencia');
  alerta.hidden=esperado===null||esperado===calculado.total;
  alerta.textContent=alerta.hidden?'':'Atenção: a consulta detalhada retornou '+fmt(calculado.total)+' BO(s), enquanto o resumo executivo apresenta '+fmt(esperado)+'. Os contratos de filtros podem ter critérios distintos; não trate os dois números como equivalentes até a conferência.';
  global.CpcDetalhamentoOrigem?.registrar('ANALISE',grupos,false,config.args.data_inicio,config.args.data_fim);
  $('cpcAnaliseConteudo').hidden=false;
}
function resetar(){
  ++versao;config=null;carregou=false;linhas=[];grupos=[];indicadores=[];
  if(graficoDias){graficoDias.destroy();graficoDias=null}
  const conteudo=$('cpcAnaliseConteudo'),status=$('cpcAnaliseStatus'),botao=$('cpcAnaliseCarregar');
  comparando=false;
  if($('cpcAnaliseComparacao'))$('cpcAnaliseComparacao').hidden=true;
  if($('cpcAnaliseComparar')){$('cpcAnaliseComparar').disabled=false;$('cpcAnaliseComparar').textContent='Comparar períodos'}
  if(conteudo)conteudo.hidden=true;
  if(status)status.textContent='A análise detalhada será carregada automaticamente ao aplicar os filtros.';
  if($('cpcAnaliseRecuperacao'))$('cpcAnaliseRecuperacao').hidden=true;
  if(botao){botao.disabled=true;botao.textContent='Tentar novamente'}
  const a=$('cpcAnaliseConferencia');if(a)a.hidden=true;
}
function configurar(cliente,args,unidades,esperado,territorio){
  resetar();
  db=cliente;config={args:{...args},unidades:[...(unidades||[])],territorio:territorio||{},esperado:Number.isFinite(Number(esperado))?Number(esperado):null};
}
async function carregar(){
  if(!db||!config)return;
  const v=++versao,botao=$('cpcAnaliseCarregar'),a=config.args;
  if(!global.CpcDocumentoLeitura?.autorizado()){
    $('cpcAnaliseStatus').textContent='A análise detalhada exige acesso autenticado ao CPC, somente leitura.';return;
  }
  carregou=false;
  $('cpcAnaliseConteudo').hidden=true;
  if($('cpcAnaliseRecuperacao'))$('cpcAnaliseRecuperacao').hidden=true;
  botao.disabled=true;botao.textContent='Consultando...';
  $('cpcAnaliseStatus').textContent='Buscando ocorrências autorizadas para análise. Isso pode levar mais tempo em períodos anuais.';
  try{
    const r=await db.rpc('obter_dados_dashboard_territorial',{data_inicio:a.data_inicio,data_fim:a.data_fim});
    if(v!==versao)return;
    if(r.error)throw r.error;
    if(!Array.isArray(r.data))throw Error('O banco não retornou uma lista válida de ocorrências.');
    const ids=hierarquiaIds(a.p_unidade_id,config.unidades);
    const filtrados=r.data.filter(o=>filtro(o,a,ids));
    const selecionada=config.unidades.find(u=>String(u.id)===String(a.p_unidade_id));
    render(filtrados,(selecionada?.sigla||'Todas as unidades')+' · '+dataBr(a.data_inicio)+' a '+dataBr(a.data_fim),config.esperado);
    carregou=true;
  }catch(e){
    if(v!==versao)return;
    console.error('Análise integrada CPC indisponível:',e);
    $('cpcAnaliseStatus').textContent='Não foi possível carregar a análise detalhada: '+(e?.message||'falha de consulta')+'. Os resultados anteriores foram ocultados.';
    $('cpcAnaliseConteudo').hidden=true;
    if($('cpcAnaliseRecuperacao'))$('cpcAnaliseRecuperacao').hidden=false;
  }finally{
    if(v===versao){botao.disabled=carregou;botao.textContent='Tentar novamente'}
  }
}
function periodoAnterior(a,tipo){
  const inicio=new Date(a.data_inicio+'T12:00:00Z'),fim=new Date(a.data_fim+'T12:00:00Z');
  if(Number.isNaN(inicio.getTime())||Number.isNaN(fim.getTime())||fim<inicio)throw Error('Período inválido');
  if(tipo==='ano'){
    const data=d=>{const x=new Date(d);x.setUTCFullYear(x.getUTCFullYear()-1);return x.toISOString().slice(0,10)};
    return {inicio:data(inicio),fim:data(fim)};
  }
  const dias=Math.round((fim-inicio)/86400000)+1;
  const anteriorFim=new Date(inicio.getTime()-86400000);
  const anteriorInicio=new Date(anteriorFim.getTime()-(dias-1)*86400000);
  return {inicio:anteriorInicio.toISOString().slice(0,10),fim:anteriorFim.toISOString().slice(0,10)};
}
async function comparar(){
  if(!carregou||!db||!config||comparando||!global.CpcDocumentoLeitura?.autorizado())return;
  const v=versao,btn=$('cpcAnaliseComparar'),a=config.args,opcao=$('cpcAnaliseCompararTipo').value;
  const anterior=periodoAnterior(a,opcao);
  comparando=true;btn.disabled=true;btn.textContent='Comparando...';
  $('cpcAnaliseStatus').textContent='Consultando período comparado de '+dataBr(anterior.inicio)+' a '+dataBr(anterior.fim)+'...';
  try{
    const r=await db.rpc('obter_dados_dashboard_territorial',{data_inicio:anterior.inicio,data_fim:anterior.fim});
    if(v!==versao)return;
    if(r.error)throw r.error;
    if(!Array.isArray(r.data))throw Error('Consulta comparativa sem lista válida.');
    const ids=hierarquiaIds(a.p_unidade_id,config.unidades);
    const anteriorFiltrado=r.data.filter(o=>filtro(o,a,ids));
    const atual=sumarizar(linhas),antes=sumarizar(anteriorFiltrado);
    const metadados=[['BOs cadastrados','total'],['Conduções','conducoes'],
      ['Veículos recuperados','veiculos'],['Foragidos localizados','foragidos'],
      ['Armas registradas','armas'],['Munições registradas','municoes'],
      ['Ocorrências com entorpecentes','drogas'],['Bens subtraídos','bens']];
    const antesGrupos=gerarGrupos(anteriorFiltrado).linhas;
    const deltaGrupos=[];
    for(const [nome] of metadados){
      const assinar=(rows,sinal,periodo)=>rows.filter(x=>x.indicadores.includes(nome)).map(x=>({...x,fonte:x.fonte+' · '+periodo,quantidade:sinal*x.quantidade,indicadores:[nome]}));
      deltaGrupos.push(...assinar(grupos,1,'atual'),...assinar(antesGrupos,-1,'comparado'));
    }
    global.CpcDetalhamentoOrigem?.registrar('COMPARACAO_ANTERIOR',antesGrupos,false,anterior.inicio,anterior.fim);
    global.CpcDetalhamentoOrigem?.registrar('COMPARACAO_VARIACAO',deltaGrupos,false,anterior.inicio,a.data_fim);
    const link=(nome,valor,periodo)=>'<button type="button" class="cpcValorOrigem" data-analise-indicador="'+esc(nome)+'" data-analise-periodo="'+periodo+'">'+esc(periodo==='delta'&&valor>0?'+'+fmt(valor):fmt(valor))+'</button>';
    $('cpcAnaliseComparacaoTabela').innerHTML=metadados.map(([nome,k])=>{
      const delta=atual[k]-antes[k];
      return '<tr><td>'+esc(nome)+'</td><td>'+link(nome,atual[k],'atual')+'</td><td>'+link(nome,antes[k],'anterior')+'</td><td>'+link(nome,delta,'delta')+'</td></tr>';
    }).join('');
    $('cpcAnaliseComparacaoPeriodo').textContent='Período atual: '+dataBr(a.data_inicio)+' a '+dataBr(a.data_fim)+
      ' · comparação: '+dataBr(anterior.inicio)+' a '+dataBr(anterior.fim)+'. Mesmo filtro de unidade e território, aplicável a BOs.';
    $('cpcAnaliseComparacao').hidden=false;
    $('cpcAnaliseStatus').textContent='Comparação concluída. As diferenças são variações absolutas; não representam percentuais.';
  }catch(e){
    if(v!==versao)return;
    console.error('Comparação CPC indisponível:',e);
    $('cpcAnaliseComparacao').hidden=true;
    $('cpcAnaliseStatus').textContent='Não foi possível comparar os períodos: '+(e?.message||'falha de consulta');
  }finally{
    if(v===versao){comparando=false;btn.disabled=false;btn.textContent='Comparar períodos'}
  }
}
function iniciar(){
  if(iniciado)return;iniciado=true;
  $('cpcAnaliseCarregar')?.addEventListener('click',carregar);
  $('cpcAnaliseComparar')?.addEventListener('click',comparar);
  $('cpcAnaliseIntegrada')?.addEventListener('click',e=>{
    const botao=e.target.closest('[data-analise-indicador]');
    if(!botao||!carregou||!config)return;
    const indicador=botao.dataset.analiseIndicador,periodo=botao.dataset.analisePeriodo;
    if(periodo==='anterior'||periodo==='delta'){global.CpcDetalhamentoOrigem?.abrir(periodo==='anterior'?'COMPARACAO_ANTERIOR':'COMPARACAO_VARIACAO',indicador);return;}
    abrirIndicador(indicador);
  });
}
global.CpcAnaliseIntegrada=Object.freeze({iniciar,configurar,carregar,comparar,periodoAnterior,resetar,filtro,hierarquiaIds,pessoas,sumarizar,gerarGrupos,diaSemana,turnoAnalise,tipoDocumento,naturezas,renderizarMatriz});
})(window);
