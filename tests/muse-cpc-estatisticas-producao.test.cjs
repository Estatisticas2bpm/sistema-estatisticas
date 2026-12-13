'use strict';
// Conector Muse de produção: conciliação com o código real dos dashboards,
// autenticação permanente, protocolo MCP e bloqueios de escrita.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');

const raiz=path.resolve(__dirname,'..');
const dir=path.join(raiz,'supabase','functions','muse-cpc-estatisticas');
const ler=f=>fs.readFileSync(path.join(raiz,f),'utf8').replace(/\r\n/g,'\n');

// ---------- dados sintéticos (sem dados reais)
const U=(id,sigla,parent_id,tipo='UNIDADE')=>({id,sigla,nome:'Unidade '+sigla,parent_id,tipo});
const unidades=[U('u-cpc','CPC',null),U('u-1','1BPM','u-cpc'),U('u-2','2BPM','u-cpc'),U('u-bope','BOPE','u-cpc'),U('u-ft','FORCA_TATICA','u-bope','SUBUNIDADE'),
  U('u-choque','CHOQUE','u-bope','SUBUNIDADE'),U('u-cipa','CIPA','u-cpc'),U('u-cipg','CIPG','u-cpc'),U('u-giro','GIRO','u-cpc'),U('u-cav','CAVALARIA','u-cpc'),U('u-ciptur','CIPTUR','u-cpc'),
  U('u-2cia','2CIA','u-2','SUBUNIDADE')];
