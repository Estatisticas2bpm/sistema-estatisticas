// ARQUIVO GERADO por scripts/gerar-muse-cpc-vendor.cjs — não editar à mão.
// Código literal dos dashboards do SIE-CPC, executado em sandbox sem DOM.
// Origem: dashboard.html sha256=e50ef7911f20a7f142c1216db581f2cf9549489875d996c273ec0468f702ec21
// Origem: relatorio.html sha256=ffa345d6bd69b212a5986acf06ea7a2868a141e5e99790d89b272b3388b8a6b4
// Origem: naturezas-estatisticas.js sha256=739ae9c433c8c9d9495af0fc49972a4f0ad9bfdfe80498c43899b6656fea27fd
// Origem: estatistica-indicadores.js sha256=cc42fecc655e221836c79506581ec0e27bdf44fa051349cb78419b8571fe4cee
// Origem: cipa-home.js sha256=56d6298e236195286dcbf5ff67bf006bf9c26b6c563e296606aaf89bb6973ea0
// Origem: cipg-home.js sha256=23f615ccd25168a84a1e33582496401e5c60db5d28dea7bdbea5b9468e02cc1f
// Origem: cpc-indicadores-dashboard.js sha256=7eb72f79d9815e36fb3e5e9713af142e2a41e19257f877f4df5c74a3ca0bc2ed

export const ORIGENS={"dashboard.html":"e50ef7911f20a7f142c1216db581f2cf9549489875d996c273ec0468f702ec21","relatorio.html":"ffa345d6bd69b212a5986acf06ea7a2868a141e5e99790d89b272b3388b8a6b4","naturezas-estatisticas.js":"739ae9c433c8c9d9495af0fc49972a4f0ad9bfdfe80498c43899b6656fea27fd","estatistica-indicadores.js":"cc42fecc655e221836c79506581ec0e27bdf44fa051349cb78419b8571fe4cee","cipa-home.js":"56d6298e236195286dcbf5ff67bf006bf9c26b6c563e296606aaf89bb6973ea0","cipg-home.js":"23f615ccd25168a84a1e33582496401e5c60db5d28dea7bdbea5b9468e02cc1f","cpc-indicadores-dashboard.js":"7eb72f79d9815e36fb3e5e9713af142e2a41e19257f877f4df5c74a3ca0bc2ed"};

