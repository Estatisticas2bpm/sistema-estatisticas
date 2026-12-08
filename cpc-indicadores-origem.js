/* SIE-CPC — rastreabilidade dos indicadores executivos, somente leitura.
 * A trilha é reconciliada com o valor exibido antes de apresentar registros.
 */
(function(global){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=v=>String(v??'').trim();
const chave=v=>txt(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ');
const num=v=>Number(v)||0;
const uuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));
const nomeUnidade=v=>txt(v).replace(/^(\d+)BPM$/i,(_,n)=>n+'º BPM');
let ctx=null,epoca=0,clique=0,seq=0,basePromise=null,tcoPromise=null,iniciado=false;
const acoes=new Map();
const rotulos={total_ocorrencias:'Ocorrências',conducoes:'Conduções',prisoes:'Prisões',tcos:'TCOs',veiculos_recuperados:'Veículos recuperados',ocorrencias_armas:'Ocorrências com armas',ocorrencias_drogas:'Ocorrências com drogas'};
function chaveNatureza(v){
  const k=chave(v).replace(/^[0-9]+\s*[:—–-]\s*/,'');
  if(/^HOMICIDIO(?:$| (?:SIMPLES|QUALIFICADO)(?: |$)| *\(ART\.)/.test(k)&&!/(TENTATIVA|CULPOS[OA])/.test(k))return 'HOMICIDIO';
  if(['ACHADO DE CADAVER','ENCONTRO DE CADAVER'].includes(k))return 'ENCONTRO DE CADAVER';
  if(/MARIA DA PENHA|VIOLENCIA DOMESTICA/.test(k))return 'MARIA DA PENHA / VIOLENCIA DOMESTICA';
  if(/^(SINISTRO|ACIDENTE) DE TRANSITO(?: |$)/.test(k))return 'SINISTRO DE TRANSITO';
  return k;
}
function naturezasBrutas(o){
  const ns=Array.isArray(o.naturezas_itens)?o.naturezas_itens:[];
  return [o.ocorrencia||(!ns.length?o.crime:'')].concat(ns.map(x=>typeof x==='string'?x:x?.nome||x?.tipo));
}
function naturezasSql(o){
  const ks=[...new Set(naturezasBrutas(o).map(chaveNatureza).filter(k=>k&&!['NI','N/I','N','NA','NAO INFORMADO'].includes(k)))];
  return ks.length?ks:['NAO INFORMADO'];
}
function buscaNatureza(o,f){
  if(!txt(f))return true;
  const k=chave(f),cf=chaveNatureza(f);
  if(['HOMICIDIO','ENCONTRO DE CADAVER','ACHADO DE CADAVER'].includes(k))return naturezasSql(o).includes(cf);
  return naturezasBrutas(o).some(v=>chave(v).includes(k)||chaveNatureza(v).includes(cf));
}
function unidadeIds(id,unidades){
  const roots=id?[String(id)]:(unidades||[]).filter(u=>chave(u.sigla)==='CPC').map(u=>String(u.id));
  const ids=new Set(),fila=roots.slice();
  while(fila.length){const k=fila.shift();if(ids.has(k))continue;ids.add(k);
    (unidades||[]).filter(u=>String(u.parent_id||'')===k).forEach(u=>fila.push(String(u.id)));
  }
  if(!id)roots.forEach(k=>ids.delete(k));
  return ids;
}
function emUnidade(o,id,unidades){
  if(!id){const ids=unidadeIds(null,unidades);return ids.has(String(o.unidade_id||''));}
  const ids=unidadeIds(id,unidades);
  return ids.has(String(o.unidade_id||''))||ids.has(String(o.subunidade_operacional_id||''));
}
function territorio(o,cat){
  const k=chave(o.bairro).replace(/[^A-Z0-9]+/g,' ').trim();
  const alias=(cat?.aliases||[]).find(x=>x.alias_chave===k);
  const b=(cat?.bairros||[]).find(x=>alias?String(x.id)===String(alias.bairro_id):chave(x.nome).replace(/[^A-Z0-9]+/g,' ').trim()===k);
  const st=(cat?.setores||[]).find(x=>b&&String(x.id)===String(b.setor_id));
  const si=(cat?.sisc||[]).find(x=>st&&String(x.id)===String(st.sisc_id));
  const ai=(cat?.aisc||[]).find(x=>si&&String(x.id)===String(si.aisc_id));
  return {territorio_bairro:b?.nome||'',aisc:ai?.codigo||'',sisc:o.sisc||si?.codigo||'',setor:st?.codigo||'',bairro_id:b?.id||null};
}
function filtrar(o,a,unidades,cat){
  if(!emUnidade(o,a.p_unidade_id,unidades))return false;
  for(const [f,k] of [['p_aisc','aisc'],['p_sisc','sisc'],['p_setor','setor'],['p_companhia','companhia'],['p_turno','turno']])
    if(txt(a[f])&&chave(o[k])!==chave(a[f]))return false;
  if(!buscaNatureza(o,a.p_ocorrencia))return false;
  if(txt(a.p_bairro)){
    const k=chave(a.p_bairro),b=territorio({bairro:a.p_bairro},cat),bo=territorio(o,cat);
    if(!chave(o.bairro).includes(k)&&!chave(o.territorio_bairro).includes(k)&&!(b.bairro_id&&String(b.bairro_id)===String(bo.bairro_id)))return false;
  }
  return true;
}
function medidaBo(o,m){
  switch(m){
    case 'conducoes':return num(o.conducoes_operacionais);
    case 'prisoes':return num(o.numero_prisoes);
    case 'veiculos_recuperados':return num(o.veiculos_recuperados);
    case 'ocorrencias_armas':return num(o.quantidade_armas)>0||(Array.isArray(o.armas_itens)&&o.armas_itens.length>0)?1:0;
    case 'ocorrencias_drogas':return o.entorpecentes==='SIM'||(Array.isArray(o.entorpecentes_itens)&&o.entorpecentes_itens.length>0)||['maconha','cocaina','pasta_base','crack','skank'].some(k=>num(o[k])>0)?1:0;
    default:return 1;
  }
}
function linhaBo(o,q,indicador,unidades){
  const u=(unidades||[]).find(x=>String(x.id)===String(o.unidade_id));
  const sub=(unidades||[]).find(x=>String(x.id)===String(o.subunidade_operacional_id));
  return {registro_id:o.id,origem_tabela:'ocorrencias',referencia:txt(o.numero_bo)||o.id,
    data:o.data_ocorrencia,fonte:'BO / ocorrência',descricao:txt(o.ocorrencia)||txt(o.crime)||'Ocorrência',
    quantidade:q,unidade:'',criterio:'data_ocorrencia',indicadores:[indicador],
    unidade_operacional:[nomeUnidade(o.unidade_sigla||u?.sigla),nomeUnidade(o.subunidade_operacional_sigla||sub?.sigla)].filter(Boolean).join(' / ')};
}
function seleciona(o,spec,unidades){
  if(spec.unidade&&!emUnidade(o,spec.unidade,unidades))return false;
  if(spec.data&&String(o.data_ocorrencia)!==String(spec.data))return false;
  if(spec.natureza&&!naturezasSql(o).includes(chaveNatureza(spec.natureza)))return false;
  if(spec.bairro&&chave(o.territorio_bairro||o.bairro||'NÃO INFORMADO')!==chave(spec.bairro))return false;
  if(spec.territorio&&chave(o[spec.territorio])!==chave(spec.codigo))return false;
  if(spec.escola&&(!o.escola_id||chave(o.escola_nome)!==chave(spec.escola)))return false;
  if(spec.escolas&&!o.escola_id)return false;
  if(spec.tipoEscola!=null&&txt(o.ocorrencia)!==txt(spec.tipoEscola))return false;
  if(spec.subtipoEscola!=null&&txt(o.crime)!==txt(spec.subtipoEscola))return false;
  if(spec.origem||spec.funcional){
    const c=global.SIEIndicadoresEnvolvimento.classificarOcorrencia(o);
    if(spec.origem&&c.origem!==spec.origem)return false;
    if(spec.funcional&&!(spec.funcional==='qualquer'?(c.envolvePolicial||c.envolveAutoridade):c[spec.funcional]))return false;
  }
  return true;
}
function linhasBo(base,spec,unidades,indicador){
  const vistos=new Set(),linhas=[];
  for(const o of base||[]){
    if(!uuid(o.id)||vistos.has(o.id)||!seleciona(o,spec,unidades))continue;
    vistos.add(o.id);
    const q=medidaBo(o,spec.medida);
    if(q>0)linhas.push(linhaBo(o,q,indicador,unidades));
  }
  return linhas;
}
function configurar(cliente,args,unidades,catalogo,envolvimento){
  reiniciar();
  ctx={cliente,args:{...args},unidades:[...(unidades||[])],catalogo:catalogo||{},envolvimento:envolvimento===true};
}
function reiniciar(){++epoca;++clique;ctx=null;basePromise=null;tcoPromise=null;acoes.clear();seq=0;}
function autorizado(){return global.CpcDocumentoLeitura?.autorizado()===true}
async function base(){
  if(!basePromise){
    const c=ctx;
    basePromise=c.cliente.rpc('obter_dados_dashboard_territorial',{data_inicio:c.args.data_inicio,data_fim:c.args.data_fim}).then(r=>{
      if(r.error||!Array.isArray(r.data))throw Error('Consulta de BOs indisponível.');
      return r.data.filter(o=>filtrar(o,c.args,c.unidades,c.catalogo));
    }).catch(e=>{if(ctx===c)basePromise=null;throw e});
  }
  return basePromise;
}
async function tcos(){
  if(!tcoPromise){
    const c=ctx;
    tcoPromise=(async()=>{
      const todos=[],passo=1000;
      for(let p=0;p<200;p++){
        const r=await c.cliente.from('tcos').select('id,numero_tco,data_tco,ocorrencia_id,ocorrencias!inner(id,unidade_id,subunidade_operacional_id,ocorrencia,crime,naturezas_itens,bairro,sisc,companhia,turno)')
          .gte('data_tco',c.args.data_inicio).lte('data_tco',c.args.data_fim).order('id',{ascending:true}).range(p*passo,(p+1)*passo-1);
        if(r.error)throw Error('Consulta de TCOs indisponível.');
        const lote=r.data||[];
        for(const x of lote){
          const o=x.ocorrencias;if(!o||!uuid(x.id))continue;
          const bo={...o,...territorio(o,c.catalogo)};
          if(filtrar(bo,c.args,c.unidades,c.catalogo))todos.push({...x,bo});
        }
        if(lote.length<passo)return todos;
      }
      throw Error('Limite de consulta atingido; reduza o período.');
    })().catch(e=>{if(ctx===c)tcoPromise=null;throw e});
  }
  return tcoPromise;
}
function linhaFonte(x,tabela,indicador,q=1){
  const data=x.data_atividade||x.data_servico||global.CpcRastreabilidade?.localGiro(x.registrado_em)?.slice(0,10)||'';
  return {registro_id:x.id,origem_tabela:tabela,referencia:txt(x.numero_documento||x.numero||x.id),data,fonte:tabela==='giro_abordagens'?'GIRO · abordagem':tabela==='cavalaria_servicos_produtividade'?'Cavalaria · serviço':'Atividade documentada',
    descricao:txt(x.tipo_abordagem||x.tipo_policiamento||x.tipo)||'Registro',quantidade:q,unidade:'',criterio:'data da fonte',indicadores:[indicador]};
}
async function abrir(spec,esperado){
  if(!ctx||!autorizado())return;
  const c=ctx,e=epoca,n=++clique;
  const titulo=spec.titulo||rotulos[spec.medida]||'Ocorrências';
  const mostrar=(rows,erro)=>{
    if(e!==epoca||n!==clique||!autorizado())return;
    global.CpcDetalhamentoOrigem.registrar('EXECUTIVO',rows,!!erro,c.args.data_inicio,c.args.data_fim,erro||'');
    global.CpcDetalhamentoOrigem.abrir('EXECUTIVO',titulo);
  };
  if(spec.funcional&&!c.envolvimento)return;
  mostrar([],'Consultando registros de origem e conferindo o total...');
  const aindaAberto=()=>e===epoca&&n===clique&&global.CpcDetalhamentoOrigem.estaAberto('EXECUTIVO');
  try{
    let rows,valor;
    if(Array.isArray(spec.linhas)){rows=spec.linhas.map(x=>({...x,indicadores:[titulo]}));}
    else if(spec.medida==='tcos'){
      const lista=await tcos();rows=lista.filter(x=>!spec.unidade||emUnidade(x.bo,spec.unidade,c.unidades)).map(x=>({
        registro_id:x.id,origem_tabela:'tcos',ocorrencia_id:x.ocorrencia_id,referencia:txt(x.numero_tco)||x.id,data:x.data_tco,
        fonte:'TCO',descricao:txt(x.bo.ocorrencia)||'Termo circunstanciado',quantidade:1,unidade:'',criterio:'data_tco',indicadores:[titulo]}));
    }else{
      const lista=await base();
      rows=linhasBo(lista,spec,c.unidades,titulo);
      if(spec.instituicoes){
        const ids=new Set(rows.map(x=>x.registro_id));
        valor=new Set(lista.filter(x=>ids.has(x.id)).map(x=>x.escola_id)).size;
      }
    }
    if(!aindaAberto())return;
    if(rows.some(x=>!uuid(x.registro_id)))throw Error('Fonte com identificadores inválidos.');
    if(valor==null)valor=rows.reduce((s,x)=>s+num(x.quantidade),0);
    if(Math.abs(valor-Number(esperado))>1e-7||!Number.isFinite(Number(esperado))){
      mostrar([],'O indicador mostra '+esperado+', mas os registros de origem retornaram '+valor+'. A lista foi bloqueada para não atribuir ocorrências incorretas. Reaplique os filtros e, se persistir, solicite revisão do contrato estatístico.');
      return;
    }
    mostrar(rows,null);
  }catch(_){if(aindaAberto())mostrar([],'Não foi possível consultar ou reconciliar os registros de origem neste recorte. Nenhum registro de outro período será exibido.');}
}
function botao(valor,spec){
  if(valor==null||valor==='N/D'||valor==='—'||!Number.isFinite(Number(valor)))return esc(valor??'—');
  const id=String(++seq);acoes.set(id,{spec,valor:Number(valor)});
  return '<button type="button" class="cpcValorOrigem" data-cpc-origem="'+id+'" aria-label="'+esc('Consultar '+(spec.titulo||rotulos[spec.medida]||'registros de origem')+': '+valor)+'">'+esc(Number(valor).toLocaleString('pt-BR',{maximumFractionDigits:2}))+'</button>';
}
function vincular(id,valor,spec){const el=$(id);if(el)el.innerHTML=botao(valor,spec);}
function iniciar(){
  if(iniciado)return;iniciado=true;
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-cpc-origem]');if(!el)return;
    const a=acoes.get(el.dataset.cpcOrigem);if(a)abrir(a.spec,a.valor);
  });
}
global.CpcIndicadoresOrigem=Object.freeze({iniciar,configurar,reiniciar,botao,vincular,abrir,linhaFonte,linhasBo,filtrar,naturezasSql,buscaNatureza,territorio,medidaBo,emUnidade});
})(window);