const pessoas=JSON.stringify({vitimas:[{tipo:'PESSOA_FISICA',sexo:'F',nacionalidade:'BR',idade:16}],infratores:[{tipo:'PESSOA_FISICA',sexo:'M',nacionalidade:'VE',idade:30}]});
const occ=[];
const nat=['ROUBO','FURTO','157 - ROUBO (ART. 157)','VIOLÊNCIA DOMÉSTICA','HOMICÍDIO QUALIFICADO','TENTATIVA DE HOMICÍDIO','NI'];
const bairros=['SILVIO BOTELHO','Dr Silvio Botelho','CENTRO','JARDIM EQUATORIAL','NI',''];
const uns=['u-1','u-2','u-2cia','u-bope','u-cipa','u-cav','u-giro','u-ciptur','u-cipg'];
for(let i=0;i<90;i++){
  const u=uns[i%uns.length];
  occ.push({id:'o'+i,numero_bo:'BO-'+String(1000+i),endereco_formatado:'RUA '+(i%7)+', '+i,endereco:'RUA '+(i%7),latitude:i%5?'2.8'+i:null,longitude:i%5?-60.67:null,comandante:['SGT PM TESTE ','SGT TESTE ','3º SGT PM TESTE '][i%3]+(i%2),vtr:['VTR-'+(100+i%4),String(100+i%4),(100+i%4)+'-AB'][i%3],data_ocorrencia:'2026-0'+(1+i%3)+'-'+String(1+i%28).padStart(2,'0'),hora_inicial:String(i%24).padStart(2,'0')+':10:00',turno:['MANHÃ','TARDE','NOITE','MADRUGADA',null][i%5],
    tipo_registro:i%4?'BO':'ROP',status_atendimento:'ATENDIDA',ocorrencia:nat[i%nat.length],crime:'',naturezas_itens:i%6===0?[{nome:'FURTO'},{nome:'DANO'}]:[],
    bairro:bairros[i%bairros.length],territorio_bairro:i%3?'CENTRO':null,aisc:'AISC '+(i%3),sisc:'S'+(i%2),setor:null,companhia:null,municipio:'BOA VISTA',
    unidade_id:u==='u-2cia'?'u-2':u,unidade_sigla:'X',subunidade_operacional_id:u==='u-bope'?(i%2?'u-ft':'u-choque'):(u==='u-2cia'?'u-2cia':null),subunidade_operacional_sigla:u==='u-bope'?(i%2?'FORCA_TATICA':'CHOQUE'):null,
    unidade_territorial_sigla:'2BPM',numero_prisoes:i%3,numero_conduzidos:i%4,conducoes_operacionais:(i%3)+(i%2),orientacoes:i%2,foragidos:i%7===0?1:0,veiculos_restricao:0,veiculos_recuperados:i%5===0?2:0,
    quantidade_armas:i%9===0?1:0,quantidade_arma_branca:0,quantidade_municoes:i%9===0?'12':0,quantidade_autos_infracao:0,entorpecentes:i%4===0?'SIM':'NÃO',
    vitima_tipo:i%10===0?'ESTADO_RORAIMA':'PESSOA_FISICA',vitima_nacionalidade:i%2?'BR':'NI',vitima_sexo:i%2?'F':'NI',vitima_idade:i%2?20+i:null,
    infrator_nacionalidade:'VE',infrator_sexo:'M',infrator_idade:i%3?17:45,origem_acionamento:i%2?'CICC':'PATRULHAMENTO',disparo:i%11===0?'SIM':'NÃO',
    auto_resistencia:'NÃO',auto_resistencia_resultou_morte:'NÃO',origem_ocorrencia:null,tatico_setorial:i%8===0,ame:false,
    cavalaria_classe_registro:u==='u-cav'?(i%2?'ATIVIDADE':'OCORRENCIA'):null,cavalaria_tipo_atividade:u==='u-cav'&&i%2?'POLICIAMENTO_MONTADO':null,
    escola_nome:i%13===0?'ESCOLA X':'',cipa_area_tipo:null,observacao_final:i%5===0?'[[PESSOAS_ENVOLVIDAS]]'+pessoas:''});
}
const tcos=occ.filter((_,i)=>i%4===0).map((o,i)=>({id:'t'+i,data_tco:o.data_ocorrencia,ocorrencia_id:o.id,bairro:o.bairro,unidade_id:o.unidade_id,subunidade_operacional_id:o.subunidade_operacional_id}));
const especial={
  GIRO:[1,2,3].map(i=>({id:'g'+i,unidade_id:'u-giro',registrado_em:'2026-01-0'+i+'T15:00:00Z',quantidade_pessoas:i,tipo_abordagem:'VEICULAR',bairro:'CENTRO'})),
  CAVALARIA:[{id:'c1',unidade_id:'u-cav',data_servico:'2026-01-05',tipo_policiamento:'POLICIAMENTO_MONTADO',contexto_atividade:'EVENTO',abordagens_pessoas:4,bairro:'CENTRO'}],
  CIPTUR:[{id:'a1',unidade_id:'u-ciptur',data_infracao:'2026-01-02',houve_remocao:true,tipo_veiculo_removido:'MOTO',codigo_infracao:'501',descricao_snapshot:'DIRIGIR SEM CNH',gravidade_snapshot:'Gravíssima',pontos_snapshot:7,valor_snapshot:'880.41',agente_nome_snapshot:'AGENTE A',houve_teste_etilometro:true},{id:'a2',unidade_id:'u-ciptur',data_infracao:'2026-02-02',houve_remocao:false,tipo_veiculo_removido:null,codigo_infracao:'502',descricao_snapshot:'ESTACIONAR EM LOCAL PROIBIDO',gravidade_snapshot:'Média',pontos_snapshot:4,valor_snapshot:'130.16',agente_nome_snapshot:'AGENTE B',houve_teste_etilometro:false}],
  CIPA:{fauna:[{id:'f1',data_registro:'2026-01-03',quantidade:'5',nome_comum:'JABUTI'},{id:'f2',data_registro:'2026-02-03',quantidade:'2',nome_comum:'ARARA'}],embargos:[{id:'e1',data_embargo:'2026-01-04',area_embargada_ha:'10.5'}],autos:[{id:'x1',data_autuacao:'2026-01-04',valor_multa:'1500.00'}]},
  CIPG:{servicos:[{id:'s1',unidade_id:'u-cipg',data_servico:'2026-01-01',instituicao:'HGR',situacao:'SEM ALTERACAO',efetivo_ordinario:3,efetivo_svi:1},{id:'s2',unidade_id:'u-cipg',data_servico:'2026-01-02',instituicao:'HGR',situacao:'COM ALTERACAO',efetivo_ordinario:2,efetivo_svi:0}],eventos:[{id:'ev1',servico_id:'s2',tipo_evento:'ENTRADA DE PM NO HOSPITAL'}]}
};
const noPeriodo=(d,i,f)=>String(d).slice(0,10)>=i&&String(d).slice(0,10)<=f;
let leituras=0;
const leitor={
  unidades:async()=>{leituras++;return unidades},
  ocorrencias:async(i,f)=>{leituras++;return occ.filter(o=>noPeriodo(o.data_ocorrencia,i,f))},
  tcos:async(i,f)=>{leituras++;return tcos.filter(o=>noPeriodo(o.data_tco,i,f))},
  especializada:async t=>{leituras++;return especial[t]},
  completas:async ids=>{leituras++;return occ.filter(o=>ids.includes(o.id)).map(o=>({...o,historico_resumido:'HISTÓRICO DO '+o.numero_bo,componente_2:'CB PM TESTE'}))},
  buscarBo:async v=>{leituras++;return occ.filter(o=>o.numero_bo.toUpperCase().includes(v.toUpperCase())).slice(0,20).map(o=>o.id)},
  vinculos:async ids=>{leituras++;return tcos.filter(t=>ids.includes(t.ocorrencia_id)).map(t=>({tipo:'tcos',ocorrencia_id:t.ocorrencia_id,r:t}))}
};