export function carregarModulosDashboard(){
 const sandbox={};
 const window=sandbox,globalThis=sandbox,module=undefined,document=undefined;
 void window;void globalThis;void module;void document;
 // ---- naturezas-estatisticas.js
 (function(window,globalThis,module){
/* Naturezas estatísticas: uma ocorrência por categoria, sem alterar o PPE. */
(function(root){
  'use strict';
  function chave(v){return String(v||'').trim().replace(/\s+/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();}
  function categoria(v){
    var original=String(v||'').trim().replace(/\s+/g,' ');
    var semCodigo=original.replace(/^\s*\d+\s*[:—–-]\s*/,'').trim();
    var k=chave(semCodigo);
    if(!k||['NI','N/I','N','NA','NAO INFORMADO'].includes(k))return '';

    // Consolida famílias estatísticas sem alterar a natureza original armazenada.
    // Violência doméstica/Maria da Penha deve aparecer como uma única natureza-base.
    if(/\bMARIA DA PENHA\b|\bVIOLENCIA DOMESTICA\b|\bVIOLENCIA CONTRA (?:A )?MULHER\b/.test(k))
      return 'MARIA DA PENHA / VIOLÊNCIA DOMÉSTICA';

    if(/^(HOMICIDIO)(?:$|\s+(?:SIMPLES|QUALIFICADO)\b|\s*\(ART\.)/.test(k)&&!/\b(TENTATIVA|CULPOSO|CULPOSA)\b/.test(k))
      return 'HOMICÍDIO';
    if(/^(ENCONTRO|ACHADO) DE CADAVER$/.test(k))return 'ENCONTRO DE CADÁVER';
    if(/^(SINISTRO|ACIDENTE)\s+DE\s+TRANSITO\b/.test(k))return 'SINISTRO DE TRÂNSITO';

    // Descrições do catálogo frequentemente usam "NATUREZA - detalhamento".
    // Para o painel estatístico, exibe somente a natureza-base.
    var base=semCodigo.split(/\s+[—–-]\s+/)[0].trim();

    // Remove apenas complementos jurídicos finais; qualificadores sem caráter legal
    // permanecem, evitando fundir naturezas diferentes por excesso de simplificação.
    var anterior;
    do{
      anterior=base;
      base=base.replace(/\s*\((?:ART\.?|ARTIGO|LEI|DECRETO|CPB|LCP|CTB)\b[^)]*\)\s*$/i,'').trim();
    }while(base!==anterior);

    return base||semCodigo;
  }
  function nomes(o){
    var itens=Array.isArray(o&&o.naturezas_itens)?o.naturezas_itens:[];
    var fontes=[o&&(o.ocorrencia||(!itens.length?o.crime:''))].concat(itens.map(function(n){return typeof n==='string'?n:n&&(n.nome||n.tipo);}));
    var mapa=new Map();
    fontes.forEach(function(v){var n=categoria(v),k=chave(n);if(n&&!mapa.has(k))mapa.set(k,n);});
    return Array.from(mapa.values());
  }
  function rank(registros,limite){
    var grupos=new Map(), vistos=new Map();
    (registros||[]).forEach(function(o){
      var id=o.id==null?'':String(o.id), keys=id?(vistos.get(id)||new Set()):new Set();
      nomes(o).forEach(function(n){var k=chave(n);if(keys.has(k))return;keys.add(k);var g=grupos.get(k);if(g)g[1]++;else grupos.set(k,[n,1]);});
      if(id)vistos.set(id,keys);
    });
    return Array.from(grupos.values()).sort(function(a,b){return b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR');}).slice(0,limite==null?999:limite);
  }
  function contem(o,n){return nomes(o).some(function(v){return chave(v)===chave(categoria(n));});}
  // Texto livre: preservar buscas parciais; o termo consolidado HOMICÍDIO
  // não deve trazer tentativas ou homicídios culposos.
  function busca(o,termo){
    var k=chave(termo);
    if(!k)return true;
    if(k==='HOMICIDIO'||k==='ENCONTRO DE CADAVER'||k==='ACHADO DE CADAVER')return contem(o,termo);
    var itens=Array.isArray(o&&o.naturezas_itens)?o.naturezas_itens:[];
    var brutos=[o&&(o.ocorrencia||(!itens.length?o.crime:''))].concat(itens.map(function(n){return typeof n==='string'?n:n&&(n.nome||n.tipo);}));
    return brutos.concat(nomes(o)).some(function(n){return chave(n).includes(k);});
  }
  function registradas(o){
    var itens=Array.isArray(o&&o.naturezas_itens)?o.naturezas_itens:[];
    var fontes=[o&&(o.ocorrencia||(!itens.length?o.crime:''))].concat(itens.map(function(n){return typeof n==='string'?n:n&&(n.nome||n.tipo||n.descricao);}));
    var mapa=new Map();
    fontes.forEach(function(v){var k=chave(v);if(k&&categoria(v)&&!mapa.has(k))mapa.set(k,String(v).trim());});
    return Array.from(mapa.values());
  }
  var api={registradas:registradas,chave:chave,categoria:categoria,nomes:nomes,rank:rank,contem:contem,busca:busca};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SieNaturezasEstatisticas=api;
})(typeof globalThis!=='undefined'?globalThis:this);

 }).call(undefined,sandbox,sandbox,undefined);
 // ---- estatistica-indicadores.js
 (function(window,globalThis,module){
/* Núcleo de indicadores especializados do SIE-CPC.
 * Não consulta dados nem altera permissões. Recebe conjuntos já autorizados
 * e aplica os mesmos critérios na visão individual e no consolidado.
 */
(function(global){
  'use strict';
  const soma=(rows,campo)=>(rows||[]).reduce((total,r)=>total+(Number(r?.[campo])||0),0);
  const corUnidade={
    '1BPM':'#2563eb','2BPM':'#ea580c','BOPE':'#7c3aed',
    'CAVALARIA':'#a16207','CIPA':'#15803d','CIPG':'#64748b',
    'CIPTUR':'#0891b2','GIRO':'#dc2626'
  };
  const brasaoUnidade={
    '1BPM':'assets/logos/1bpm-brasao.jpg',
    '2BPM':'logo-2bpm-novo.png',
    'BOPE':'assets/logos/bope-brasao.png',
    'CAVALARIA':'assets/logos/cavalaria-brasao.jpg',
    'CIPA':'assets/logos/cipa-brasao-relatorio.jpg',
    'CIPG':'assets/logos/cipg-brasao.png',
    'CIPTUR':'assets/logos/ciptur-brasao.svg',
    'GIRO':'assets/logos/giro-brasao.svg'
  };
  const numero=v=>Number(v||0).toLocaleString('pt-BR',{maximumFractionDigits:2});
  const moeda=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  function giro(abordagens){
    const a=abordagens||[];
    return {abordagens:a.length,pessoasAbordadas:soma(a,'quantidade_pessoas')};
  }
  function cavalaria(servicos){
    const s=servicos||[];
    return {
      servicos:s.length,
      pessoasAbordadas:soma(s,'abordagens_pessoas'),
      policiamentoMontado:s.filter(x=>x.tipo_policiamento==='POLICIAMENTO_MONTADO').length,
      eventosOperacoes:s.filter(x=>x.contexto_atividade==='EVENTO'||x.tipo_policiamento==='POLICIAMENTO_OPERACOES').length
    };
  }
  function ciptur(autos){
    const a=autos||[],comRemocao=a.filter(x=>x.houve_remocao===true);
    return {
      autosInfracao:a.length,
      autosComRemocao:comRemocao.length,
      autosRemocaoCarro:comRemocao.filter(x=>x.tipo_veiculo_removido==='CARRO').length,
      autosRemocaoMoto:comRemocao.filter(x=>x.tipo_veiculo_removido==='MOTO').length
    };
  }
  function cards(sigla,ocorrencias,tcos,especial){
    const todos=ocorrencias||[],o=todos.filter(x=>x.cavalaria_classe_registro!=='ATIVIDADE'),t=tcos||[];
    const nome=String(sigla||'').trim().toUpperCase().replace(/º\s*/g,'');
    const base=[
      {rotulo:'Ocorrências',valor:o.length,fonte:'Registros policiais · data da ocorrência'},
      {rotulo:'Conduções',valor:soma(o,'conducoes_operacionais'),fonte:'Registros policiais · conduções estatísticas'},
      {rotulo:'TCOs',valor:t.length,fonte:'Termos circunstanciados'},
      {rotulo:'Veículos recuperados',valor:soma(o,'veiculos_recuperados'),fonte:'Registros policiais'}
    ];
    const disponivel=especial?.status==='ok',d=disponivel?especial.data:null;
    const v=valor=>disponivel?valor:null;
    if(nome==='CIPA'){
      const k=disponivel&&global.CipaHome?.indicadores?global.CipaHome.indicadores(o,d):null;
      return [
        base[0],
        {rotulo:'Animais envolvidos',valor:v(k?.animais),fonte:'CIPA · data do registro da fauna'},
        {rotulo:'Área embargada (ha)',valor:v(k?.areaEmbargadaHa),fonte:'CIPA · data do termo de embargo'},
        {rotulo:'Multas aplicadas (R$)',valor:v(k?.valorMultas),formato:'moeda',fonte:'CIPA · data do auto de infração'}
      ];
    }
    if(nome==='CIPG'){
      const k=disponivel&&global.CipgHome?.indicadores?global.CipgHome.indicadores(d):null;
      return [
        {rotulo:'Relatórios de serviço',valor:v(k?.relatoriosServico),fonte:'CIPG · data do serviço'},
        {rotulo:'Entradas de PM no hospital',valor:v(k?.entradasPmHospital),fonte:'CIPG · eventos vinculados ao serviço'},
        {rotulo:'Serviços sem alteração',valor:v(k?.servicosSemAlteracao),fonte:'CIPG · sem evento vinculado'},
        {rotulo:'Empregos de efetivo',valor:v(k?.empregosEfetivo),fonte:'CIPG · ordinário + SVI; não são PMs únicos'}
      ];
    }
    if(nome==='CAVALARIA'){
      // A fonte primária agora é o cadastro único BO/PPE; o serviço antigo não é agregado.
      const atividades=todos.filter(x=>x.cavalaria_classe_registro==='ATIVIDADE');
      const policiais=todos.filter(x=>x.cavalaria_classe_registro==='OCORRENCIA');
      const qtd=tipo=>atividades.filter(x=>x.cavalaria_tipo_atividade===tipo).length;
      return [
        {rotulo:'Atividades documentadas',valor:atividades.length,fonte:'Cavalaria · PPEs e atividades informativas'},
        {rotulo:'BOs policiais classificados',valor:policiais.length,fonte:'Cavalaria · ocorrência policial, sem presunção sobre registros legados'},
        {rotulo:'Policiamento montado',valor:qtd('POLICIAMENTO_MONTADO'),fonte:'Cavalaria · categoria padronizada'},
        {rotulo:'Visitas educativas escolares',valor:qtd('VISITA_EDUCATIVA_ESCOLAR'),fonte:'Cavalaria · categoria padronizada'}
      ];
    }
    if(nome==='CIPTUR'){
      const k=disponivel?ciptur(d):null;
      return [
        base[0],base[1],
        {rotulo:'Autos de infração',valor:v(k?.autosInfracao),fonte:'CIPTUR · data da infração'},
        {rotulo:'Autos com remoção',valor:v(k?.autosComRemocao),fonte:'CIPTUR · autos sinalizados, não veículos únicos'}
      ];
    }
    if(nome==='GIRO'){
      const k=disponivel?giro(d):null;
      return [
        base[0],base[1],
        {rotulo:'Abordagens',valor:v(k?.abordagens),fonte:'GIRO · data/hora do registro em Roraima'},
        {rotulo:'Pessoas abordadas',valor:v(k?.pessoasAbordadas),fonte:'GIRO · soma de pessoas por abordagem'}
      ];
    }
    return base;
  }
  const formatar=(item)=>item.valor===null||item.valor===undefined||!Number.isFinite(Number(item.valor))
    ?'—':item.formato==='moeda'?moeda(item.valor):numero(item.valor);
  global.EstatisticaIndicadores=Object.freeze({giro,cavalaria,ciptur,cards,formatar,corUnidade,brasaoUnidade});
})(window);

 }).call(undefined,sandbox,sandbox,undefined);
 // ---- cipa-home.js
 (function(window,globalThis,module){
/* Visão mensal especializada da CIPA. Consultas por data do documento,
   não por data do registro no banco. Evita somar embargo do auto ao termo. */
(function(){
  const $=id=>document.getElementById(id);
  const soma=(reg,k)=>(reg||[]).reduce((s,x)=>s+(Number(x[k])||0),0);
  const numero=v=>Number(v||0).toLocaleString('pt-BR',{maximumFractionDigits:2});
  const dinheiro=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  function preparar(){
    document.body.classList.add('modo-cipa');
    $('heroEyebrow').innerHTML='<i class="pulse"></i> Painel estatístico ambiental da CIPA';
    $('heroTitulo').textContent='Panorama Estatístico da CIPA';
    const cards=[
      ['total','Total de ocorrências','📋'],
      ['conducoes','Animais envolvidos','🦜'],
      ['tcosProduzidos','Área embargada (ha)','🌿'],
      ['veiculosRecuperadosKpi','Multas aplicadas (R$)','⚖']
    ];
    cards.forEach(([id,label,icone])=>{
      const c=$(id).closest('.kpi');
      c.querySelector('label').textContent=label;
      c.querySelector('.kpiIcon').textContent=icone;
    });
    $('totalSub').textContent='PPEs/BOs por data da ocorrência';
    $('conducoesSub').textContent='animais por data do registro';
    $('tcosSub').textContent='hectares por data do termo de embargo';
    $('veiculosSub').textContent='valor por data do auto de infração';
    $('topOcorrenciasDescricao').textContent='Principais naturezas das ocorrências da CIPA';
  }
  async function consultar(db,ini,fim){
    const specs=[
      ['cipa_fauna','data_registro','quantidade'],
      ['cipa_termos_embargo','data_embargo','area_embargada_ha'],
      ['cipa_autos_infracao','data_autuacao','valor_multa']
    ];
    const extras={cipa_fauna:',ocorrencia_id,numero_tr,nome_comum',cipa_termos_embargo:',ocorrencia_id,numero',cipa_autos_infracao:',ocorrencia_id,numero,descricao_infracao'};
    const resultados=await Promise.all(specs.map(async ([tabela,data,campo])=>{
      const linhas=[],passo=1000;
      for(let offset=0;;offset+=passo){
        const r=await db.from(tabela).select('id,'+data+','+campo+(extras[tabela]||'')).gte(data,ini).lte(data,fim)
          .order('id',{ascending:true}).range(offset,offset+passo-1);
        if(r.error)throw Error(tabela+': '+r.error.message);
        const lote=r.data||[];
        linhas.push(...lote);
        if(lote.length<passo)break;
        if(offset>200000)throw Error('Intervalo muito amplo; selecione um período menor.');
      }
      return linhas;
    }));
    return {fauna:resultados[0],embargos:resultados[1],autos:resultados[2]};
  }
  // Contrato estatístico reutilizável: mesma apuração no painel da unidade e no CPC.
  // Valores brutos; a formatação monetária ou de hectares pertence à interface.
  function indicadores(ocorrencias,registros){
    const r=registros||{};
    return {
      ocorrencias:(ocorrencias||[]).length,
      animais:soma(r.fauna,'quantidade'),
      areaEmbargadaHa:soma(r.embargos,'area_embargada_ha'),
      valorMultas:soma(r.autos,'valor_multa'),
      termosEmbargo:(r.embargos||[]).length,
      autosInfracao:(r.autos||[]).length
    };
  }
  function renderizar(d,dAnt,atual,anterior,hoje,pc){
    const k=indicadores(d,atual),kAnt=indicadores(dAnt,anterior);
    const animais=k.animais,animaisAnt=kAnt.animais;
    const area=k.areaEmbargadaHa,areaAnt=kAnt.areaEmbargadaHa;
    const multas=k.valorMultas,multasAnt=kAnt.valorMultas;
    $('total').textContent=k.ocorrencias;
    $('conducoes').textContent=numero(animais);
    $('tcosProduzidos').textContent=numero(area);
    $('veiculosRecuperadosKpi').textContent=dinheiro(multas);
    $('tcosSub').textContent=k.termosEmbargo+' termo(s) pela data do embargo';
    $('veiculosSub').textContent=k.autosInfracao+' auto(s) pela data da autuação';
    $('periodoComparativo').textContent='1º a '+hoje.getDate()+' de '+nomeMes(hoje).toLowerCase()+
      ' de '+hoje.getFullYear()+' × 1º a '+pc[1].getDate()+' de '+nomeMes(pc[1]).toLowerCase()+' de '+pc[1].getFullYear();
    $('comparativoMes').innerHTML=
      itemComparativo('Ocorrências',k.ocorrencias,kAnt.ocorrencias,'crime')+
      itemComparativo('Animais',animais,animaisAnt,'prod')+
      itemComparativo('Área embargada (ha)',area,areaAnt,'prod')+
      itemComparativo('Multas (R$)',multas,multasAnt,'prod');
    $('resumoInteligente').textContent='No período, '+k.ocorrencias+' ocorrência(s), '+numero(animais)+
      ' animal(is) registrado(s), '+numero(area)+' ha em termos de embargo e '+
      dinheiro(multas)+' em multas aplicadas. Área embargada não representa necessariamente área desmatada.';
  }
  function falha(erro){
    console.error('Indicadores da CIPA',erro);
    ['conducoes','tcosProduzidos','veiculosRecuperadosKpi'].forEach(id=>$(id).textContent='—');
    $('resumoInteligente').textContent='Não foi possível carregar os indicadores ambientais: '+(erro.message||erro);
  }
  window.CipaHome={preparar,consultar,indicadores,renderizar,falha};
})();

 }).call(undefined,sandbox,sandbox,undefined);
 // ---- cipg-home.js
 (function(window,globalThis,module){
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const rotulos={GUARDA_FIXA:'Guarda fixa',RONDA:'Ronda',REFORCO:'Reforço de guarda',APOIO_OPERACIONAL:'Apoio operacional',OUTRA:'Outra atividade'};
  const somar=(a,k)=>(a||[]).reduce((s,x)=>s+(Number(x[k])||0),0);
  const distintas=a=>new Set((a||[]).map(x=>String(x.instituicao||'').trim().toLocaleUpperCase('pt-BR')).filter(Boolean)).size;
  const numero=v=>Number(v||0).toLocaleString('pt-BR');
  const totalEfetivo=rows=>somar(rows,'efetivo_ordinario')+somar(rows,'efetivo_svi');
  const hospital=events=>(events||[]).filter(x=>x.tipo_evento==='ENTRADA DE PM NO HOSPITAL').length;
  const semAlteracao=(services,events)=>{
    const ids=new Set((events||[]).map(x=>x.servico_id));
    return (services||[]).filter(s=>s.situacao==='SEM ALTERACAO'&&!ids.has(s.id)).length;
  };
  async function lerEventos(db,servicos){
    const ids=[...new Set((servicos||[]).map(x=>x.id).filter(Boolean))],todos=[],passo=1000,maxPaginas=200;
    for(let i=0;i<ids.length;i+=150){
      const grupo=ids.slice(i,i+150);
      for(let pagina=0;pagina<maxPaginas;pagina++){
        const r=await db.from('cipg_eventos_guarda')
          .select('id,servico_id,tipo_evento,data_evento')
          .in('servico_id',grupo)
          .order('id',{ascending:true})
          .range(pagina*passo,(pagina+1)*passo-1);
        if(r.error)throw Error('Falha ao consultar os eventos do livro de serviço: '+r.error.message);
        const lote=r.data||[];
        todos.push(...lote);
        if(lote.length<passo)break;
        if(pagina===maxPaginas-1)throw Error('Muitos eventos no período; selecione um intervalo menor.');
      }
    }
    return todos;
  }
  function preparar(){
    document.body.classList.add('modo-cipg');
    const linkDashboard=document.querySelector('a[href^="dashboard.html"]');
    if(linkDashboard)linkDashboard.href='dashboard.html?v=20261009-cipg-banner1';
    $('heroTitulo').textContent='Panorama Estatístico da CIPG';
    $('heroEyebrow').innerHTML='<i class="pulse"></i> Estatística de Guarda · CIPG';
    const cards=[['total','Relatórios de serviço','shield-check'],
      ['conducoes','Entradas de PM no hospital','heart-pulse'],
      ['tcosProduzidos','Serviços sem alteração','clipboard-check'],
      ['veiculosRecuperadosKpi','Efetivo empregado','users']];
    cards.forEach(([id,nome])=>{
      const card=$(id)?.closest('.kpi');
      if(card)card.querySelector('label').textContent=nome;
    });
    $('totalSub').textContent='inclusive relatórios sem alteração (S/A)';
    $('conducoesSub').textContent='entradas registradas no livro de serviço';
    $('tcosSub').textContent='relatórios identificados como S/A';
    $('veiculosSub').textContent='ordinário + SVI (postos/serviços, não PMs únicos)';
    $('topOcorrenciasDescricao').textContent='Acontecimentos registrados pela CIPG';
    $('topOcorrenciasTitulo').textContent='Top 5 eventos do livro de serviço';
    $('topBairrosTitulo').textContent='Postos com mais relatórios';
    $('topBairrosDescricao').textContent='Serviços registrados por posto no mês';
  }
  async function consultar(db,inicio,fim){
    const rows=[],limite=1000;
    for(let pagina=0;;pagina++){
      const r=await db.from('cipg_servicos_guarda')
       .select('id,unidade_id,data_servico,instituicao,posto_codigo,tipo_local,modalidade,situacao,efetivo_ordinario,efetivo_svi,rondas_realizadas,intercorrencias,documento_referencia,numero_sei')
       .gte('data_servico',inicio).lte('data_servico',fim).order('id',{ascending:true})
       .range(pagina*limite,(pagina+1)*limite-1);
      if(r.error)throw Error('Falha ao consultar serviços da CIPG: '+r.error.message);
      rows.push(...(r.data||[]));
      if((r.data||[]).length<limite)break;
      if(pagina>=200)throw Error('Intervalo muito amplo. Selecione um período menor.');
    }
    const eventos=await lerEventos(db,rows);
    return {servicos:rows,eventos};
  }
  // Contrato estatístico reutilizável no CPC, sem confundir eventos e serviços com BOs.
  function indicadores(registros){
    const r=registros||{},a=r.servicos||[],eventos=r.eventos||[];
    return {
      relatoriosServico:a.length,
      entradasPmHospital:hospital(eventos),
      servicosSemAlteracao:semAlteracao(a,eventos),
      empregosEfetivo:totalEfetivo(a),
      instituicoesAtendidas:distintas(a)
    };
  }
  function renderizar(atual,anterior,hoje,pc){
    const k=indicadores(atual),kAnt=indicadores(anterior);
    $('total').textContent=numero(k.relatoriosServico);
    $('conducoes').textContent=numero(k.entradasPmHospital);
    $('tcosProduzidos').textContent=numero(k.servicosSemAlteracao);
    $('veiculosRecuperadosKpi').textContent=numero(k.empregosEfetivo);
    $('periodoComparativo').textContent='1º a '+hoje.getDate()+' de '+nomeMes(hoje).toLowerCase()+' de '+hoje.getFullYear()+' × 1º a '+pc[1].getDate()+' de '+nomeMes(pc[1]).toLowerCase()+' de '+pc[1].getFullYear();
    if(typeof itemComparativo==='function'){
      $('comparativoMes').innerHTML=
        itemComparativo('Relatórios de serviço',k.relatoriosServico,kAnt.relatoriosServico,'prod')+
        itemComparativo('Entradas hospitalares',k.entradasPmHospital,kAnt.entradasPmHospital,'prod')+
        itemComparativo('Sem alteração (S/A)',k.servicosSemAlteracao,kAnt.servicosSemAlteracao,'prod')+
        itemComparativo('Efetivo empregado',k.empregosEfetivo,kAnt.empregosEfetivo,'prod');
    }
    $('resumoInteligente').textContent='No mês: '+numero(k.relatoriosServico)+' relatório(s) de serviço, '+
      numero(k.entradasPmHospital)+' entrada(s) hospitalar(es) de PM registrada(s), '+
      numero(k.servicosSemAlteracao)+' serviço(s) sem alteração, '+
      numero(k.empregosEfetivo)+' empregos de efetivo (ordinário + SVI) e '+
      numero(k.instituicoesAtendidas)+' instituição(ões) atendida(s). '+
      'Eventos do livro de serviço não são somados às ocorrências policiais do CPC.';
  }
  function falha(err){
    console.error('Falha na visão CIPG',err);
    for(const id of ['total','conducoes','tcosProduzidos','veiculosRecuperadosKpi'])$(id).textContent='—';
    $('resumoInteligente').textContent='Falha ao consultar os serviços de guarda: '+(err?.message||err);
  }
  window.CipgHome={preparar,consultar,indicadores,renderizar,falha,rotulos};
})();

 }).call(undefined,sandbox,sandbox,undefined);
 // ---- cpc-indicadores-dashboard.js
 (function(window,globalThis,module){
/* Indicadores específicos da Central Executiva do CPC.
 * Somente leitura; respeita RLS e não mistura serviços com BOs.
 * Os filtros de natureza/território das ocorrências não alteram estatísticas
 * especializadas que não possuem essas dimensões.
 */
(function(global){
  'use strict';
  let versao=0;
  const trilhasIndicadores=new Map();
  const $=id=>document.getElementById(id);
  const numero=val=>Number(val||0).toLocaleString('pt-BR');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nome=v=>String(v||'').replace(/^(\d+)BPM$/i,(_,n)=>n+'º BPM');
  function idsDescendentes(id,unidades){
    const encontrados=new Set(),fila=[String(id)];
    while(fila.length){
      const x=fila.shift();
      if(encontrados.has(x))continue;
      encontrados.add(x);
      unidades.filter(u=>String(u.parent_id||'')===x).forEach(u=>fila.push(String(u.id)));
    }
    return encontrados;
  }
  async function listar(db,tabela,campos,campoData,inicio,fim){
    const tudo=[],passo=1000;
    for(let pagina=0;pagina<200;pagina++){
      const r=await db.from(tabela).select(campos)
        .gte(campoData,inicio).lte(campoData,fim)
        .order('id',{ascending:true}).range(pagina*passo,(pagina+1)*passo-1);
      if(r.error)throw r.error;
      const lote=r.data||[];tudo.push(...lote);
      if(lote.length<passo)return tudo;
    }
    throw Error('Muitos registros para o intervalo; selecione um período menor.');
  }
  async function consultar(db,tipo,ini,fim){
    if(tipo==='CIPA')return global.CipaHome.consultar(db,ini,fim);
    if(tipo==='CIPG')return global.CipgHome.consultar(db,ini,fim);
    const specs={
      GIRO:['giro_abordagens','id,unidade_id,registrado_em,quantidade_pessoas,tipo_abordagem,bairro','registrado_em'],
      CAVALARIA:['cavalaria_servicos_produtividade','id,unidade_id,data_servico,tipo_policiamento,contexto_atividade,abordagens_pessoas,numero_documento,localidade,bairro','data_servico'],
      CIPTUR:['ciptur_autos_infracao','id,unidade_id,data_infracao,houve_remocao,tipo_veiculo_removido,codigo_infracao','data_infracao']
    };
    const s=specs[tipo];
    if(!s)throw Error('Fonte desconhecida');
    const a=tipo==='GIRO'?ini+'T00:00:00-04:00':ini;
    const b=tipo==='GIRO'?fim+'T23:59:59.999-04:00':fim;
    return listar(db,s[0],s[1],s[2],a,b);
  }
  // Série temporal independente por tipo de produtividade; não soma medidas distintas.
  function serieEspecializada(tipo,fonte,inicio,fim){
    if(!fonte||fonte.status!=='ok')return null;
    const spec={
      CIPA:{rows:fonte.data?.fauna||[],data:'data_registro',rotulo:'Animais registrados',quantidade:'quantidade'},
      CIPG:{rows:fonte.data?.servicos||[],data:'data_servico',rotulo:'Serviços prestados'},
      GIRO:{rows:fonte.data||[],data:'registrado_em',rotulo:'Abordagens'},
      CAVALARIA:{rows:fonte.data||[],data:'data_servico',rotulo:'Serviços realizados'},
      CIPTUR:{rows:fonte.data||[],data:'data_infracao',rotulo:'Autos de infração'}
    }[tipo];
    if(!spec)return null;
    const inicioData=new Date(inicio+'T12:00:00Z'),fimData=new Date(fim+'T12:00:00Z');
    if(Number.isNaN(inicioData.getTime())||Number.isNaN(fimData.getTime())||fimData<inicioData)return null;
    const dias=Math.round((fimData-inicioData)/86400000)+1,porMes=dias>45;
    const counts=new Map();
    const chaveData=valor=>{
      if(!valor)return null;
      if(tipo==='GIRO'){
        const d=new Date(valor);
        if(Number.isNaN(d.getTime()))return null;
        return new Date(d.getTime()-4*3600000).toISOString().slice(0,10);
      }
      return String(valor).slice(0,10);
    };
    (spec.rows||[]).forEach(item=>{
      const dia=chaveData(item[spec.data]);
      if(!dia||dia<inicio||dia>fim)return;
      const chave=porMes?dia.slice(0,7):dia;
      counts.set(chave,(counts.get(chave)||0)+(spec.quantidade?(Number(item[spec.quantidade])||0):1));
    });
    const series=[];
    if(!porMes){
      for(let d=new Date(inicioData);d<=fimData;d.setUTCDate(d.getUTCDate()+1)){
        const dia=d.toISOString().slice(0,10);
        series.push({data:dia,valor:counts.get(dia)||0});
      }
    }else{
      const primeiro=new Date(Date.UTC(inicioData.getUTCFullYear(),inicioData.getUTCMonth(),1));
      for(let d=primeiro;d<=fimData;d.setUTCMonth(d.getUTCMonth()+1)){
        const mes=d.toISOString().slice(0,7);
        series.push({data:mes,valor:counts.get(mes)||0});
      }
    }
    return {rotulo:spec.rotulo,agrupamento:porMes?'mês':'dia',series};
  }
  function desenharSerie(serie,sigla,linhas){
    const fontes={CIPA:'cipa_fauna',CIPG:'cipg_servicos_guarda',GIRO:'giro_abordagens',CAVALARIA:'cavalaria_servicos_produtividade',CIPTUR:'ciptur_autos_infracao'};
    const registros=(linhas||[]).filter(x=>x.origem_tabela===fontes[sigla]);
    if(!serie)return '';
    const max=Math.max(1,...serie.series.map(p=>p.valor));
    const total=serie.series.reduce((a,p)=>a+p.valor,0);
    return '<div class="cpcMiniSerie"><strong>'+esc(serie.rotulo)+' — evolução por '+serie.agrupamento+'</strong>'+
      '<div class="cpcMiniBars" role="group" aria-label="'+esc(serie.rotulo+': '+total+' no período')+'">'+
      serie.series.map((p,i)=>{
        const k=sigla+'|SERIE|'+p.data,rotulo=serie.rotulo+' · '+p.data;
        const rows=registros.filter(x=>String(x.data).startsWith(p.data)).map(x=>({...x,quantidade:sigla==='CIPA'?x.quantidade:1,unidade:sigla==='CIPA'?x.unidade:'',indicadores:[rotulo]})).filter(x=>Number(x.quantidade)!==0);
        trilhasIndicadores.set(k,{valor:p.valor,linhas:rows,titulo:rotulo});
        return '<button type="button" class="cpcMiniBar" data-abrir-serie="'+esc(k)+'" style="height:'+Math.max(4,Math.round(p.valor/max*100))+'%" title="'+esc(p.data+' · '+numero(p.valor))+'" aria-label="'+esc('Consultar '+rotulo+': '+numero(p.valor))+'"></button>';
      }).join('')+
      '</div><small>'+numero(total)+' no período · clique na barra para consultar sua origem</small></div>';
  }
  // O registro completo fica disponível em um painel separado, não dentro do cartão.
  function renderizarTrilha(sigla,linhas,inicio,fim,parcial){
    global.CpcDetalhamentoOrigem.registrar(sigla,linhas,parcial,inicio,fim);
    return '<button type="button" class="cpcOrigemAbrir" data-abrir-origem="'+esc(sigla)+'"'+
      ' aria-label="Conferir '+linhas.length+' registros de origem de '+esc(nome(sigla))+'">'+
      'Conferir registros de origem <span class="cpcOrigemContagem">'+linhas.length+'</span>'+
      ' <span aria-hidden="true">↗</span></button>';
  }
  function trilhaIndicador(rotulo,sigla,ocorrencias,tcos,extras,linhas){
    const num=v=>Number(v)||0;
    const o=(ocorrencias||[]).filter(x=>x.cavalaria_classe_registro!=='ATIVIDADE');
    const porId=new Map((linhas||[]).map(x=>[x.origem_tabela+'|'+x.registro_id,x]));
    const bo=(rows,medida)=>rows.map(x=>{
      const l=porId.get('ocorrencias|'+x.id);
      return l?{...l,quantidade:medida(x),unidade:'',indicadores:[rotulo]}:null;
    }).filter(x=>x&&x.quantidade!==0);
    if(rotulo==='Ocorrências')return bo(o,()=>1);
    if(rotulo==='Conduções')return bo(o,x=>num(x.conducoes_operacionais));
    if(rotulo==='Veículos recuperados')return bo(o,x=>num(x.veiculos_recuperados));
    if(sigla==='CAVALARIA'){
      const classes={
        'Atividades documentadas':x=>x.cavalaria_classe_registro==='ATIVIDADE',
        'BOs policiais classificados':x=>x.cavalaria_classe_registro==='OCORRENCIA',
        'Policiamento montado':x=>x.cavalaria_classe_registro==='ATIVIDADE'&&x.cavalaria_tipo_atividade==='POLICIAMENTO_MONTADO',
        'Visitas educativas escolares':x=>x.cavalaria_classe_registro==='ATIVIDADE'&&x.cavalaria_tipo_atividade==='VISITA_EDUCATIVA_ESCOLAR'
      };
      if(classes[rotulo])return bo((ocorrencias||[]).filter(classes[rotulo]),()=>1);
    }
    const contagem=new Set(['TCOs','Abordagens','Relatórios de serviço','Entradas de PM no hospital','Serviços sem alteração','Autos de infração','Autos com remoção']);
    return (linhas||[]).filter(x=>(x.indicadores||[]).includes(rotulo)).map(x=>({...x,quantidade:contagem.has(rotulo)?1:x.quantidade,unidade:contagem.has(rotulo)?'':x.unidade,indicadores:[rotulo]})).filter(x=>num(x.quantidade)!==0);
  }
  function renderizarPainel(unidades,home,extras,unidadeSelecionada,inicio,fim){
    const destino=$('cpcIndicadoresEspecificos');
    if(!destino)return;
    const cpc=unidades.find(u=>String(u.sigla).toUpperCase()==='CPC');
    const selecionada=unidades.find(u=>String(u.id)===String(unidadeSelecionada));
    // A hierarquia BOPE inclui companhias operacionais que guardam BOs
    // com unidade_id=BOPE e subunidade_operacional_id específico.
    // Mostrar cada unidade em um cartão próprio; os cartões são recortes
    // dos mesmos BOs e não somas adicionais ao BOPE/CPC.
    const bope=unidades.find(u=>String(u.sigla||'').toUpperCase()==='BOPE');
    const subunidadesBope=bope?unidades.filter(u=>String(u.parent_id)===String(bope.id)&&String(u.tipo||'').toUpperCase()==='SUBUNIDADE')
      .sort((a,b)=>String(a.sigla).localeCompare(String(b.sigla),'pt-BR')):[];
    const principais=unidades.filter(u=>String(u.parent_id)===String(cpc?.id));
    const visiveis=selecionada
      ? (String(selecionada.id)===String(bope?.id)?[selecionada,...subunidadesBope]:[selecionada])
      : principais.flatMap(u=>String(u.id)===String(bope?.id)?[u,...subunidadesBope]:[u]);
    const occ=home?.ocorrencias||[],tcos=home?.tcos||[];
    trilhasIndicadores.clear();
    if(!visiveis.length){destino.innerHTML='<p class="empty">Nenhuma unidade disponível para este filtro.</p>';return}
    destino.innerHTML=visiveis.map(u=>{
      const ids=idsDescendentes(u.id,unidades),filtrar=rows=>(rows||[]).filter(x=>ids.has(String(x.unidade_id||''))||ids.has(String(x.subunidade_operacional_id||'')));
      const sigla=String(u.sigla||'').toUpperCase();
      let extra=extras[sigla]||{status:'carregando'};
      if(extra.status==='ok'&&Array.isArray(extra.data)){
        extra={status:'ok',data:filtrar(extra.data)};
      }else if(extra.status==='ok'&&sigla==='CIPG'&&extra.data?.servicos){
        const servicos=filtrar(extra.data.servicos);
        const servicosIds=new Set(servicos.map(x=>String(x.id)));
        extra={status:'ok',data:{servicos,eventos:(extra.data.eventos||[]).filter(x=>servicosIds.has(String(x.servico_id)))}};
      }
      const linhasOcorrencias=filtrar(occ),linhasTcos=filtrar(tcos);
      const cards=global.EstatisticaIndicadores.cards(sigla,linhasOcorrencias,linhasTcos,extra);
      const err=extra.status==='erro'&&['CIPA','CIPG','GIRO','CAVALARIA','CIPTUR'].includes(sigla);
      const linhas=global.CpcRastreabilidade.registros(sigla,linhasOcorrencias,linhasTcos,extra.status==='ok'?extra.data:null);
      for(const k of cards)trilhasIndicadores.set(sigla+'|'+k.rotulo,{valor:k.valor,linhas:trilhaIndicador(k.rotulo,sigla,linhasOcorrencias,linhasTcos,extra.data,linhas)});
      const subBope=String(u.parent_id||'')===String(bope?.id)&&String(u.tipo||'').toUpperCase()==='SUBUNIDADE';
      return '<article class="cpcSpecialCard"><h3>'+esc((subBope?'BOPE / ':'')+nome(sigla))+'</h3><p>'+esc(u.nome||'')+(subBope?' · Subunidade operacional':'')+'</p><div class="cpcSpecialValues">'+
        cards.map(k=>'<button type="button" class="cpcIndicadorAbrir" data-abrir-indicador="'+esc(k.rotulo)+'" data-unidade-indicador="'+esc(sigla)+'" title="'+esc((k.fonte||'')+' · Abrir registros relacionados, somente leitura')+'" aria-label="Conferir registros relacionados a '+esc(k.rotulo)+' de '+esc(nome(sigla))+'"'+(k.valor==null?' disabled':'')+'><strong>'+esc(global.EstatisticaIndicadores.formatar(k))+'</strong><span>'+esc(k.rotulo)+'</span></button>').join('')+
        '</div>'+desenharSerie(serieEspecializada(sigla,extra,inicio,fim),sigla,linhas)+
        (err?'<small class="cpcSpecialWarning">Dados especializados indisponíveis. Consulte a unidade/permissões.</small>':'')+
        renderizarTrilha(sigla,linhas,inicio,fim,err)+'</article>';
    }).join('');
    destino.querySelectorAll('[data-abrir-indicador]').forEach(botao=>{
      botao.addEventListener('click',()=>{
        const sigla=botao.dataset.unidadeIndicador,rotulo=botao.dataset.abrirIndicador;
        const trilha=trilhasIndicadores.get(sigla+'|'+rotulo);
        if(trilha&&global.CpcIndicadoresOrigem)global.CpcIndicadoresOrigem.abrir({titulo:rotulo+' · '+nome(sigla),linhas:trilha.linhas},trilha.valor);
        else global.CpcDetalhamentoOrigem.abrir(sigla,rotulo);
      });
    });
    destino.querySelectorAll('[data-abrir-serie]').forEach(botao=>{
      botao.addEventListener('click',()=>{
        const trilha=trilhasIndicadores.get(botao.dataset.abrirSerie);
        if(trilha)global.CpcIndicadoresOrigem?.abrir({titulo:trilha.titulo,linhas:trilha.linhas},trilha.valor);
      });
    });
    destino.querySelectorAll('[data-abrir-origem]').forEach(botao=>{
      botao.addEventListener('click',()=>global.CpcDetalhamentoOrigem.abrir(botao.dataset.abrirOrigem));
    });
  }
  function falhaEscopo(destino,nota,args,erro){
    const mensagem=String(erro?.message||erro||'');
    const codigo=String(erro?.code||'').slice(0,24);
    const timeout=/timeout|time.?out|57014/i.test(mensagem+' '+codigo);
    const naoAutorizado=/acesso restrito|sem autoriza|não autorizado/i.test(mensagem);
    const descricao=timeout
      ?'A consulta do escopo estatístico do CPC excedeu o tempo limite.'
      :naoAutorizado
        ?'O perfil atual não possui autorização para consultar os indicadores por unidade.'
        :'Não foi possível consultar o escopo estatístico do CPC.';
    destino.innerHTML='<p class="empty" role="alert">'+esc(descricao)+
      (codigo?' (código '+esc(codigo)+')':'')+
      ' Os indicadores por unidade não foram carregados para o período solicitado.</p>';
    if(nota)nota.textContent='Período solicitado: '+args.data_inicio+' a '+args.data_fim+
      '. Consulta especializada não concluída. Nenhum resultado de outro período foi reutilizado.';
    console.error('Falha no escopo estatístico CPC:',erro);
  }
  async function carregar(db,args,unidades){
    const estaVersao=++versao;
    const destino=$('cpcIndicadoresEspecificos');
    if(!destino)return;
    const nota=$('cpcIndicadoresNota');
    if(nota)nota.textContent='Período solicitado: '+args.data_inicio+' a '+args.data_fim+
      '. Consultando indicadores específicos por unidade...';
    global.CpcDetalhamentoOrigem.reiniciar();
    destino.innerHTML='<p class="empty">Consultando indicadores por unidade...</p>';
    const especializadas=['CIPA','CIPG','GIRO','CAVALARIA','CIPTUR'];
    const homePromise=db.rpc('obter_home_cpc_territorial',{data_inicio:args.data_inicio,data_fim:args.data_fim});
    const pedidos=especializadas.map(async tipo=>{
      try{return {tipo,status:'ok',data:await consultar(db,tipo,args.data_inicio,args.data_fim)}}
      catch(e){console.error('Indicador executivo CPC '+tipo,e);return {tipo,status:'erro'}}
    });
    let home,resultados;
    try{
      [home, ...resultados]=await Promise.all([homePromise,...pedidos]);
    }catch(e){
      if(estaVersao===versao)falhaEscopo(destino,nota,args,e);
      return;
    }
    if(estaVersao!==versao)return;
    if(home?.error||!home?.data?.autorizado){
      falhaEscopo(destino,nota,args,home?.error||home?.data?.erro||'Resposta sem autorização.');
      return;
    }
    const extras={};
    resultados.forEach(x=>{extras[x.tipo]=x});
    renderizarPainel(unidades,home.data,extras,args.p_unidade_id,args.data_inicio,args.data_fim);
    if(nota)nota.textContent='Período: '+args.data_inicio+' a '+args.data_fim+'. Valores de serviços, abordagens e fiscalizações utilizam suas próprias datas e fontes, sem serem somados às ocorrências. Filtros de natureza, turno, companhia e área das ocorrências não se aplicam automaticamente aos registros especializados.';
  }
  global.CpcIndicadoresDashboard=Object.freeze({carregar,serieEspecializada,renderizarPainel,trilhaIndicador});
})(window);

 }).call(undefined,sandbox,sandbox,undefined);
 // ---- dashboard.html (auxiliares)
 const helpers=(function(){
  const num=v=>Number(v)||0,norm=v=>(v||'NÃO INFORMADO').toString().trim();
  const SieNaturezasEstatisticas=sandbox.SieNaturezasEstatisticas;void SieNaturezasEstatisticas;
  const faixas=["0–11 anos","12–14 anos","15–17 anos","18–24 anos","25–39 anos","40+ anos","Idade não informada"];
  function ehNaoInformado(v){let k=String(v??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();return !k||['NI','N/I','N','NA','NAO INFORMADO','NÃO INFORMADO'].includes(k)}
  function dadosPessoaInformados(n,s,i){return [n,s,i].some(v=>!ehNaoInformado(v))}
  function chaveOcorrencia(v){return norm(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
  function normalizarBairro(v){let k=chaveOcorrencia(v),m={'AIRTON ROCHA':'DR AIRTON ROCHA','DOUTOR AIRTON ROCHA':'DR AIRTON ROCHA','DR AIRTON ROCHA':'DR AIRTON ROCHA','DOUTOR SILVIO BOTELHO':'DR SILVIO BOTELHO','SILVIO BOTELHO':'DR SILVIO BOTELHO','DR SILVIO BOTELHO':'DR SILVIO BOTELHO','DOUTOR SILVIO LEITE':'DR SILVIO LEITE','SILVIO LEITE':'DR SILVIO LEITE','DR SILVIO LEITE':'DR SILVIO LEITE','GOVERNADOR AQUILINO MOTA DUARTE':'GOV AQUILINO MOTA DUARTE','GOV AQUILINO MOTA DUARTE':'GOV AQUILINO MOTA DUARTE','JARDIM EQUATORIAL':'EQUATORIAL','PROFESSORA ARACELI SOUTO MAIOR':'ARACELI','PSICULTURA':'PISCICULTURA'};return m[k]||norm(v)}
  function rank(a,c,limit=999){let m={};a.forEach(x=>{let bruto=typeof c==='function'?c(x):x[c];if(ehNaoInformado(bruto))return;let k=String(bruto).trim();m[k]=(m[k]||0)+1});return Object.entries(m).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,limit)}
  function listaPessoas(a,prefix){
  let chave=prefix==='vitima'?'vitimas':'infratores',lista=[];
  a.forEach(o=>{
    let n=o[prefix+'_nacionalidade'],sx=o[prefix+'_sexo'],idade=o[prefix+'_idade'];
    // Preserva a referência ao BO já filtrado para que cada número possa abrir
    // as ocorrências corretas sem consultar outra unidade ou expor dados pessoais.
    if(prefix==='vitima'&&o.vitima_tipo==='ESTADO_RORAIMA')
      lista.push({tipo:'ESTADO_RORAIMA',nacionalidade:null,sexo:null,idade:null,_ocorrencia:o});
    else if(dadosPessoaInformados(n,sx,idade))
      lista.push({tipo:'PESSOA_FISICA',nacionalidade:n,sexo:sx,idade,_ocorrencia:o});
    let texto=String(o.observacao_final||''),marca='[[PESSOAS_ENVOLVIDAS]]',pos=texto.indexOf(marca);
    if(pos>=0)try{
      let dados=JSON.parse(texto.slice(pos+marca.length));
      (dados[chave]||[]).filter(p=>p.tipo==='ESTADO_RORAIMA'||dadosPessoaInformados(p.nacionalidade,p.sexo,p.idade))
        .forEach(p=>lista.push({...p,_ocorrencia:o}));
    }catch(_){}
  });
  return lista;
}
  function faixa(v){
    if(v===null||v===undefined||String(v).trim()==="")return 6;
    const idade=Number(v);
    if(!Number.isInteger(idade)||idade<0||idade>120)return 6;
    return idade<=11?0:idade<=14?1:idade<=17?2:idade<=24?3:idade<=39?4:5;
  }
  return {num,norm,faixas,ehNaoInformado,dadosPessoaInformados,chaveOcorrencia,normalizarBairro,rank,listaPessoas,faixa};
 })();
 // ---- relatorio.html (auxiliares do relatório padrão)
 const relatorio=(function(){
  const N=v=>Number(v)||0,S=v=>(v??'').toString().trim();void N;
  const SieNaturezasEstatisticas=sandbox.SieNaturezasEstatisticas;void SieNaturezasEstatisticas;
  function ehNaoInformadoRel(v){let z=S(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();return !z||['NI','N/I','N','NA','NAO INFORMADO','NÃO INFORMADO'].includes(z)}
  function rank(a,k,max=999){let m={};a.forEach(x=>{let bruto=typeof k==='function'?k(x):x[k];if(ehNaoInformadoRel(bruto))return;let z=S(bruto);m[z]=(m[z]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,max)}
  function chaveEstatisticaRel(v){return S(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[—–-]+/g,' ').replace(/[^A-Z0-9ºª ]+/g,' ').replace(/\s+/g,' ').trim()}
  function normalizarNacionalidadeRel(v){
  if(ehNaoInformadoRel(v))return 'NÃO INFORMADA';
  const original=S(v),k=chaveEstatisticaRel(original);
  if(/^(BR|BRA)( |$)/.test(k)||k.includes('BRASIL'))return 'BR — BRASILEIRA';
  if(/^(VE|VEN)( |$)/.test(k)||k.includes('VENEZUEL'))return 'VE — VENEZUELANA';
  if(/^(GY|GUI)( |$)/.test(k)||k.includes('GUYANA')||k.includes('GUIANA'))return 'GY — GUIANENSE';
  if(/^(SR)( |$)/.test(k)||k.includes('SURINAME'))return 'SR — SURINAME';
  if(/^(CU)( |$)/.test(k)||k.includes('CUBA'))return 'CU — CUBANA';
  return original.toUpperCase();
}
  function normalizarSexoRel(v){
  if(ehNaoInformadoRel(v))return 'NÃO INFORMADO';
  const k=chaveEstatisticaRel(v);
  if(['M','MASC','MASCULINO','HOMEM'].includes(k))return 'M';
  if(['F','FEM','FEMININO','MULHER'].includes(k))return 'F';
  if(['O','OUTRO','OUTROS'].includes(k))return 'OUTRO';
  return S(v).toUpperCase();
}
  function naturezasOcorrenciaRel(o){return SieNaturezasEstatisticas.nomes(o)}
  function rankNaturezasRel(registros,limit=999){return SieNaturezasEstatisticas.rank(registros,limit)}
  function ehMariaDaPenhaRel(o){return naturezasOcorrenciaRel(o).includes('MARIA DA PENHA / VIOLÊNCIA DOMÉSTICA')}
  function chaveComandanteRel(v){return chaveEstatisticaRel(v).replace(/\bPM\b/g,' ').replace(/\b([123])º?\s*SGT\b/g,'$1 SGT').replace(/\bSARGENTO\b/g,'SGT').replace(/\bCABO\b/g,'CB').replace(/\bSOLDADO\b/g,'SD').replace(/\s+/g,' ').trim()}
  function rotuloComandanteRel(v){return S(v).replace(/\s+/g,' ').trim().toUpperCase().replace(/\bSARGENTO\b/g,'SGT').replace(/\bCABO\b/g,'CB').replace(/\bSOLDADO\b/g,'SD')}
  function comandantesAgrupadosRel(registros){
  const m=new Map();
  (registros||[]).forEach(o=>{if(ehNaoInformadoRel(o.comandante))return;const chave=chaveComandanteRel(o.comandante);if(!chave)return;let item=m.get(chave);if(!item){item={nome:rotuloComandanteRel(o.comandante),registros:[],rotulos:{}};m.set(chave,item)}item.registros.push(o);const r=rotuloComandanteRel(o.comandante);item.rotulos[r]=(item.rotulos[r]||0)+1});
  return[...m.values()].map(x=>{x.nome=Object.entries(x.rotulos).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR'))[0]?.[0]||x.nome;return x}).sort((a,b)=>b.registros.length-a.registros.length||a.nome.localeCompare(b.nome,'pt-BR'));
}
  function docsComTco(registros,tcos){let m=Object.fromEntries(rank(registros,'tipo_registro'));m.TCO=(m.TCO||0)+tcos.length;return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}
  function pessoaRelTemDado(p){return p?.tipo==='ESTADO_RORAIMA'||[p?.nacionalidade,p?.sexo,p?.idade].some(v=>!ehNaoInformadoRel(v))}
  function pessoasRelatorio(d,prefix){
  const chave=prefix==='vitima'?'vitimas':'infratores',lista=[];
  d.forEach(x=>{
    const principal={tipo:prefix==='vitima'?x.vitima_tipo:'PESSOA_FISICA',nacionalidade:x[prefix+'_nacionalidade'],sexo:x[prefix+'_sexo'],idade:x[prefix+'_idade']};
    if(pessoaRelTemDado(principal))lista.push(principal);
    const texto=String(x.observacao_final||''),marca='[[PESSOAS_ENVOLVIDAS]]',pos=texto.indexOf(marca);
    if(pos>=0)try{const dados=JSON.parse(texto.slice(pos+marca.length));lista.push(...(dados[chave]||[]).filter(pessoaRelTemDado))}catch(_){}
  });return lista;
}
  return {N,S,ehNaoInformadoRel,rank,chaveEstatisticaRel,normalizarNacionalidadeRel,normalizarSexoRel,naturezasOcorrenciaRel,rankNaturezasRel,ehMariaDaPenhaRel,chaveComandanteRel,rotuloComandanteRel,comandantesAgrupadosRel,docsComTco,pessoaRelTemDado,pessoasRelatorio};
 })();
 return Object.freeze({
  naturezas:sandbox.SieNaturezasEstatisticas,
  indicadores:sandbox.EstatisticaIndicadores,
  cipa:sandbox.CipaHome,
  cipg:sandbox.CipgHome,
  cpc:sandbox.CpcIndicadoresDashboard,
  dashboard:Object.freeze(helpers),
  relatorio:Object.freeze(relatorio)
 });
}