// ---------- código ORIGINAL dos painéis, carregado como no navegador
function carregarPainelOriginal(){
  const destino={innerHTML:'',querySelectorAll:()=>[]};
  const ctx={console,Map,Set,Date,Math,Number,String,Array,Object,JSON,Promise,Error,Intl,
    document:{getElementById:id=>id==='cpcIndicadoresEspecificos'?destino:null}};
  ctx.window=ctx;ctx.globalThis=ctx;
  vm.createContext(ctx);
  for(const f of ['naturezas-estatisticas.js','estatistica-indicadores.js','cipa-home.js','cipg-home.js','cpc-indicadores-dashboard.js'])vm.runInContext(ler(f),ctx,{filename:f});
  ctx.CpcRastreabilidade={registros:()=>[]};
  ctx.CpcDetalhamentoOrigem={registrar(){},reiniciar(){},abrir(){}};
  const capturados={},cards=ctx.EstatisticaIndicadores.cards;
  ctx.EstatisticaIndicadores={...ctx.EstatisticaIndicadores,cards:(s,o,t,e)=>{const r=cards(s,o,t,e);capturados[s]=JSON.parse(JSON.stringify(r));return r}};
  return {ctx,capturados};
}

(async()=>{
  // 1) vendor.mjs é cópia literal e atual dos módulos dos dashboards.
  execFileSync(process.execPath,[path.join(raiz,'scripts','gerar-muse-cpc-vendor.cjs'),'--check'],{stdio:'pipe'});
  const vendor=await import(pathToFileURL(path.join(dir,'vendor.mjs')).href);
  for(const f of ['naturezas-estatisticas.js','estatistica-indicadores.js','cipa-home.js','cipg-home.js','cpc-indicadores-dashboard.js','dashboard.html','relatorio.html'])
    assert.equal(vendor.ORIGENS[f],createHash('sha256').update(ler(f)).digest('hex'),'vendor desatualizado: '+f);

  const N=await import(pathToFileURL(path.join(dir,'nucleo.mjs')).href);
  const vendorNomes=o=>vendor.carregarModulosDashboard().naturezas.nomes(o);
  const token='Tk_'+'a1B2c3D4'.repeat(6);
  let segredo=createHash('sha256').update(token).digest('hex');
  const logs=[];
  const handler=N.criarHandler({leitor,lerSegredoHash:()=>segredo,log:x=>logs.push(x)});
  const req=(msg,auth=token,extras={},method='POST')=>handler(new Request('https://exemplo.invalid/functions/v1/muse-cpc-estatisticas',{method,headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream',...(auth?{Authorization:'Bearer '+auth}:{}),...extras},...(method==='POST'?{body:JSON.stringify(msg)}:{})}));
  const rpc=(method,params={})=>({jsonrpc:'2.0',id:7,method,params});
  const chamar=async(name,args)=>{const r=await (await req(rpc('tools/call',{name,arguments:args}))).json();return r.result.isError?{erro:r.result.content[0].text}:r.result.structuredContent};

  // 2) Autenticação permanente e bloqueios HTTP.
  assert.equal((await req(rpc('tools/list'),'')).status,401);
  assert.equal((await req(rpc('tools/list'),'Tk_'+'x'.repeat(48))).status,401);
  assert.equal((await req(rpc('tools/list'),token,{Origin:'https://mal.invalid'})).status,403);
  assert.equal((await req(rpc('tools/list'),token,{'Content-Type':'text/plain'})).status,415);
  assert.equal((await req(null,token,{},'GET')).status,405);
  assert.equal((await req({x:'y'.repeat(17000)})).status,413);
  const salvo=segredo;segredo=undefined;assert.equal((await req(rpc('tools/list'))).status,401,'sem segredo tudo é recusado');
  segredo='nao-e-hash';assert.equal((await req(rpc('tools/list'))).status,401);
  segredo=createHash('sha256').update('outro').digest('hex')+','+salvo;assert.equal((await req(rpc('tools/list'))).status,200,'rotação com dois hashes');
  segredo=salvo;
  const init=await (await req(rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'muse',version:'1'}}))).json();
  assert.equal(init.result.protocolVersion,'2025-06-18');assert.match(init.result.instructions,/somente leitura/);
  assert.equal((await req({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
  const lista=(await (await req(rpc('tools/list'))).json()).result.tools;
  assert.deepEqual(lista.map(t=>t.name),['consultar_dicionario','indicadores_cpc','estatisticas','serie_temporal','comparar_periodos','listar_ocorrencias','detalhar_ocorrencia','identidade_visual','indicadores_especializados']);
  for(const t of lista)assert.deepEqual([t.annotations.readOnlyHint,t.annotations.destructiveHint],[true,false]);

  // 3) Nenhuma via de escrita/SQL: rejeitado antes de qualquer leitura.
  const antes=leituras;
  for(const m of ['execute_sql','resources/read','prompts/get','sampling/createMessage','insert','delete'])
    assert.equal((await (await req(rpc(m))).json()).error.code,-32601);
  for(const n of ['execute_sql','alterar_ocorrencia','excluir_ocorrencia','apply_migration','deploy_edge_function'])
    assert.equal((await (await req(rpc('tools/call',{name:n,arguments:{sql:'DELETE FROM ocorrencias'}}))).json()).error.code,-32602);
  assert.match((await chamar('estatisticas',{inicio:'2026-01-01',fim:'2026-03-31',sql:'DROP TABLE x'})).erro,/Parâmetro não suportado/);
  assert.match((await chamar('estatisticas',{inicio:'2026-01-01',fim:'2026-03-31',filtros:{bairro:"x'; DELETE"}})).erro||'',/^$/,'filtro é comparação em memória, nunca SQL');
  assert.match((await chamar('estatisticas',{inicio:'2025-01-01',fim:'2026-03-31'})).erro,/366 dias/);
  assert.match((await chamar('estatisticas',{inicio:'2026-02-30',fim:'2026-03-31'})).erro,/Período inválido/);
  assert.equal((await (await req([rpc('ping')])).json()).error.code,-32600);
  assert.ok(leituras-antes<=4);

  // 4) CONCILIAÇÃO: cartões do conector = cartões do painel do CPC original.
  const P={inicio:'2026-01-01',fim:'2026-03-31'};
  for(const unidade of [undefined,'BOPE','2BPM','CIPA','CIPG','GIRO','CIPTUR','CAVALARIA']){
    const {ctx,capturados}=carregarPainelOriginal();
    const [ocP,tcP]=[await leitor.ocorrencias(P.inicio,P.fim),await leitor.tcos(P.inicio,P.fim)];
    const extras={};for(const t of ['CIPA','CIPG','GIRO','CAVALARIA','CIPTUR'])extras[t]={tipo:t,status:'ok',data:especial[t]};
    const sel=unidade?unidades.find(u=>u.sigla===unidade).id:undefined;
    ctx.CpcIndicadoresDashboard.renderizarPainel(unidades,{ocorrencias:ocP,tcos:tcP},extras,sel,P.inicio,P.fim);
    const r=await chamar('indicadores_cpc',{...P,...(unidade?{unidade}:{})});
    assert.ok(!r.erro,r.erro);
    assert.deepEqual(r.unidades.map(x=>x.unidade).sort(),Object.keys(capturados).sort(),'mesmas unidades visíveis: '+unidade);
    for(const c of r.unidades)
      assert.deepEqual(c.indicadores.map(k=>[k.rotulo,k.valor]),capturados[c.unidade].map(k=>[k.rotulo,k.valor==null?null:Math.round(Number(k.valor)*100)/100]),'cartões '+c.unidade);
  }

  // 5) CONCILIAÇÃO: ranking de naturezas e bairros = regras do dashboard.
  const naturezas=require(path.join(raiz,'naturezas-estatisticas.js'));
  const base=occ.filter(o=>o.cavalaria_classe_registro!=='ATIVIDADE');
  const rn=await chamar('estatisticas',{...P,agrupar_por:'natureza',limite:500});
  assert.deepEqual(rn.grupos.map(g=>[g.categoria,g.valor]),naturezas.rank(base,999).map(([n,v])=>[n,v]));
  assert.equal(rn.total,base.length);assert.equal(rn.atividades_cavalaria_excluidas,occ.length-base.length);
  const D=vendor.carregarModulosDashboard().dashboard;
  const rb=await chamar('estatisticas',{...P,agrupar_por:'bairro',limite:500});
  assert.deepEqual(rb.grupos.map(g=>[g.categoria,g.valor]),D.rank(base,x=>D.normalizarBairro(x.bairro)).map(([n,v])=>[n,v]));
  assert.ok(rb.grupos.some(g=>g.categoria==='DR SILVIO BOTELHO'&&g.valor>1),'alias de bairro consolidado');
  const todos=await chamar('estatisticas',{...P,incluir_atividades_cavalaria:true});
  assert.equal(todos.total,occ.length,'critério do painel da unidade');

  // 6) Medidas, filtros, pessoas, série e comparação.
  const soma=(rows,f)=>rows.reduce((s,x)=>s+(Number(f(x))||0),0);
  assert.equal((await chamar('estatisticas',{...P,medida:'conducoes'})).total,soma(base,x=>x.conducoes_operacionais));
  assert.equal((await chamar('estatisticas',{...P,medida:'municoes'})).total,soma(base,x=>x.quantidade_municoes));
  const bope=base.filter(o=>['u-bope','u-ft','u-choque'].includes(o.unidade_id)||['u-bope','u-ft','u-choque'].includes(o.subunidade_operacional_id));
  assert.equal((await chamar('estatisticas',{...P,unidade:'BOPE'})).total,bope.length);
  assert.equal((await chamar('estatisticas',{...P,unidade:'2ºBPM'})).total,base.filter(o=>o.unidade_id==='u-2').length);
  const roubo=await chamar('estatisticas',{...P,filtros:{natureza:'ROUBO'}});
  assert.equal(roubo.total,base.filter(o=>naturezas.contem(o,'ROUBO')).length);
  const vit=await chamar('estatisticas',{...P,medida:'vitimas',agrupar_por:'faixa_etaria'});
  assert.equal(vit.total,D.listaPessoas(base,'vitima').length);
  assert.equal(vit.grupos.reduce((s,g)=>s+g.valor,0)+vit.nao_informado,vit.total);
  const serie=await chamar('serie_temporal',{...P,granularidade:'mes'});
  assert.deepEqual(serie.grupos.map(g=>g.categoria),['2026-01','2026-02','2026-03']);
  assert.equal(serie.grupos.reduce((s,g)=>s+g.valor,0),base.length);
  const dias=await chamar('serie_temporal',{inicio:'2026-01-01',fim:'2026-01-31',granularidade:'dia'});
  assert.equal(dias.grupos.length,31);
  const cmp=await chamar('comparar_periodos',{atual:{inicio:'2026-02-01',fim:'2026-02-28'},anterior:{inicio:'2026-01-01',fim:'2026-01-31'},agrupar_por:'turno'});
  const jan=base.filter(o=>o.data_ocorrencia.startsWith('2026-01')).length,fev=base.filter(o=>o.data_ocorrencia.startsWith('2026-02')).length;
  assert.deepEqual([cmp.total.atual,cmp.total.anterior,cmp.total.diferenca],[fev,jan,fev-jan]);
  assert.equal((await chamar('estatisticas',{...P,fonte:'tcos'})).total,tcos.length);

  // 7) Especializadas usam os contratos das páginas (CipaHome, CipgHome, EstatisticaIndicadores).
  const cipa=await chamar('indicadores_especializados',{unidade:'CIPA',...P,agrupar_por:'especie'});
  assert.equal(cipa.detalhes.animais,7);assert.equal(cipa.detalhes.areaEmbargadaHa,10.5);assert.equal(cipa.detalhes.valorMultas,1500);
  assert.deepEqual(cipa.grupos,[{categoria:'JABUTI',valor:5},{categoria:'ARARA',valor:2}]);
  const cipg=await chamar('indicadores_especializados',{unidade:'CIPG',...P});
  assert.deepEqual([cipg.detalhes.relatoriosServico,cipg.detalhes.entradasPmHospital,cipg.detalhes.servicosSemAlteracao,cipg.detalhes.empregosEfetivo],[2,1,1,6]);
  const giro=await chamar('indicadores_especializados',{unidade:'GIRO',...P,agrupar_por:'tipo_abordagem'});
  assert.deepEqual([giro.detalhes.abordagens,giro.detalhes.pessoasAbordadas],[3,6]);
  const ciptur=await chamar('indicadores_especializados',{unidade:'CIPTUR',...P});
  assert.deepEqual([ciptur.detalhes.autosInfracao,ciptur.detalhes.autosComRemocao],[2,1]);
  const dic=await chamar('consultar_dicionario',{});
  assert.ok(dic.unidades.some(u=>u.sigla==='BOPE'&&u.superior==='CPC'));

  // 8) Falha de leitura não vaza detalhes; logs não carregam argumentos.
  const quebrado=N.criarHandler({leitor:{...leitor,ocorrencias:async()=>{throw Error('senha=xyz host=db')}},lerSegredoHash:()=>segredo});
  const rq=await (await quebrado(new Request('https://e.invalid/x',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(rpc('tools/call',{name:'estatisticas',arguments:P}))}))).json();
  assert.equal(rq.result.isError,true);assert.doesNotMatch(rq.result.content[0].text,/senha|host/);
  assert.ok(logs.length>0&&logs.every(l=>Object.keys(l).every(k=>['ferramenta','resultado','ms'].includes(k))));

  // 8b) listar_ocorrencias: BOs individuais, paginados, com teto de 100.
  {
    const L=await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',limite:10});
    const base=(await leitor.ocorrencias('2026-01-01','2026-03-31')).filter(x=>x.cavalaria_classe_registro!=='ATIVIDADE');
    assert.equal(L.total_encontrado,base.length);assert.equal(L.ocorrencias.length,10);assert.equal(L.total_paginas,Math.ceil(base.length/10));
    const o=L.ocorrencias[0];
    assert.deepEqual(Object.keys(o).sort(),['aisc','bairro','bairro_territorial','comandante','data','endereco','hora','latitude','longitude','natureza_registrada','naturezas','numero_bo','status_atendimento','subunidade','tipo_registro','unidade','unidade_territorial','vtr'].sort());
    assert.match(o.numero_bo,/^BO-\d+$/);assert.match(o.endereco,/^RUA /);assert.match(o.vtr,/10[0-3]/);assert.match(o.comandante,/TESTE/);
    for(let i=1;i<L.ocorrencias.length;i++)assert.ok((L.ocorrencias[i-1].data+L.ocorrencias[i-1].hora)>=(L.ocorrencias[i].data+L.ocorrencias[i].hora),'mais recente primeiro');
    assert.ok(!JSON.stringify(L).includes('PESSOAS_ENVOLVIDAS'),'histórico não sai');
    const p2=await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',limite:10,pagina:2});
    assert.notDeepEqual(p2.ocorrencias.map(x=>x.numero_bo),L.ocorrencias.map(x=>x.numero_bo));
    const um=await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',numero_bo:'bo-1001'});
    assert.equal(um.total_encontrado,1);assert.equal(um.ocorrencias[0].numero_bo,'BO-1001');
    const rua=await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',endereco:'rua 3',limite:100});
    assert.ok(rua.total_encontrado>0&&rua.ocorrencias.every(x=>/^RUA 3/.test(x.endereco)));
    const nat=await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',filtros:{natureza:'ROUBO'},unidade:'2BPM',limite:100});
    const est=await chamar('estatisticas',{inicio:'2026-01-01',fim:'2026-03-31',filtros:{natureza:'ROUBO'},unidade:'2BPM'});
    assert.equal(nat.total_encontrado,est.total,'lista concilia com estatisticas');
    assert.match((await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',limite:101})).erro,/entre 1 e 100/);
    assert.match((await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',sql:'x'})).erro,/Parâmetro não suportado/);
    const comp=await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',completo:true,limite:5});
    assert.equal(comp.ocorrencias.length,5);assert.ok(comp.ocorrencias.every(x=>x.registro_completo&&/^HISTÓRICO DO BO-/.test(x.registro_completo.historico_resumido)));
    assert.match((await chamar('listar_ocorrencias',{inicio:'2026-01-01',fim:'2026-03-31',completo:true,limite:21})).erro,/entre 1 e 20/);
  }

  // 8c) detalhar_ocorrencia: cadastro completo + vínculos.
  {
    const d=await chamar('detalhar_ocorrencia',{numero_bo:'bo-1000'});
    assert.equal(d.encontrados,1);assert.equal(d.registros[0].numero_bo,'BO-1000');assert.equal(d.registros[0].componente_2,'CB PM TESTE');
    assert.equal(d.registros[0].vinculados.tcos.length,1,'TCO vinculado ao BO');
    assert.equal((await chamar('detalhar_ocorrencia',{numero_bo:'NAO-EXISTE'})).encontrados,0);
    assert.match((await chamar('detalhar_ocorrencia',{})).erro,/numero_bo ou id/);
    assert.match((await chamar('detalhar_ocorrencia',{id:"1'; DROP"})).erro,/UUID/);
  }

  // 8d) identidade_visual: logo e cabeçalho mudam com a unidade.
  {
    const raw=await (await req(rpc('tools/call',{name:'identidade_visual',arguments:{unidade:'2BPM'}}))).json();
    const v=raw.result.structuredContent,imgs=raw.result.content.filter(c=>c.type==='image');
    assert.equal(v.capa.logo_esquerda.chave,'PMRR');assert.equal(v.capa.logo_direita.chave,'2BPM');
    assert.deepEqual(v.capa.cabecalho,['ESTADO DE RORAIMA','POLÍCIA MILITAR DE RORAIMA','COMANDO DE POLICIAMENTO DA CAPITAL - CPC','UNIDADE 2BPM','“Amazônia: Patrimônio dos Brasileiros”']);
    assert.equal(v.capa.titulo,'RELATÓRIO DE ANÁLISE DE DADOS ESTATÍSTICOS');assert.ok(v.modelo.secoes.length>=4);
    assert.equal(imgs.length,2);assert.ok(imgs.every(i=>/^image\/(png|jpeg)$/.test(i.mimeType)&&i.data.length>1000));
    assert.ok(!('_imagens' in v));
    const ch=await chamar('identidade_visual',{unidade:'CHOQUE',incluir_imagens:false});
    assert.equal(ch.capa.logo_direita.chave,'CHOQUE');assert.deepEqual(ch.capa.cabecalho.slice(3,5),['UNIDADE BOPE','UNIDADE CHOQUE']);
    assert.equal((await chamar('identidade_visual',{unidade:'2CIA'})).capa.logo_direita.chave,'2BPM','sem logo própria usa a da unidade superior');
    const cpc=await chamar('identidade_visual',{});
    assert.equal(cpc.capa.logo_direita.chave,'CPC');assert.equal(cpc.capa.cabecalho.length,4);
    assert.equal((await chamar('identidade_visual',{unidade:'CIPA'})).capa.titulo,'RELATÓRIO ESTATÍSTICO DE POLICIAMENTO AMBIENTAL');
    const {LOGOS}=await import(pathToFileURL(path.join(dir,'logos.mjs')).href);
    for(const [k,l] of Object.entries(LOGOS))assert.equal(l.origem_sha256,createHash('sha256').update(fs.readFileSync(path.join(raiz,l.arquivo))).digest('hex'),'logos.mjs desatualizado: '+k+' (rode node scripts/gerar-muse-logos.cjs)');
  }

  // 8e) CIPTUR: valor das multas em reais, total e por grupo.
  {
    const c=await chamar('indicadores_especializados',{unidade:'CIPTUR',inicio:'2026-01-01',fim:'2026-03-31',agrupar_por:'gravidade'});
    assert.equal(c.detalhes.valor_total_multas_reais,1010.57);assert.equal(c.detalhes.autos_com_valor,2);assert.equal(c.detalhes.pontos_total,11);assert.equal(c.detalhes.testes_etilometro,1);
    assert.deepEqual(c.grupos.map(g=>[g.categoria,g.autos,g.valor_multas_reais]).sort(),[['Gravíssima',1,880.41],['Média',1,130.16]]);
    const u=await chamar('indicadores_especializados',{unidade:'CIPTUR',inicio:'2026-01-01',fim:'2026-03-31',agrupar_por:'unidade'});
    assert.deepEqual(u.grupos.map(g=>[g.categoria,g.autos,g.valor_multas_reais]),[['CIPTUR',2,1010.57]]);
  }

  // 8f) Ajustes de 13/12: comandante, VTR, critério, rua, natureza/faixa etária, nacionalidade.
  {
    const P2={inicio:'2026-01-01',fim:'2026-03-31'};
    const base=(await leitor.ocorrencias(P2.inicio,P2.fim)).filter(x=>x.cavalaria_classe_registro!=='ATIVIDADE');
    // Comandante: "SGT PM X" e "SGT X" contam juntos; "3º SGT PM X" fica separado (regra do relatório).
    const cmd=await chamar('estatisticas',{...P2,agrupar_por:'comandante',limite:50});
    const chave=v=>String(v).toUpperCase().replace(/\bPM\b/g,' ').replace(/\b([123])º?\s*SGT\b/g,'$1 SGT').replace(/\s+/g,' ').trim();
    const esperado={};base.forEach(o=>{const k=chave(o.comandante);esperado[k]=(esperado[k]||0)+1});
    assert.equal(cmd.grupos.length,Object.keys(esperado).length);
    assert.equal(cmd.grupos.reduce((t,g)=>t+g.valor,0),base.length);
    const sgt0=cmd.grupos.find(g=>/^SGT (PM )?TESTE 0$/.test(g.nome));
    assert.ok(sgt0&&sgt0.valor===esperado['SGT TESTE 0']&&sgt0.grafias_unificadas.length===2,'SGT PM e SGT unificados');
    assert.ok(cmd.grupos.every(g=>g.nome&&g.unidade&&Number.isFinite(g.valor)));
    // VTR: "VTR-101", "101" e "101-AB" -> chaves 101, 101, 101AB.
    const vtr=await chamar('estatisticas',{...P2,agrupar_por:'vtr',limite:50});
    assert.equal(vtr.grupos.reduce((t,g)=>t+g.valor,0),base.length);
    assert.equal(vtr.grupos.length,8,'4 números x (sem sufixo, com sufixo AB)');
    // Comandante com outra medida e por unidade.
    const pr=await chamar('estatisticas',{...P2,medida:'prisoes',agrupar_por:'comandante',unidade:'2BPM'});
    assert.ok(pr.grupos.every(g=>g.unidade==='X'||g.unidade));
    // Critério: os dois números rotulados.
    const e=await chamar('estatisticas',{...P2,unidade:'2BPM'});
    const arv=new Set(['u-2','u-2cia']);
    const emit=base.filter(o=>arv.has(o.unidade_id)||arv.has(o.subunidade_operacional_id));
    assert.equal(e.criterio.usado,'emitidos');assert.equal(e.total,emit.length);
    assert.equal(e.criterio.totais.registros_emitidos_pela_unidade,emit.length);
    assert.equal(e.criterio.totais.somente_bo_emitidos,emit.filter(o=>o.tipo_registro==='BO').length);
    assert.equal(Object.values(e.criterio.totais.por_tipo_registro).reduce((a,b)=>a+b,0),emit.length);
    assert.equal(e.criterio.totais.ocorrencias_territoriais,base.filter(o=>o.unidade_territorial_sigla==='2BPM').length);
    assert.match(e.criterio.rotulos.somente_bo_emitidos,/linha "BO"/);
    const t=await chamar('estatisticas',{...P2,unidade:'2BPM',criterio:'territorial'});
    assert.equal(t.total,e.criterio.totais.ocorrencias_territoriais);assert.equal(t.criterio.usado,'territorial');
    assert.match((await chamar('estatisticas',{...P2,unidade:'CIPA',criterio:'territorial'})).erro,/não tem território/);
    assert.equal((await chamar('estatisticas',{...P2,unidade:'CIPA'})).criterio.totais.ocorrencias_territoriais,null);
    assert.ok((await chamar('comparar_periodos',{atual:P2,anterior:{inicio:'2025-10-01',fim:'2025-12-31'},unidade:'2BPM'})).total);
    const ic=await chamar('indicadores_cpc',{...P2,unidade:'2BPM'});
    assert.equal(ic.unidades[0].criterio_contagem.totais.registros_emitidos_pela_unidade,ic.unidades[0].indicadores.find(k=>k.rotulo==='Ocorrências').valor,'cartão = emitidos');
    assert.ok('somente_bo_emitidos' in ic.unidades[0].criterio_contagem.totais);
    const lst=await chamar('listar_ocorrencias',{...P2,unidade:'2BPM',criterio:'territorial',limite:5});
    assert.equal(lst.total_encontrado,e.criterio.totais.ocorrencias_territoriais);
    // CIPTUR: valor total sempre presente, sem agrupamento.
    const ct=await chamar('indicadores_especializados',{unidade:'CIPTUR',...P2});
    assert.equal(ct.valor_total_multas_reais,1010.57);assert.equal(ct.detalhes.valor_total_multas_reais,1010.57);
    const icT=await chamar('indicadores_cpc',{...P2,unidade:'CIPTUR'});
    assert.equal(icT.unidades[0].multas_transito.valor_total_multas_reais,1010.57);
    // Rua: igual a rank(d,'endereco') do relatório, com turno e naturezas predominantes.
    const rua=await chamar('estatisticas',{...P2,agrupar_por:'rua',limite:15});
    const ruas={};base.forEach(o=>{ruas[o.endereco]=(ruas[o.endereco]||0)+1});
    assert.deepEqual(rua.grupos.map(g=>[g.categoria,g.valor]),Object.entries(ruas).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,15));
    assert.ok(rua.grupos.every(g=>g.turno_predominante&&Array.isArray(g.naturezas_predominantes)));
    // Natureza com faixa etária dos infratores e bairros recorrentes.
    const nat=await chamar('estatisticas',{...P2,agrupar_por:'natureza',limite:15});
    const furto=nat.grupos.find(g=>g.categoria==='FURTO'),gF=base.filter(o=>vendorNomes(o).includes('FURTO')),ages=gF.map(o=>Number(o.infrator_idade)).filter(Boolean);
    assert.equal(furto.faixa_etaria_infratores,Math.min(...ages)+' a '+Math.max(...ages)+' anos');assert.ok(furto.bairros_recorrentes.length>=1);
    // Nacionalidade por sexo de vítimas e infratores (tabelas do relatório).
    const inf=await chamar('estatisticas',{...P2,medida:'infratores',agrupar_por:'nacionalidade_sexo'});
    assert.ok(inf.grupos.length>0&&inf.grupos.every(g=>/ \| (M|F)$/.test(g.categoria)&&!/NÃO INFORMADA/.test(g.categoria)));
    assert.ok(inf.grupos.some(g=>g.categoria==='VE — VENEZUELANA | M'));
    const vit=await chamar('estatisticas',{...P2,medida:'vitimas',agrupar_por:'nacionalidade_sexo'});
    assert.ok(vit.grupos.some(g=>g.categoria==='BR — BRASILEIRA | F'));
    assert.match((await chamar('estatisticas',{...P2,agrupar_por:'nacionalidade_sexo'})).erro,/medida vitimas ou infratores/);
  }

  // 9) Contratos estáticos: Edge só lê; migração só concede leitura e se autoverifica.
  const edge=fs.readFileSync(path.join(dir,'index.ts'),'utf8');
  const sqls=[...edge.matchAll(/`([^`]*)`/g)].map(m=>m[1]).filter(s=>/\b(SELECT|FROM)\b/.test(s));
  assert.ok(sqls.length>=10);
  for(const s of sqls){assert.match(s.trim(),/^SELECT\b/);assert.doesNotMatch(s,/\b(INSERT|UPDATE|DELETE|MERGE|TRUNCATE|ALTER|DROP|CREATE|GRANT|REVOKE|COPY|CALL|DO|nextval|setval|pg_read|lo_import|dblink)\b/i)}
  assert.match(edge,/BEGIN READ ONLY/);assert.match(edge,/SET LOCAL ROLE \$\{PAPEL\}/);assert.match(edge,/rejectUnauthorized:true/);
  assert.doesNotMatch(edge,/SERVICE_ROLE|service_role|rejectUnauthorized:false|NODE_TLS_REJECT_UNAUTHORIZED.*=.*0['"]?\)/);
  const campos=[...edge.matchAll(/const CAMPOS_\w+=\[([^\]]*)\]/g)].map(m=>m[1]).join(',');
  assert.ok(campos.includes("'conducoes_operacionais'"));
  for(const c of ['numero_bo','endereco_formatado','latitude','longitude','comandante','vtr'])assert.ok(campos.includes("'"+c+"'"),'campo autorizado: '+c);
  assert.doesNotMatch(campos,/'observacao|narrativa|historico|'nome'|cpf|'rg'/,'textos livres e documentos não saem do banco');
  const mig=ler('supabase/migrations/20261212200000_muse_leitor_estatistico_producao.sql');
  const ativos=mig.split('\n').filter(l=>!l.trim().startsWith('--')).join('\n');
  const grants=[...ativos.matchAll(/\bgrant\s+(\w+)/gi)].map(m=>m[1].toLowerCase());
  assert.deepEqual([...new Set(grants)].sort(),['execute','select','sie_cpc_muse_leitor','usage']);
  assert.match(ativos,/nologin/);assert.match(ativos,/nobypassrls/);assert.match(ativos,/set local role sie_cpc_muse_leitor/);
  assert.match(ativos,/raise exception 'Muse: leitor vê/);
  assert.doesNotMatch(ativos,/\b(insert|update|delete|truncate)\b\s+(into|on|from|table)?\s*public\./i);

  console.log('PASS Muse produção: conciliação com painéis reais, autenticação permanente, MCP e somente leitura');
})().catch(e=>{console.error(e);process.exitCode=1});
