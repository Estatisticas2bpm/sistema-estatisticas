// Núcleo do conector MCP estatístico do SIE-CPC para o Muse (produção, somente leitura).
// Sem SQL livre e sem escrita. Agregados calculados com o mesmo código dos
// dashboards (vendor.mjs); BOs individuais com todos os campos cadastrados
// (listar_ocorrencias / detalhar_ocorrencia, autorizado pelo responsável do
// sistema); identidade visual das unidades para a capa dos relatórios.
import {carregarModulosDashboard} from './vendor.mjs';
import {LOGOS} from './logos.mjs';

export const VERSAO='1.4.0';
const M=carregarModulosDashboard();
const D=M.dashboard;
const R=M.relatorio; // auxiliares literais de relatorio.html (relatório padrão)
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const plain=o=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
const keysOk=(o,allowed,required=[])=>plain(o)&&Object.keys(o).every(k=>allowed.includes(k))&&required.every(k=>own(o,k));

// ---------------------------------------------------------------- períodos
const MAX_DIAS=366;
function dataValida(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const d=new Date(s+'T12:00:00Z');
  return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s&&s>='2000-01-01'&&s<='2100-12-31';
}
export function validarPeriodo(p){
  if(!keysOk(p,['inicio','fim'],['inicio','fim'])||!dataValida(p.inicio)||!dataValida(p.fim)||p.fim<p.inicio)throw new ErroEntrada('Período inválido: use {"inicio":"AAAA-MM-DD","fim":"AAAA-MM-DD"}.');
  const dias=Math.round((Date.parse(p.fim+'T12:00:00Z')-Date.parse(p.inicio+'T12:00:00Z'))/86400000)+1;
  if(dias>MAX_DIAS)throw new ErroEntrada('Período máximo de '+MAX_DIAS+' dias por consulta; para intervalos maiores, consulte por ano.');
  return {inicio:p.inicio,fim:p.fim,dias};
}
export class ErroEntrada extends Error{}

// ---------------------------------------------------------------- unidades
// Mesmo recorte de cpc-indicadores-dashboard.js: unidade_id OU
// subunidade_operacional_id dentro da árvore da unidade escolhida.
function descendentes(id,unidades){
  const achados=new Set(),fila=[String(id)];
  while(fila.length){
    const x=fila.shift();
    if(achados.has(x))continue;
    achados.add(x);
    unidades.filter(u=>String(u.parent_id||'')===x).forEach(u=>fila.push(String(u.id)));
  }
  return achados;
}
const siglaDe=u=>String(u?.sigla||'').trim().toUpperCase();
function acharUnidade(unidades,sigla){
  const k=String(sigla||'').trim().toUpperCase().replace(/º\s*/g,'').replace(/\s+/g,'');
  return unidades.find(u=>siglaDe(u).replace(/º\s*/g,'').replace(/\s+/g,'')===k)||null;
}
function filtroUnidade(unidades,sigla){
  if(sigla===undefined||sigla===null||String(sigla).trim().toUpperCase()==='CPC')return {sigla:'CPC',filtrar:rows=>rows||[]};
  const u=acharUnidade(unidades,sigla);
  if(!u)throw new ErroEntrada('Unidade desconhecida: '+String(sigla).slice(0,40)+'. Use consultar_dicionario.');
  const ids=descendentes(u.id,unidades);
  return {sigla:siglaDe(u),unidade:u,filtrar:rows=>(rows||[]).filter(x=>ids.has(String(x.unidade_id||''))||ids.has(String(x.subunidade_operacional_id||'')))};
}

// ---------------------------------------------------------------- dimensões
const DIAS=['DOMINGO','SEGUNDA-FEIRA','TERÇA-FEIRA','QUARTA-FEIRA','QUINTA-FEIRA','SEXTA-FEIRA','SÁBADO'];
const diaSemana=d=>d?DIAS[new Date(String(d).slice(0,10)+'T12:00:00').getDay()]:null;
function semanaIso(d){
  if(!d)return null;
  const t=new Date(String(d).slice(0,10)+'T12:00:00Z'),dia=(t.getUTCDay()+6)%7;
  t.setUTCDate(t.getUTCDate()-dia);
  return t.toISOString().slice(0,10);
}
const texto=campo=>x=>x[campo];
const DIM_OCORRENCIAS={
  natureza:{rotulo:'Natureza estatística (uma vez por BO e categoria, regra do dashboard), com bairros recorrentes e faixa etária dos infratores como no Top 15 do relatório',multi:o=>M.naturezas.nomes(o),extras:'natureza'},
  bairro:{rotulo:'Bairro informado no BO, normalizado como no dashboard',f:x=>D.normalizarBairro(x.bairro)},
  bairro_territorial:{rotulo:'Bairro oficial do território CPC',f:texto('territorio_bairro')},
  aisc:{rotulo:'AISC',f:texto('aisc')},
  sisc:{rotulo:'SISC',f:texto('sisc')},
  setor:{rotulo:'Setor territorial',f:texto('setor')},
  companhia:{rotulo:'Companhia',f:texto('companhia')},
  municipio:{rotulo:'Município',f:texto('municipio')},
  unidade:{rotulo:'Unidade lançadora',f:texto('unidade_sigla')},
  subunidade:{rotulo:'Subunidade operacional (BOPE)',f:texto('subunidade_operacional_sigla')},
  unidade_territorial:{rotulo:'Unidade responsável pelo território',f:texto('unidade_territorial_sigla')},
  turno:{rotulo:'Turno',f:x=>D.norm(x.turno)},
  dia_semana:{rotulo:'Dia da semana',f:x=>diaSemana(x.data_ocorrencia)},
  hora:{rotulo:'Hora inicial',f:x=>x.hora_inicial?String(x.hora_inicial).slice(0,2)+'h':null},
  dia:{rotulo:'Dia',f:x=>x.data_ocorrencia?String(x.data_ocorrencia).slice(0,10):null,tempo:'dia'},
  semana:{rotulo:'Semana (segunda-feira inicial)',f:x=>semanaIso(x.data_ocorrencia),tempo:'semana'},
  mes:{rotulo:'Mês',f:x=>x.data_ocorrencia?String(x.data_ocorrencia).slice(0,7):null,tempo:'mes'},
  ano:{rotulo:'Ano',f:x=>x.data_ocorrencia?String(x.data_ocorrencia).slice(0,4):null,tempo:'ano'},
  tipo_registro:{rotulo:'Tipo de registro',f:texto('tipo_registro')},
  status_atendimento:{rotulo:'Status do atendimento',f:texto('status_atendimento')},
  origem_acionamento:{rotulo:'Origem do acionamento',f:texto('origem_acionamento')},
  origem_ocorrencia:{rotulo:'Origem da ocorrência (BOPE)',f:texto('origem_ocorrencia')},
  disparo:{rotulo:'Houve disparo',f:texto('disparo')},
  auto_resistencia:{rotulo:'Auto de resistência',f:texto('auto_resistencia')},
  entorpecentes:{rotulo:'Apreensão de entorpecentes',f:texto('entorpecentes')},
  cavalaria_tipo_atividade:{rotulo:'Tipo de atividade da Cavalaria',f:texto('cavalaria_tipo_atividade')},
  cipa_area_tipo:{rotulo:'Tipo de área (CIPA)',f:texto('cipa_area_tipo')},
  escola:{rotulo:'Escola',f:x=>String(x.escola_nome||'').replace(/\s+/g,' ').trim()||null},
  // Ranking por comandante/VTR: nome, unidade e quantidade (relatório: "Ocorrências por comandantes de viaturas").
  comandante:{rotulo:'Comandante da VTR (normalizado como no relatório: "SGT PM X" = "SGT X")',operacional:'comandante'},
  vtr:{rotulo:'VTR (normalizada: maiúsculas, sem hífen/espaços e sem prefixo VTR)',operacional:'vtr'},
  // Relatório: "Ruas e avenidas com predominância de ocorrências".
  rua:{rotulo:'Rua / avenida (campo endereço, como no relatório), com turno e naturezas predominantes',f:x=>R.ehNaoInformadoRel(x.endereco)?null:R.S(x.endereco),extras:'rua'}
};
// Dimensões de pessoas: contam pessoas (listaPessoas do dashboard), não BOs.
const DIM_PESSOAS={
  sexo:{rotulo:'Sexo',f:p=>p.tipo==='ESTADO_RORAIMA'?'ESTADO DE RORAIMA':p.sexo},
  nacionalidade:{rotulo:'Nacionalidade',f:p=>p.tipo==='ESTADO_RORAIMA'?'ESTADO DE RORAIMA':p.nacionalidade},
  faixa_etaria:{rotulo:'Faixa etária (faixas do dashboard)',f:p=>p.tipo==='ESTADO_RORAIMA'?'ESTADO DE RORAIMA':D.faixas[D.faixa(p.idade)],todos:true},
  tipo:{rotulo:'Tipo (pessoa física ou Estado)',f:p=>p.tipo},
  // Igual às tabelas "Infratores/Vítimas por nacionalidade" do relatório padrão.
  nacionalidade_sexo:{rotulo:'País de origem e sexo, como no relatório (exclui nacionalidade não informada e sexo diferente de M/F)',relatorio:true,
    f:p=>{const n=R.normalizarNacionalidadeRel(p.nacionalidade),sx=R.normalizarSexoRel(p.sexo);return n==='NÃO INFORMADA'||!['M','F'].includes(sx)?null:n+' | '+sx}}
};
const DIM_TCOS={
  bairro:DIM_OCORRENCIAS.bairro,bairro_territorial:DIM_OCORRENCIAS.bairro_territorial,aisc:DIM_OCORRENCIAS.aisc,sisc:DIM_OCORRENCIAS.sisc,setor:DIM_OCORRENCIAS.setor,
  unidade:DIM_OCORRENCIAS.unidade,subunidade:DIM_OCORRENCIAS.subunidade,unidade_territorial:DIM_OCORRENCIAS.unidade_territorial,
  dia:{rotulo:'Dia',f:x=>x.data_tco?String(x.data_tco).slice(0,10):null,tempo:'dia'},
  semana:{rotulo:'Semana',f:x=>semanaIso(x.data_tco),tempo:'semana'},
  mes:{rotulo:'Mês',f:x=>x.data_tco?String(x.data_tco).slice(0,7):null,tempo:'mes'},
  ano:{rotulo:'Ano',f:x=>x.data_tco?String(x.data_tco).slice(0,4):null,tempo:'ano'},
  dia_semana:{rotulo:'Dia da semana',f:x=>diaSemana(x.data_tco)}
};

// ---------------------------------------------------------------- medidas
const somaCampo=campo=>({tipo:'soma',f:x=>D.num(x[campo])});
const contaSe=pred=>({tipo:'contagem',f:x=>pred(x)?1:0});
const sim=v=>String(v??'').trim().toUpperCase()==='SIM';
const MEDIDAS_OCORRENCIAS={
  ocorrencias:{rotulo:'Ocorrências (BOs/PPEs)',tipo:'contagem',f:()=>1},
  conducoes:{rotulo:'Conduções (regra estatística do dashboard)',...somaCampo('conducoes_operacionais')},
  prisoes:{rotulo:'Prisões',...somaCampo('numero_prisoes')},
  conduzidos:{rotulo:'Conduzidos',...somaCampo('numero_conduzidos')},
  orientacoes:{rotulo:'Orientações',...somaCampo('orientacoes')},
  foragidos:{rotulo:'Foragidos recapturados',...somaCampo('foragidos')},
  veiculos_restricao:{rotulo:'Veículos com restrição',...somaCampo('veiculos_restricao')},
  veiculos_recuperados:{rotulo:'Veículos recuperados',...somaCampo('veiculos_recuperados')},
  armas:{rotulo:'Armas de fogo apreendidas',...somaCampo('quantidade_armas')},
  armas_brancas:{rotulo:'Armas brancas apreendidas',...somaCampo('quantidade_arma_branca')},
  municoes:{rotulo:'Munições apreendidas',...somaCampo('quantidade_municoes')},
  autos_infracao:{rotulo:'Autos de infração (campo do BO)',...somaCampo('quantidade_autos_infracao')},
  ocorrencias_com_entorpecentes:{rotulo:'BOs com entorpecentes',...contaSe(x=>sim(x.entorpecentes))},
  ocorrencias_com_disparo:{rotulo:'BOs com disparo',...contaSe(x=>sim(x.disparo))},
  autos_resistencia:{rotulo:'BOs com auto de resistência',...contaSe(x=>sim(x.auto_resistencia))},
  autos_resistencia_com_morte:{rotulo:'Autos de resistência com morte',...contaSe(x=>sim(x.auto_resistencia_resultou_morte))},
  tatico_setorial:{rotulo:'BOs com Tático Setorial',...contaSe(x=>x.tatico_setorial===true)},
  ame:{rotulo:'BOs com AME',...contaSe(x=>x.ame===true)},
  ocorrencias_em_escolas:{rotulo:'BOs em escolas',...contaSe(x=>String(x.escola_nome||'').trim()!=='')},
  vitimas:{rotulo:'Vítimas (pessoas registradas)',tipo:'pessoas',papel:'vitima'},
  infratores:{rotulo:'Suspeitos/infratores (pessoas registradas)',tipo:'pessoas',papel:'infrator'}
};

// ---------------------------------------------------------------- filtros
const chave=v=>D.chaveOcorrencia(v);
const FILTROS={
  natureza:(o,v)=>M.naturezas.contem(o,v),
  bairro:(o,v)=>chave(D.normalizarBairro(o.bairro))===chave(D.normalizarBairro(v))||chave(o.territorio_bairro)===chave(v),
  aisc:(o,v)=>chave(o.aisc)===chave(v),
  sisc:(o,v)=>chave(o.sisc)===chave(v),
  setor:(o,v)=>chave(o.setor)===chave(v),
  turno:(o,v)=>chave(D.norm(o.turno))===chave(v),
  tipo_registro:(o,v)=>chave(o.tipo_registro)===chave(v),
  origem_acionamento:(o,v)=>chave(o.origem_acionamento)===chave(v),
  status_atendimento:(o,v)=>chave(o.status_atendimento)===chave(v),
  subunidade:(o,v)=>chave(o.subunidade_operacional_sigla)===chave(v)
};
function aplicarFiltros(rows,filtros,fonte){
  if(filtros===undefined)return rows;
  if(!plain(filtros))throw new ErroEntrada('filtros deve ser um objeto.');
  let out=rows;
  for(const [k,v] of Object.entries(filtros)){
    if(!own(FILTROS,k)||(fonte==='tcos'&&!['bairro','aisc','sisc','setor','subunidade'].includes(k)))throw new ErroEntrada('Filtro não suportado: '+k.slice(0,40));
    if(typeof v!=='string'||!v.trim()||v.length>120)throw new ErroEntrada('Valor de filtro inválido: '+k);
    out=out.filter(o=>FILTROS[k](o,v));
  }
  return out;
}

// ---------------------------------------------------------------- agregação
function agrupar(rows,{dim,medida,limite}){
  const grupos=new Map();let naoInformado=0;
  const add=(k,v)=>{
    if(D.ehNaoInformado(k)){naoInformado+=v;return}
    const s=String(k).trim();grupos.set(s,(grupos.get(s)||0)+v);
  };
  for(const x of rows){
    const v=medida.f(x);
    if(dim.multi){
      const nomes=dim.multi(x);
      if(!nomes.length)naoInformado+=v;
      nomes.forEach(n=>add(n,v));
    }else add(dim.f(x),v);
  }
  const ordenar=dim.tempo?(a,b)=>a[0].localeCompare(b[0]):(a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]);
  const todos=[...grupos.entries()].filter(([,v])=>dim.tempo||v!==0).sort(ordenar);
  return {grupos:todos.slice(0,limite).map(([categoria,valor])=>({categoria,valor:arred(valor)})),total_grupos:todos.length,nao_informado:arred(naoInformado)};
}
const arred=v=>Math.round(v*100)/100;
function preencherSerie(grupos,tempo,periodo){
  const mapa=new Map(grupos.map(g=>[g.categoria,g.valor])),out=[];
  const ini=new Date(periodo.inicio+'T12:00:00Z'),fim=new Date(periodo.fim+'T12:00:00Z');
  const chaveT=d=>tempo==='dia'?d.toISOString().slice(0,10):tempo==='mes'?d.toISOString().slice(0,7):tempo==='ano'?d.toISOString().slice(0,4):semanaIso(d.toISOString().slice(0,10));
  const vistos=new Set();
  for(const d=new Date(ini);d<=fim;d.setUTCDate(d.getUTCDate()+1)){
    const k=chaveT(d);if(vistos.has(k))continue;vistos.add(k);out.push({categoria:k,valor:mapa.get(k)||0});
  }
  return out;
}

// ---------------------------------------------------------------- critério de contagem
// "emitidos": registros lançados pela unidade ou subunidades (unidade lançadora ou
// subunidade operacional), todos os tipos de registro — critério dos painéis.
// "territorial": ocorrências no território da unidade (unidade_territorial_sigla),
// lançadas por qualquer unidade do CPC.
const CRITERIOS=['emitidos','territorial'];
const DESC_CRITERIO={
  emitidos:'Registros emitidos pela unidade (unidade lançadora ou subunidade operacional), todos os tipos de registro (BO, TS, AME etc.). É o critério dos painéis e do total de registros da unidade.',
  territorial:'Ocorrências territoriais: registradas no território da unidade (unidade territorial), por qualquer unidade do CPC.',
  somente_bo:'Somente registros do tipo BO emitidos pela unidade. É o número da linha "BO" em "Documentos e indicadores operacionais" do relatório padrão.'
};
function siglasTerritorio(escopo,unidades){
  if(escopo.sigla==='CPC')return null;
  const ids=descendentes(escopo.unidade.id,unidades);
  return new Set(unidades.filter(u=>ids.has(String(u.id))).map(siglaDe));
}
function basesContagem(todos,escopo,unidades,{incluirAtividades,filtros,fonte}){
  const semAtiv=rows=>fonte==='ocorrencias'&&!incluirAtividades?rows.filter(x=>x.cavalaria_classe_registro!=='ATIVIDADE'):rows;
  const emitidos=aplicarFiltros(semAtiv(escopo.filtrar(todos)),filtros,fonte);
  const siglas=siglasTerritorio(escopo,unidades);
  const territorial=siglas?aplicarFiltros(semAtiv(todos.filter(x=>siglas.has(String(x.unidade_territorial_sigla||'').trim().toUpperCase()))),filtros,fonte):null;
  return {emitidos,territorial:territorial&&territorial.length?territorial:(siglas?[]:null),temTerritorio:!!siglas&&todos.some(x=>siglas.has(String(x.unidade_territorial_sigla||'').trim().toUpperCase()))};
}
function resumoCriterio(bases,usado,somar,fonte){
  const out={usado,descricao:DESC_CRITERIO[usado],totais:{registros_emitidos_pela_unidade:arred(somar(bases.emitidos))}};
  if(fonte==='ocorrencias'){
    const porTipo={};for(const x of bases.emitidos){const t=String(x.tipo_registro||'NÃO INFORMADO').trim().toUpperCase();porTipo[t]=arred((porTipo[t]||0)+somar([x]))}
    out.totais.somente_bo_emitidos=arred(somar(bases.emitidos.filter(x=>String(x.tipo_registro||'').trim().toUpperCase()==='BO')));
    out.totais.por_tipo_registro=porTipo;
  }
  out.totais.ocorrencias_territoriais=bases.temTerritorio?arred(somar(bases.territorial||[])):null;
  out.rotulos={registros_emitidos_pela_unidade:DESC_CRITERIO.emitidos,...(fonte==='ocorrencias'?{somente_bo_emitidos:DESC_CRITERIO.somente_bo}:{}),ocorrencias_territoriais:bases.temTerritorio?DESC_CRITERIO.territorial:'Não se aplica: a unidade não tem território próprio.'};
  out.orientacao='Ao citar números, informe o critério. Se "total" divergir de outro documento, compare com os demais totais rotulados acima.';
  return out;
}

// Agrupamento por comandante/VTR com nome exibido, unidade e quantidade.
function chaveVtr(v){return R.chaveEstatisticaRel(v).replace(/^VTR\b\s*/,'').replace(/\s+/g,'')}
function agruparOperacional(rows,tipo,medida,limite){
  const grupos=new Map();let naoInformado=0;
  for(const x of rows){
    const bruto=tipo==='comandante'?x.comandante:x.vtr,v=medida.f(x);
    if(R.ehNaoInformadoRel(bruto)){naoInformado+=v;continue}
    const k=tipo==='comandante'?R.chaveComandanteRel(bruto):chaveVtr(bruto);
    if(!k){naoInformado+=v;continue}
    const rot=tipo==='comandante'?R.rotuloComandanteRel(bruto):R.S(bruto).toUpperCase();
    let g=grupos.get(k);if(!g){g={valor:0,rotulos:{},unidades:{}};grupos.set(k,g)}
    g.valor+=v;g.rotulos[rot]=(g.rotulos[rot]||0)+1;const u=x.unidade_sigla||'NÃO INFORMADA';g.unidades[u]=(g.unidades[u]||0)+1;
  }
  const mais=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR'));
  const todos=[...grupos.entries()].map(([chave,g])=>{const us=mais(g.unidades);return {categoria:mais(g.rotulos)[0][0],nome:mais(g.rotulos)[0][0],unidade:us[0][0],valor:arred(g.valor),
    ...(us.length>1?{unidades:us.map(([sigla,registros])=>({sigla,registros}))}:{}),...(Object.keys(g.rotulos).length>1?{grafias_unificadas:Object.keys(g.rotulos).sort()}:{})}})
    .filter(g=>g.valor!==0).sort((a,b)=>b.valor-a.valor||a.nome.localeCompare(b.nome,'pt-BR'));
  return {grupos:todos.slice(0,limite),total_grupos:todos.length,nao_informado:arred(naoInformado)};
}
// Colunas extras do relatório padrão para natureza (Top 15) e rua.
function extrasGrupo(tipo,categoria,rows){
  if(tipo==='natureza'){
    const g=rows.filter(y=>R.naturezasOcorrenciaRel(y).includes(categoria)),ages=g.map(y=>R.N(y.infrator_idade)).filter(Boolean);
    return {bairros_recorrentes:R.rank(g,'bairro',2).map(z=>z[0]),faixa_etaria_infratores:ages.length?Math.min(...ages)+' a '+Math.max(...ages)+' anos':'NI'};
  }
  if(tipo==='rua'){
    const g=rows.filter(y=>R.S(y.endereco)===categoria);
    return {turno_predominante:R.rank(g,'turno',1)[0]?.[0]||'NI',naturezas_predominantes:R.rankNaturezasRel(g,2).map(z=>z[0])};
  }
  return {};
}

const FONTES=['ocorrencias','tcos'];
function validarConsulta(a,extra=[]){
  const campos=['fonte','unidade','medida','agrupar_por','filtros','limite','incluir_atividades_cavalaria','criterio',...extra];
  if(!plain(a)||!Object.keys(a).every(k=>campos.includes(k)))throw new ErroEntrada('Parâmetro não suportado. Use consultar_dicionario.');
  const fonte=a.fonte===undefined?'ocorrencias':a.fonte;
  if(!FONTES.includes(fonte))throw new ErroEntrada('fonte deve ser ocorrencias ou tcos.');
  const medidaNome=a.medida===undefined?(fonte==='tcos'?'tcos':'ocorrencias'):a.medida;
  if(fonte==='tcos'&&medidaNome!=='tcos')throw new ErroEntrada('Para fonte tcos, a medida é tcos.');
  if(fonte==='ocorrencias'&&!own(MEDIDAS_OCORRENCIAS,medidaNome))throw new ErroEntrada('Medida desconhecida: '+String(medidaNome).slice(0,40));
  const medida=fonte==='tcos'?{rotulo:'TCOs',tipo:'contagem',f:()=>1}:MEDIDAS_OCORRENCIAS[medidaNome];
  let dim=null,dimNome=a.agrupar_por;
  if(dimNome!==undefined){
    if(typeof dimNome!=='string')throw new ErroEntrada('agrupar_por inválido.');
    if(medida.tipo==='pessoas'){if(!own(DIM_PESSOAS,dimNome))throw new ErroEntrada('Para vítimas/infratores, agrupe por: '+Object.keys(DIM_PESSOAS).join(', '));dim=DIM_PESSOAS[dimNome]}
    else{const tab=fonte==='tcos'?DIM_TCOS:DIM_OCORRENCIAS;if(!own(tab,dimNome))throw new ErroEntrada('Dimensão desconhecida: '+dimNome.slice(0,40)+(own(DIM_PESSOAS,dimNome)?' (use medida vitimas ou infratores)':''));dim=tab[dimNome]}
  }
  const criterio=a.criterio===undefined?'emitidos':a.criterio;
  if(!CRITERIOS.includes(criterio))throw new ErroEntrada('criterio deve ser emitidos ou territorial.');
  const limite=a.limite===undefined?50:a.limite;
  if(!Number.isSafeInteger(limite)||limite<1||limite>500)throw new ErroEntrada('limite deve ser inteiro entre 1 e 500.');
  if(a.incluir_atividades_cavalaria!==undefined&&typeof a.incluir_atividades_cavalaria!=='boolean')throw new ErroEntrada('incluir_atividades_cavalaria deve ser booleano.');
  if(a.unidade!==undefined&&(typeof a.unidade!=='string'||a.unidade.length>40))throw new ErroEntrada('unidade inválida.');
  return {fonte,medidaNome,medida,dimNome,dim,limite,filtros:a.filtros,unidade:a.unidade,incluirAtividades:a.incluir_atividades_cavalaria===true,criterio};
}

async function calcular(leitor,q,periodo){
  const unidades=await leitor.unidades();
  const escopo=filtroUnidade(unidades,q.unidade);
  const todos=q.fonte==='tcos'?await leitor.tcos(periodo.inicio,periodo.fim):await leitor.ocorrencias(periodo.inicio,periodo.fim);
  const bases=basesContagem(todos,escopo,unidades,{incluirAtividades:q.incluirAtividades,filtros:q.filtros,fonte:q.fonte});
  if(q.criterio==='territorial'&&!bases.temTerritorio)throw new ErroEntrada('A unidade '+escopo.sigla+' não tem território próprio; use criterio=emitidos.');
  const rows=q.criterio==='territorial'?bases.territorial:bases.emitidos;
  const atividadesExcluidas=q.fonte==='ocorrencias'&&!q.incluirAtividades?escopo.filtrar(todos).filter(x=>x.cavalaria_classe_registro==='ATIVIDADE').length:0;
  // Pessoas: listaPessoas do dashboard; nacionalidade_sexo usa pessoasRelatorio do relatório padrão.
  const pessoas=(r,papel,rel)=>rel?R.pessoasRelatorio(r,papel):D.listaPessoas(r,papel);
  const ehPessoas=q.medida.tipo==='pessoas',rel=ehPessoas&&q.dim?.relatorio===true;
  const medida=ehPessoas?{...q.medida,f:()=>1}:q.medida;
  const somar=r=>(ehPessoas?pessoas(r,q.medida.papel,rel):r).reduce((t,x)=>t+medida.f(x),0);
  const base=ehPessoas?pessoas(rows,q.medida.papel,rel):rows;
  const total=arred(base.reduce((t,x)=>t+medida.f(x),0));
  const out={fonte:q.fonte,unidade:escopo.sigla,periodo:{inicio:periodo.inicio,fim:periodo.fim},medida:q.medidaNome,medida_descricao:q.medida.rotulo,total,
    criterio:resumoCriterio(bases,q.criterio,somar,q.fonte)};
  if(q.fonte==='ocorrencias'){out.registros_considerados=rows.length;out.atividades_cavalaria_excluidas=atividadesExcluidas}
  if(q.dim){
    out.agrupado_por=q.dimNome;out.agrupamento_descricao=q.dim.rotulo;
    if(q.dim.operacional){
      const g=agruparOperacional(rows,q.dim.operacional,medida,q.limite);
      out.grupos=g.grupos;out.total_grupos=g.total_grupos;out.nao_informado=g.nao_informado;
      out.observacao='Ranking com nome exibido (grafia mais frequente), unidade predominante e quantidade; grafias da mesma pessoa/VTR são unificadas.';
    }else{
      const g=agrupar(base,{dim:q.dim,medida,limite:q.dim.tempo?100000:q.limite});
      out.grupos=q.dim.tempo?preencherSerie(g.grupos,q.dim.tempo,periodo):g.grupos;
      out.total_grupos=q.dim.tempo?out.grupos.length:g.total_grupos;out.nao_informado=g.nao_informado;
      if(q.dim.extras)out.grupos=out.grupos.map(x=>({...x,...extrasGrupo(q.dim.extras,x.categoria,rows)}));
      if(q.dimNome==='natureza')out.observacao='Um BO com várias naturezas conta uma vez em cada categoria; a soma dos grupos pode superar o total. faixa_etaria_infratores e bairros_recorrentes seguem o Top 15 do relatório padrão.';
    }
  }
  return out;
}

// ---------------------------------------------------------------- ferramentas
const ESPECIALIZADAS=['CIPA','CIPG','GIRO','CAVALARIA','CIPTUR'];
async function lerEspecializada(leitor,tipo,p){
  try{return {status:'ok',data:await leitor.especializada(tipo,p.inicio,p.fim)}}
  catch(e){if(e instanceof ErroEntrada)throw e;return {status:'erro'}}
}
function valoresCiptur(autos){
  const a=autos||[],comValor=a.filter(x=>x.valor_snapshot!==null&&x.valor_snapshot!==undefined&&x.valor_snapshot!=='');
  return {valor_total_multas_reais:arred(comValor.reduce((t,x)=>t+D.num(x.valor_snapshot),0)),autos_com_valor:comValor.length,autos_sem_valor:a.length-comValor.length,
    pontos_total:a.reduce((t,x)=>t+D.num(x.pontos_snapshot),0),testes_etilometro:a.filter(x=>x.houve_teste_etilometro===true).length,
    fonte_valor:'valor_snapshot de ciptur_autos_infracao (valor da infração gravado no auto)'};
}
// Totais rotulados por critério para os cartões (Ocorrências = registros emitidos, sem atividades da Cavalaria).
function criterioCartao(occ,u,unidades){
  const escopo=siglaDe(u)==='CPC'?{sigla:'CPC',filtrar:r=>r||[]}:{sigla:siglaDe(u),unidade:u,filtrar:r=>{const ids=descendentes(u.id,unidades);return (r||[]).filter(x=>ids.has(String(x.unidade_id||''))||ids.has(String(x.subunidade_operacional_id||'')))}};
  const c=resumoCriterio(basesContagem(occ,escopo,unidades,{incluirAtividades:false,fonte:'ocorrencias'}),'emitidos',r=>r.length,'ocorrencias');
  return {...c,observacao:'O cartão "Ocorrências" usa registros_emitidos_pela_unidade (todos os tipos de registro, sem atividades da Cavalaria).'};
}
async function indicadoresCpc(leitor,args){
  if(!keysOk(args,['inicio','fim','unidade'],['inicio','fim']))throw new ErroEntrada('Use inicio, fim e, opcionalmente, unidade.');
  const p=validarPeriodo({inicio:args.inicio,fim:args.fim});
  const [unidades,occ,tcos]=await Promise.all([leitor.unidades(),leitor.ocorrencias(p.inicio,p.fim),leitor.tcos(p.inicio,p.fim)]);
  // Seleção de cartões idêntica a renderizarPainel (cpc-indicadores-dashboard.js).
  const cpc=unidades.find(u=>siglaDe(u)==='CPC');
  const bope=unidades.find(u=>siglaDe(u)==='BOPE');
  const subBope=bope?unidades.filter(u=>String(u.parent_id)===String(bope.id)&&String(u.tipo||'').toUpperCase()==='SUBUNIDADE').sort((a,b)=>String(a.sigla).localeCompare(String(b.sigla),'pt-BR')):[];
  let visiveis;
  if(args.unidade!==undefined&&String(args.unidade).trim().toUpperCase()!=='CPC'){
    const sel=acharUnidade(unidades,args.unidade);
    if(!sel)throw new ErroEntrada('Unidade desconhecida. Use consultar_dicionario.');
    visiveis=String(sel.id)===String(bope?.id)?[sel,...subBope]:[sel];
  }else{
    visiveis=unidades.filter(u=>String(u.parent_id)===String(cpc?.id)).flatMap(u=>String(u.id)===String(bope?.id)?[u,...subBope]:[u]);
  }
  const precisa=new Set(visiveis.map(siglaDe).filter(s=>ESPECIALIZADAS.includes(s)));
  const extras={};
  await Promise.all([...precisa].map(async t=>{extras[t]=await lerEspecializada(leitor,t,p)}));
  const cartoes=visiveis.map(u=>{
    const ids=descendentes(u.id,unidades),filtrar=rows=>(rows||[]).filter(x=>ids.has(String(x.unidade_id||''))||ids.has(String(x.subunidade_operacional_id||'')));
    const sigla=siglaDe(u);
    let extra=extras[sigla]||{status:'indisponivel'};
    if(extra.status==='ok'&&Array.isArray(extra.data))extra={status:'ok',data:filtrar(extra.data)};
    else if(extra.status==='ok'&&sigla==='CIPG'&&extra.data?.servicos){
      const servicos=filtrar(extra.data.servicos),sids=new Set(servicos.map(x=>String(x.id)));
      extra={status:'ok',data:{servicos,eventos:(extra.data.eventos||[]).filter(x=>sids.has(String(x.servico_id)))}};
    }
    const cards=M.indicadores.cards(sigla,filtrar(occ),filtrar(tcos),extra);
    return {unidade:sigla,nome:u.nome||sigla,indicadores:cards.map(k=>({rotulo:k.rotulo,valor:k.valor==null?null:arred(Number(k.valor)),fonte:k.fonte})),
      criterio_contagem:criterioCartao(occ,u,unidades),
      ...(sigla==='CIPTUR'&&extra.status==='ok'?{multas_transito:valoresCiptur(extra.data)}:{}),
      ...(extra.status==='erro'?{aviso:'Fonte especializada indisponível nesta consulta; valores nulos não significam zero.'}:{})};
  });
  const consolidado=M.indicadores.cards('CPC',occ,tcos,null).map(k=>({rotulo:k.rotulo,valor:k.valor,fonte:k.fonte}));
  return {periodo:{inicio:p.inicio,fim:p.fim},cpc_consolidado:consolidado,criterio_contagem_cpc:criterioCartao(occ,cpc,unidades),unidades:cartoes,
    observacao:'Mesmos cartões do painel do CPC. Recortes de subunidades do BOPE repetem BOs do BOPE e não devem ser somados. Serviços, abordagens e fiscalizações têm datas e fontes próprias e não são somados às ocorrências.'};
}

const DIM_ESPECIAL={
  GIRO:{bairro:x=>D.normalizarBairro(x.bairro),tipo_abordagem:x=>x.tipo_abordagem,mes:x=>x.registrado_em?new Date(new Date(x.registrado_em).getTime()-4*3600000).toISOString().slice(0,7):null},
  CAVALARIA:{tipo_policiamento:x=>x.tipo_policiamento,contexto_atividade:x=>x.contexto_atividade,bairro:x=>D.normalizarBairro(x.bairro),mes:x=>String(x.data_servico||'').slice(0,7)||null},
  CIPTUR:{codigo_infracao:x=>x.codigo_infracao,infracao:x=>x.codigo_infracao?String(x.codigo_infracao)+(x.descricao_snapshot?' - '+x.descricao_snapshot:''):null,gravidade:x=>x.gravidade_snapshot,
    agente:x=>x.agente_nome_snapshot||x.agente_codigo_snapshot,unidade:null,tipo_veiculo_removido:x=>x.houve_remocao===true?x.tipo_veiculo_removido:null,
    dia:x=>String(x.data_infracao||'').slice(0,10)||null,mes:x=>String(x.data_infracao||'').slice(0,7)||null},
  CIPG:{instituicao:x=>x.instituicao,situacao:x=>x.situacao,modalidade:x=>x.modalidade,tipo_evento:null,mes:x=>String(x.data_servico||'').slice(0,7)||null},
  CIPA:{especie:null,mes_fauna:null}
};
async function indicadoresEspecializados(leitor,args){
  if(!keysOk(args,['unidade','inicio','fim','agrupar_por'],['unidade','inicio','fim']))throw new ErroEntrada('Use unidade, inicio, fim e, opcionalmente, agrupar_por.');
  const tipo=String(args.unidade).trim().toUpperCase();
  if(!ESPECIALIZADAS.includes(tipo))throw new ErroEntrada('unidade deve ser uma de: '+ESPECIALIZADAS.join(', '));
  const p=validarPeriodo({inicio:args.inicio,fim:args.fim});
  if(args.agrupar_por!==undefined&&!own(DIM_ESPECIAL[tipo],args.agrupar_por))throw new ErroEntrada('Para '+tipo+', agrupe por: '+Object.keys(DIM_ESPECIAL[tipo]).join(', '));
  const unidades=await leitor.unidades();
  const escopo=filtroUnidade(unidades,tipo);
  const fonte=await lerEspecializada(leitor,tipo,p);
  if(fonte.status!=='ok')return {unidade:tipo,periodo:{inicio:p.inicio,fim:p.fim},estado:'indisponivel',aviso:'Fonte especializada não pôde ser lida agora; não interpretar como zero.'};
  let extra=fonte;
  if(Array.isArray(fonte.data))extra={status:'ok',data:escopo.filtrar(fonte.data)};
  else if(tipo==='CIPG'){const servicos=escopo.filtrar(fonte.data.servicos),sids=new Set(servicos.map(x=>String(x.id)));extra={status:'ok',data:{servicos,eventos:(fonte.data.eventos||[]).filter(x=>sids.has(String(x.servico_id)))}}}
  const occ=escopo.filtrar(await leitor.ocorrencias(p.inicio,p.fim)),tcos=escopo.filtrar(await leitor.tcos(p.inicio,p.fim));
  const cards=M.indicadores.cards(tipo,occ,tcos,extra).map(k=>({rotulo:k.rotulo,valor:k.valor==null?null:arred(Number(k.valor)),fonte:k.fonte}));
  let detalhes;
  if(tipo==='CIPA')detalhes=M.cipa.indicadores(occ.filter(x=>x.cavalaria_classe_registro!=='ATIVIDADE'),extra.data);
  else if(tipo==='CIPG')detalhes=M.cipg.indicadores(extra.data);
  else if(tipo==='GIRO')detalhes=M.indicadores.giro(extra.data);
  else if(tipo==='CIPTUR')detalhes={...M.indicadores.ciptur(extra.data),...valoresCiptur(extra.data)};
  else detalhes={...M.indicadores.cavalaria(extra.data),aviso:'Serviços legados da Cavalaria; a fonte principal são os BOs/PPEs do cadastro unificado (cartões acima).'};
  const serie=M.cpc.serieEspecializada(tipo,extra,p.inicio,p.fim);
  const out={unidade:tipo,periodo:{inicio:p.inicio,fim:p.fim},indicadores:cards,
    ...(tipo==='CIPTUR'?{valor_total_multas_reais:detalhes.valor_total_multas_reais}:{}),
    criterio_contagem:criterioCartao(await leitor.ocorrencias(p.inicio,p.fim),escopo.unidade,unidades),detalhes,serie:serie?{rotulo:serie.rotulo,agrupamento:serie.agrupamento,pontos:serie.series}:null};
  if(args.agrupar_por!==undefined){
    let rows,f,peso=()=>1;
    if(tipo==='CIPA'){rows=extra.data.fauna||[];peso=x=>D.num(x.quantidade);f=args.agrupar_por==='especie'?x=>x.nome_comum:x=>String(x.data_registro||'').slice(0,7)||null}
    else if(tipo==='CIPG'&&args.agrupar_por==='tipo_evento'){rows=extra.data.eventos||[];f=x=>x.tipo_evento}
    else if(tipo==='CIPTUR'&&args.agrupar_por==='unidade'){const sig=new Map(unidades.map(u=>[String(u.id),siglaDe(u)]));rows=Array.isArray(fonte.data)?fonte.data:[];f=x=>sig.get(String(x.unidade_id||''))||null}
    else{rows=tipo==='CIPG'?extra.data.servicos:extra.data;f=DIM_ESPECIAL[tipo][args.agrupar_por]}
    const g=agrupar(rows,{dim:{f},medida:{f:peso},limite:100});
    out.agrupado_por=args.agrupar_por;out.grupos=g.grupos;out.nao_informado=g.nao_informado;
    if(tipo==='CIPTUR'){
      // Cada grupo traz quantidade de autos (valor) e soma em reais das multas.
      const reais=agrupar(rows,{dim:{f},medida:{f:x=>D.num(x.valor_snapshot)},limite:100000});
      const m=new Map(reais.grupos.map(x=>[x.categoria,x.valor]));
      out.grupos=g.grupos.map(x=>({categoria:x.categoria,valor:x.valor,autos:x.valor,valor_multas_reais:m.get(x.categoria)||0}));
      out.observacao='Em cada grupo, autos = quantidade de autos e valor_multas_reais = soma do valor das multas.';
    }
  }
  return out;
}

async function estatisticas(leitor,args){
  const {inicio,fim,...resto}=plain(args)?args:{};
  const p=validarPeriodo({inicio,fim});
  return calcular(leitor,validarConsulta(resto),p);
}
async function serieTemporal(leitor,args){
  if(!plain(args))throw new ErroEntrada('Argumentos inválidos.');
  const {inicio,fim,granularidade='mes',...resto}=args;
  if(!['dia','semana','mes','ano'].includes(granularidade))throw new ErroEntrada('granularidade: dia, semana, mes ou ano.');
  if(own(resto,'agrupar_por'))throw new ErroEntrada('Em serie_temporal use granularidade, não agrupar_por.');
  const p=validarPeriodo({inicio,fim});
  const q=validarConsulta({...resto,agrupar_por:granularidade});
  return calcular(leitor,q,p);
}
async function compararPeriodos(leitor,args){
  if(!plain(args)||!own(args,'atual')||!own(args,'anterior'))throw new ErroEntrada('Informe atual e anterior como {"inicio","fim"}.');
  const {atual,anterior,...resto}=args;
  const pa=validarPeriodo(atual),pb=validarPeriodo(anterior);
  const q=validarConsulta(resto);
  if(q.dim?.tempo)throw new ErroEntrada('Para comparar no tempo, use agrupamentos não temporais.');
  const [a,b]=await Promise.all([calcular(leitor,q,pa),calcular(leitor,q,pb)]);
  const varia=(x,y)=>({atual:x,anterior:y,diferenca:arred(x-y),variacao_percentual:y?arred((x-y)/y*100):null});
  const out={fonte:q.fonte,unidade:a.unidade,medida:q.medidaNome,medida_descricao:q.medida.rotulo,periodo_atual:a.periodo,periodo_anterior:b.periodo,total:varia(a.total,b.total)};
  if(q.dim){
    const mb=new Map((b.grupos||[]).map(g=>[g.categoria,g.valor]));
    const ma=new Map((a.grupos||[]).map(g=>[g.categoria,g.valor]));
    const cats=[...new Set([...ma.keys(),...mb.keys()])];
    out.agrupado_por=q.dimNome;
    out.grupos=cats.map(c=>({categoria:c,...varia(ma.get(c)||0,mb.get(c)||0)})).sort((x,y)=>y.atual-x.atual||y.anterior-x.anterior||x.categoria.localeCompare(y.categoria)).slice(0,q.limite);
    out.observacao='Grupos limitados aos maiores de cada período (limite '+q.limite+').';
  }
  return out;
}
// ---------------------------------------------------------------- BOs individuais
// Autorizado pelo responsável do sistema: todos os campos cadastrados do BO,
// inclusive histórico, observações, componentes da guarnição e pessoas.
export const MAX_LISTA=100,MAX_COMPLETO=20;
const txt=v=>{const t=String(v??'').replace(/\s+/g,' ').trim();return t&&!D.ehNaoInformado(t)?t:null};
const coord=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null};
const ordemBo=o=>String(o.data_ocorrencia||'').slice(0,10)+' '+String(o.hora_inicial||'').slice(0,8);
async function listarOcorrencias(leitor,args){
  const campos=['inicio','fim','unidade','filtros','numero_bo','endereco','limite','pagina','incluir_atividades_cavalaria','completo','criterio'];
  if(!plain(args)||!Object.keys(args).every(k=>campos.includes(k)))throw new ErroEntrada('Parâmetro não suportado em listar_ocorrencias. Use: '+campos.join(', ')+'.');
  const p=validarPeriodo({inicio:args.inicio,fim:args.fim});
  const teto=args.completo===true?MAX_COMPLETO:MAX_LISTA;
  const limite=args.limite===undefined?Math.min(50,teto):args.limite;
  if(!Number.isSafeInteger(limite)||limite<1||limite>teto)throw new ErroEntrada('limite deve ser inteiro entre 1 e '+teto+(args.completo===true?' com completo=true':'')+'; use pagina para ver o restante.');
  const pagina=args.pagina===undefined?1:args.pagina;
  if(!Number.isSafeInteger(pagina)||pagina<1||pagina>100000)throw new ErroEntrada('pagina deve ser inteiro a partir de 1.');
  for(const k of ['numero_bo','endereco'])if(args[k]!==undefined&&(typeof args[k]!=='string'||!args[k].trim()||args[k].length>120))throw new ErroEntrada(k+' inválido.');
  if(args.unidade!==undefined&&(typeof args.unidade!=='string'||args.unidade.length>40))throw new ErroEntrada('unidade inválida.');
  if(args.incluir_atividades_cavalaria!==undefined&&typeof args.incluir_atividades_cavalaria!=='boolean')throw new ErroEntrada('incluir_atividades_cavalaria deve ser booleano.');
  if(args.completo!==undefined&&typeof args.completo!=='boolean')throw new ErroEntrada('completo deve ser booleano.');
  const criterio=args.criterio===undefined?'emitidos':args.criterio;
  if(!CRITERIOS.includes(criterio))throw new ErroEntrada('criterio deve ser emitidos ou territorial.');
  const unidades=await leitor.unidades();
  const escopo=filtroUnidade(unidades,args.unidade);
  const todos=await leitor.ocorrencias(p.inicio,p.fim);
  const bases=basesContagem(todos,escopo,unidades,{incluirAtividades:args.incluir_atividades_cavalaria===true,filtros:args.filtros,fonte:'ocorrencias'});
  if(criterio==='territorial'&&!bases.temTerritorio)throw new ErroEntrada('A unidade '+escopo.sigla+' não tem território próprio; use criterio=emitidos.');
  let rows=criterio==='territorial'?bases.territorial:bases.emitidos;
  const atividadesExcluidas=args.incluir_atividades_cavalaria!==true?escopo.filtrar(todos).filter(x=>x.cavalaria_classe_registro==='ATIVIDADE').length:0;
  if(args.numero_bo!==undefined){const k=chave(args.numero_bo.trim());rows=rows.filter(o=>chave(o.numero_bo||'').includes(k))}
  if(args.endereco!==undefined){const k=chave(args.endereco.trim());rows=rows.filter(o=>chave(o.endereco_formatado||'').includes(k)||chave(o.endereco||'').includes(k))}
  rows=[...rows].sort((a,b)=>ordemBo(b).localeCompare(ordemBo(a))||String(b.numero_bo||'').localeCompare(String(a.numero_bo||'')));
  const ini=(pagina-1)*limite,sel=rows.slice(ini,ini+limite);
  let completos=null;
  if(args.completo===true&&sel.length){const r=await leitor.completas(sel.map(o=>String(o.id)));completos=new Map(r.map(x=>[String(x.id),x]))}
  return {periodo:{inicio:p.inicio,fim:p.fim},unidade:escopo.sigla,total_encontrado:rows.length,criterio:resumoCriterio(bases,criterio,r=>r.length,'ocorrencias'),pagina,por_pagina:limite,total_paginas:Math.ceil(rows.length/limite),
    atividades_cavalaria_excluidas:atividadesExcluidas,
    ocorrencias:sel.map(o=>({
      numero_bo:txt(o.numero_bo),data:o.data_ocorrencia?String(o.data_ocorrencia).slice(0,10):null,hora:o.hora_inicial?String(o.hora_inicial).slice(0,5):null,
      naturezas:M.naturezas.nomes(o),natureza_registrada:txt(o.ocorrencia),tipo_registro:txt(o.tipo_registro),status_atendimento:txt(o.status_atendimento),
      unidade:txt(o.unidade_sigla),subunidade:txt(o.subunidade_operacional_sigla),unidade_territorial:txt(o.unidade_territorial_sigla),
      bairro:txt(o.bairro),bairro_territorial:txt(o.territorio_bairro),aisc:txt(o.aisc),
      endereco:txt(o.endereco_formatado)||txt(o.endereco),latitude:coord(o.latitude),longitude:coord(o.longitude),
      comandante:txt(o.comandante),vtr:txt(o.vtr),
      ...(completos?{registro_completo:completos.get(String(o.id))||null}:{})
    })),
    observacao:'Ordenado do mais recente para o mais antigo. Use completo=true (ou detalhar_ocorrencia) para todos os campos cadastrados, inclusive histórico, observações e pessoas envolvidas.'};
}

// Registro completo de um BO: todas as colunas da tabela ocorrencias (exceto
// controle técnico de sincronização) e os registros vinculados (TCO, CIPA).
async function detalharOcorrencia(leitor,args){
  if(!keysOk(args,['numero_bo','id'])||(args.numero_bo===undefined)===(args.id===undefined))throw new ErroEntrada('Informe numero_bo ou id (apenas um).');
  const v=args.numero_bo??args.id;
  if(typeof v!=='string'||!v.trim()||v.length>120)throw new ErroEntrada('Valor inválido.');
  if(args.id!==undefined&&!/^[0-9a-f-]{36}$/i.test(v.trim()))throw new ErroEntrada('id deve ser um UUID.');
  const ids=args.id!==undefined?[v.trim().toLowerCase()]:(await leitor.buscarBo(v.trim())).map(String);
  if(!ids.length)return {encontrados:0,registros:[],observacao:'Nenhum BO encontrado no universo do CPC com esse número.'};
  const [regs,vinc]=await Promise.all([leitor.completas(ids),leitor.vinculos(ids)]);
  const porOc=new Map();
  for(const x of vinc){const k=String(x.ocorrencia_id||'');if(!porOc.has(k))porOc.set(k,{});const g=porOc.get(k);(g[x.tipo]||(g[x.tipo]=[])).push(x.r)}
  return {encontrados:regs.length,registros:regs.map(r=>({...r,vinculados:porOc.get(String(r.id))||{}})),
    observacao:regs.length>=20?'Mostrando os 20 mais recentes que contêm esse número; refine a busca.':undefined};
}

// ---------------------------------------------------------------- identidade visual
const SITE='https://estatisticas2bpm.github.io/sistema-estatisticas/';
const LEMA='“Amazônia: Patrimônio dos Brasileiros”';
const MODELOS={
  TERRITORIAL:{titulo:'RELATÓRIO DE ANÁLISE DE DADOS ESTATÍSTICOS',secoes:[
    '1. DOCUMENTAÇÕES EMITIDAS PELA UNIDADE — Documentos e indicadores operacionais (BO, Tático Setorial, AME - Maria da Penha / Violência Doméstica, TCO)',
    '2. PRINCIPAIS TIPOS DE OCORRÊNCIAS NA UNIDADE OPERACIONAL — Classificação das ocorrências - Top 15 (item, descrição, frequência, bairros recorrentes, faixa etária); gráfico das principais ocorrências; volume das ocorrências / principais bairros; gráfico dos principais bairros; quadro por dias da semana / turno; gráficos por dia e turno; ruas e avenidas com predominância de ocorrências; infratores e vítimas por nacionalidade',
    '3. INFORMAÇÕES GERAIS SOBRE ATUAÇÕES DA UNIDADE — Armas e munições; entorpecentes, arma branca, trânsito e resistência; ocorrências por comandantes de viaturas',
    '4. MÍDIAS DE DADOS ESTATÍSTICOS DE PRODUTIVIDADE — conduções, orientações, foragidos capturados, descumprimento de cautelares, ocorrências com armas/drogas/veículos recuperados']},
  CPC:{titulo:'RELATÓRIO DE ANÁLISE DE DADOS ESTATÍSTICOS',secoes:[
    '1. INDICADORES CONSOLIDADOS DO CPC — cartões de indicadores_cpc (consolidado)',
    '2. INDICADORES POR UNIDADE — um quadro por unidade subordinada (indicadores_cpc por unidade); recortes das subunidades do BOPE não somam ao total',
    '3. PRINCIPAIS TIPOS DE OCORRÊNCIAS E BAIRROS — Top 15 naturezas, bairros, dias da semana e turnos',
    '4. EVOLUÇÃO NO PERÍODO — série mensal e comparação com o período anterior',
    '5. ATUAÇÃO DAS UNIDADES ESPECIALIZADAS — CIPA, CIPG, GIRO, Cavalaria e CIPTUR (indicadores_especializados)']},
  CIPA:{titulo:'RELATÓRIO ESTATÍSTICO DE POLICIAMENTO AMBIENTAL',secoes:['1. APRESENTAÇÃO E SÍNTESE EXECUTIVA','2. OCORRÊNCIAS E PERFIL OPERACIONAL','3. DISTRIBUIÇÃO TERRITORIAL','4. EVOLUÇÃO MENSAL DA PRODUTIVIDADE','5. AUTOS DE INFRAÇÃO E MULTAS','6. EMBARGOS E NOTIFICAÇÕES','7. FAUNA: ESPÉCIES E DESTINAÇÃO','8. EDUCAÇÃO AMBIENTAL','9. DOCUMENTOS E PROCEDIMENTOS']},
  CAVALARIA:{titulo:'RELATÓRIO ESTATÍSTICO DE PRODUTIVIDADE DA CAVALARIA',secoes:['1. Indicadores e comparativo de produtividade','2. Serviços por modalidade e localidade','3. Ocorrências (BOs/PPEs) do cadastro unificado']},
  CIPG:{titulo:'RELATÓRIO ESTATÍSTICO DE SERVIÇOS DE GUARDA',secoes:['1. Serviços e produtividade no período','2. Instituições, postos e acontecimentos']},
  CIPTUR:{titulo:'RELATÓRIO ESTATÍSTICO DE FISCALIZAÇÃO DE TRÂNSITO',secoes:['1. Autos de infração de trânsito e remoções','2. Infrações por código e tipo de veículo removido','3. Ocorrências (BOs) da unidade','4. Evolução mensal']},
  GIRO:{titulo:'RELATÓRIO ESTATÍSTICO DE ABORDAGENS',secoes:['1. Abordagens e pessoas abordadas','2. Abordagens por tipo e bairro','3. Ocorrências (BOs) da unidade','4. Evolução mensal']}
};
const MODELO_DE={CPC:'CPC','1BPM':'TERRITORIAL','2BPM':'TERRITORIAL',BOPE:'TERRITORIAL',CANIL:'TERRITORIAL',CHOQUE:'TERRITORIAL',FORCA_TATICA:'TERRITORIAL',GATE:'TERRITORIAL',
  CIPA:'CIPA',CAVALARIA:'CAVALARIA',CIPG:'CIPG',CIPTUR:'CIPTUR',GIRO:'GIRO'};
const logoInfo=k=>LOGOS[k]?{chave:k,arquivo:LOGOS[k].arquivo,url:SITE+LOGOS[k].arquivo,mime:LOGOS[k].mime}:null;
async function identidadeVisual(leitor,args){
  if(!keysOk(args,['unidade','incluir_imagens']))throw new ErroEntrada('Use unidade e, opcionalmente, incluir_imagens.');
  if(args.incluir_imagens!==undefined&&typeof args.incluir_imagens!=='boolean')throw new ErroEntrada('incluir_imagens deve ser booleano.');
  const unidades=await leitor.unidades();
  const sigla=args.unidade===undefined?'CPC':String(args.unidade).trim().toUpperCase();
  const u=sigla==='CPC'?unidades.find(x=>siglaDe(x)==='CPC'):acharUnidade(unidades,sigla);
  if(!u)throw new ErroEntrada('Unidade desconhecida. Use consultar_dicionario.');
  const s=siglaDe(u),pai=unidades.find(x=>String(x.id)===String(u.parent_id));
  const linhas=['ESTADO DE RORAIMA','POLÍCIA MILITAR DE RORAIMA','COMANDO DE POLICIAMENTO DA CAPITAL - CPC'];
  if(s!=='CPC'){
    if(pai&&siglaDe(pai)!=='CPC')linhas.push(String(pai.nome||pai.sigla).toUpperCase());
    linhas.push(String(u.nome||s).replace(/\s*—\s*CIPTUR$/,'').toUpperCase());
  }
  linhas.push(LEMA);
  const modelo=MODELOS[MODELO_DE[s]||'TERRITORIAL'];
  const direita=LOGOS[s]?s:(pai&&LOGOS[siglaDe(pai)]?siglaDe(pai):'CPC');
  const out={unidade:s,nome:u.nome||s,
    capa:{logo_esquerda:logoInfo('PMRR'),logo_direita:logoInfo(direita),cabecalho:linhas,titulo:modelo.titulo,subtitulo:'RELATÓRIO DO PERÍODO – {DATA INICIAL POR EXTENSO} A {DATA FINAL POR EXTENSO}',rodape:['BOA VISTA - RR','{ANO}']},
    cabecalho_paginas:['RELATÓRIO DO PERÍODO – {PERÍODO POR EXTENSO}',s==='CPC'?'COMANDO DE POLICIAMENTO DA CAPITAL - CPC':String(u.nome||s).replace(/\s*—\s*CIPTUR$/,'').toUpperCase()],
    rodape_paginas:'Página {N} de {TOTAL}',
    modelo:{secoes:modelo.secoes,sumario:'Página 2: SUMÁRIO com as seções e páginas.'},
    layout:'A4 retrato. Capa: brasão da PMRR à esquerda, logo da unidade à direita, cabeçalho centralizado em negrito; título e subtítulo no centro da página; BOA VISTA - RR e o ano no rodapé. Tabelas com faixa de título azul-petróleo (#1597ab) e cabeçalho de colunas na mesma cor, texto branco.',
    observacao:'As imagens das logos vêm anexadas a esta resposta (logo_esquerda e logo_direita, nessa ordem) e também estão nas URLs públicas indicadas.'};
  if(args.incluir_imagens!==false)out._imagens=['PMRR',direita].map(k=>({type:'image',data:LOGOS[k].base64,mimeType:LOGOS[k].mime}));
  return out;
}
async function dicionario(leitor){
  const unidades=await leitor.unidades();
  return {
    fonte_de_dados:'Banco de produção do SIE-CPC, lido em transação somente leitura pelas mesmas funções dos dashboards (obter_dados_dashboard_territorial, obter_tcos_dashboard_territorial e tabelas especializadas).',
    unidades:unidades.map(u=>({sigla:u.sigla,nome:u.nome,superior:(unidades.find(x=>String(x.id)===String(u.parent_id))||{}).sigla||null})),
    fontes:{ocorrencias:'BOs/PPEs por data da ocorrência',tcos:'TCOs vinculados a BOs, por data do TCO'},
    medidas_ocorrencias:Object.fromEntries(Object.entries(MEDIDAS_OCORRENCIAS).map(([k,v])=>[k,v.rotulo])),
    dimensoes_ocorrencias:Object.fromEntries(Object.entries(DIM_OCORRENCIAS).map(([k,v])=>[k,v.rotulo])),
    dimensoes_pessoas:Object.fromEntries(Object.entries(DIM_PESSOAS).map(([k,v])=>[k,v.rotulo])),
    dimensoes_tcos:Object.keys(DIM_TCOS),
    filtros:Object.keys(FILTROS),
    especializadas:Object.fromEntries(ESPECIALIZADAS.map(t=>[t,Object.keys(DIM_ESPECIAL[t])])),
    regras:[
      'Contagem de ocorrências exclui atividades documentadas da Cavalaria, como os cartões do CPC; use incluir_atividades_cavalaria=true para o critério do painel da unidade.',
      'Unidade inclui suas subunidades (unidade lançadora ou subunidade operacional), como no painel do CPC.',
      'Naturezas seguem a consolidação estatística do dashboard; um BO pode contar em mais de uma natureza.',
      'Valores "não informado" são separados dos grupos, como no dashboard.',
      'Período máximo de 366 dias por consulta.',
      'listar_ocorrencias devolve BOs individuais (número, data, hora, naturezas, bairro, unidade, endereço, coordenadas, comandante e VTR), no máximo '+MAX_LISTA+' por página; com completo=true traz todos os campos cadastrados, no máximo '+MAX_COMPLETO+' por página.',
      'detalhar_ocorrencia devolve o cadastro completo de um BO (histórico, observações, guarnição, pessoas envolvidas, apreensões) e os registros vinculados (TCO, CIPA).',
      'Para relatórios, use identidade_visual(unidade): traz logos, cabeçalho da capa e seções do modelo de cada unidade.',
      'Critério de contagem: toda contagem traz criterio.totais com registros_emitidos_pela_unidade (todos os tipos: BO, TS, AME...), somente_bo_emitidos (linha "BO" do relatório) e ocorrencias_territoriais (território da unidade, qualquer unidade lançadora). Cite sempre o critério.',
      'Rankings: agrupar_por comandante (nome normalizado como no relatório) ou vtr devolve nome, unidade e quantidade sem paginar BOs.',
      'Seções do relatório padrão: agrupar_por rua (turno e naturezas predominantes), natureza (bairros recorrentes e faixa etária dos infratores) e, com medida vitimas ou infratores, nacionalidade_sexo.'
    ]
  };
}

const sch=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false});
const DATA={type:'string',pattern:'^\\d{4}-\\d{2}-\\d{2}$',description:'AAAA-MM-DD'};
const PERIODO=sch({inicio:DATA,fim:DATA},['inicio','fim']);
const UNIDADE={type:'string',description:'Sigla (ex.: CPC, 1BPM, 2BPM, BOPE, CIPA). Padrão: CPC (todas).'};
const CONSULTA={
  fonte:{type:'string',enum:FONTES},unidade:UNIDADE,
  medida:{type:'string',enum:[...Object.keys(MEDIDAS_OCORRENCIAS),'tcos']},
  agrupar_por:{type:'string',description:'Dimensão (consultar_dicionario).'},
  filtros:{type:'object',properties:Object.fromEntries(Object.keys(FILTROS).map(k=>[k,{type:'string'}])),additionalProperties:false},
  limite:{type:'integer',minimum:1,maximum:500},
  incluir_atividades_cavalaria:{type:'boolean'},
  criterio:{type:'string',enum:CRITERIOS,description:'emitidos (padrão): registros emitidos pela unidade, todos os tipos; territorial: ocorrências no território da unidade. A resposta sempre traz os dois totais rotulados e o total somente de BO.'}
};
const RO={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
export const FERRAMENTAS=[
  {name:'consultar_dicionario',description:'Lista unidades, medidas, dimensões, filtros e regras de cálculo do SIE-CPC. Use antes das demais.',inputSchema:sch({}),run:(l)=>dicionario(l)},
  {name:'indicadores_cpc',description:'Cartões de indicadores do painel do CPC (por unidade e consolidado), idênticos ao dashboard.',inputSchema:sch({inicio:DATA,fim:DATA,unidade:UNIDADE},['inicio','fim']),run:indicadoresCpc},
  {name:'estatisticas',description:'Total e distribuição de uma medida de ocorrências ou TCOs, com filtros e agrupamento (natureza, bairro, AISC, turno, unidade, pessoas etc.).',inputSchema:sch({inicio:DATA,fim:DATA,...CONSULTA},['inicio','fim']),run:estatisticas},
  {name:'serie_temporal',description:'Evolução de uma medida por dia, semana, mês ou ano, com zeros preenchidos.',inputSchema:sch({inicio:DATA,fim:DATA,granularidade:{type:'string',enum:['dia','semana','mes','ano']},...Object.fromEntries(Object.entries(CONSULTA).filter(([k])=>k!=='agrupar_por'))},['inicio','fim']),run:serieTemporal},
  {name:'comparar_periodos',description:'Compara uma medida entre dois períodos (diferença e variação %), opcionalmente por grupo.',inputSchema:sch({atual:PERIODO,anterior:PERIODO,...CONSULTA},['atual','anterior']),run:compararPeriodos},
  {name:'listar_ocorrencias',description:'Lista BOs individuais com número do BO, data, hora, naturezas, bairro, unidade, endereço, coordenadas, comandante e VTR. Aceita os mesmos filtros de estatisticas, mais busca por numero_bo e endereco. Máximo de '+MAX_LISTA+' por página; use pagina para continuar.',
   inputSchema:sch({inicio:DATA,fim:DATA,unidade:UNIDADE,filtros:CONSULTA.filtros,numero_bo:{type:'string',description:'Número do BO (ou parte dele).'},endereco:{type:'string',description:'Trecho do endereço.'},
     limite:{type:'integer',minimum:1,maximum:MAX_LISTA},pagina:{type:'integer',minimum:1},incluir_atividades_cavalaria:{type:'boolean'},completo:{type:'boolean',description:'true traz todos os campos cadastrados de cada BO (histórico etc.); máximo de 20 por página.'}},['inicio','fim']),run:listarOcorrencias},
  {name:'detalhar_ocorrencia',description:'Cadastro completo de um BO: todos os campos (histórico, observações, componentes da guarnição, pessoas envolvidas, apreensões, endereço, coordenadas) e registros vinculados (TCO, CIPA). Busca por número do BO ou id.',
   inputSchema:sch({numero_bo:{type:'string'},id:{type:'string'}}),run:detalharOcorrencia},
  {name:'identidade_visual',description:'Identidade visual e modelo de relatório de uma unidade: logo da PMRR e da unidade (imagens anexadas e URLs), linhas do cabeçalho da capa, título, cabeçalho/rodapé das páginas e seções do relatório. Use antes de gerar qualquer relatório; a logo e o modelo mudam conforme a unidade.',
   inputSchema:sch({unidade:UNIDADE,incluir_imagens:{type:'boolean',description:'Padrão true.'}}),run:identidadeVisual},
  {name:'indicadores_especializados',description:'Indicadores próprios da CIPA, CIPG, GIRO, Cavalaria e CIPTUR (fauna, embargos, multas, serviços de guarda, abordagens, autos de trânsito), com série e agrupamentos.',inputSchema:sch({unidade:{type:'string',enum:ESPECIALIZADAS},inicio:DATA,fim:DATA,agrupar_por:{type:'string'}},['unidade','inicio','fim']),run:indicadoresEspecializados}
].map(t=>({...t,annotations:{...RO,title:t.name}}));

// ---------------------------------------------------------------- MCP
const VERSOES=['2025-11-25','2025-06-18','2025-03-26'];
export function criarMcp({leitor,log=()=>{}}){
  const nomes=FERRAMENTAS.map(t=>t.name);
  const lista=FERRAMENTAS.map(({run,...t})=>t);
  const err=(id,code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
  const ok=(id,result)=>({jsonrpc:'2.0',id,result});
  return {async dispatch(msg){
    if(!keysOk(msg,['jsonrpc','id','method','params'],['jsonrpc','method'])||msg.jsonrpc!=='2.0'||typeof msg.method!=='string')return err(null,-32600,'Requisição inválida');
    if(!own(msg,'id'))return msg.method.startsWith('notifications/')?null:err(null,-32600,'Notificação não suportada');
    if(!(typeof msg.id==='string'&&msg.id.length<=128)&&!Number.isSafeInteger(msg.id))return err(null,-32600,'ID inválido');
    const id=msg.id,p=own(msg,'params')?msg.params:{};
    if(!plain(p))return err(id,-32602,'Parâmetros inválidos');
    if(msg.method==='initialize'){
      const v=typeof p.protocolVersion==='string'&&VERSOES.includes(p.protocolVersion)?p.protocolVersion:VERSOES[0];
      return ok(id,{protocolVersion:v,serverInfo:{name:'sie-cpc-estatisticas',version:VERSAO},capabilities:{tools:{listChanged:false}},
        instructions:'Dados reais de produção do SIE-CPC, somente leitura. As ferramentas estatísticas usam as mesmas regras dos dashboards; listar_ocorrencias e detalhar_ocorrencia trazem BOs individuais com todos os campos cadastrados (dados sensíveis: use apenas para fins de serviço). Antes de gerar um relatório, chame identidade_visual com a unidade para usar a logo, o cabeçalho e as seções corretas. Comece por consultar_dicionario. Informe sempre período, unidade e critério ao apresentar números.'});
    }
    if(msg.method==='ping')return ok(id,{});
    if(msg.method==='tools/list')return ok(id,{tools:lista});
    if(msg.method!=='tools/call')return err(id,-32601,'Método não autorizado');
    if(!keysOk(p,['name','arguments','_meta'],['name'])||!nomes.includes(p.name))return err(id,-32602,'Ferramenta não autorizada');
    const args=own(p,'arguments')?p.arguments:{};
    if(!plain(args))return err(id,-32602,'Argumentos inválidos');
    const t0=Date.now();
    try{
      const {_imagens=[],...r}=await FERRAMENTAS.find(t=>t.name===p.name).run(leitor,args);
      log({ferramenta:p.name,resultado:'ok',ms:Date.now()-t0});
      return ok(id,{content:[{type:'text',text:JSON.stringify({ambiente:'PRODUÇÃO — somente leitura',...r})},..._imagens],structuredContent:r,isError:false});
    }catch(e){
      const entrada=e instanceof ErroEntrada;
      log({ferramenta:p.name,resultado:entrada?'entrada_invalida':'falha_leitura',ms:Date.now()-t0});
      return ok(id,{content:[{type:'text',text:entrada?e.message:'Não foi possível ler os dados agora. Tente novamente ou reduza o período.'}],isError:true});
    }
  }};
}

// ---------------------------------------------------------------- HTTP
export async function sha256Hex(s){
  const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function lerHashes(raw){
  if(typeof raw!=='string')return [];
  const hs=raw.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
  if(!hs.length||hs.length>3||!hs.every(h=>/^[a-f0-9]{64}$/.test(h)))return [];
  return hs;
}
async function autenticar(req,hashes){
  const h=req.headers.get('authorization')||'';
  if(!hashes.length||!/^Bearer [A-Za-z0-9_-]{43,128}$/.test(h))return false;
  const hash=await sha256Hex(h.slice(7));
  let achou=false;
  for(const c of hashes){let d=0;for(let i=0;i<64;i++)d|=hash.charCodeAt(i)^c.charCodeAt(i);if(d===0)achou=true}
  return achou;
}
async function lerCorpo(req,max){
  if(!req.body||Number(req.headers.get('content-length')||0)>max)return null;
  const reader=req.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});
  let n=0,s='',timer;
  try{
    const limite=new Promise((_,rej)=>{timer=setTimeout(()=>rej(Error('TIMEOUT')),5000)});
    for(;;){const {done,value}=await Promise.race([reader.read(),limite]);if(done)break;n+=value.byteLength;if(n>max)throw Error('LIMIT');s+=dec.decode(value,{stream:true})}
    return s+dec.decode();
  }catch(_){void reader.cancel().catch(()=>{});return null}
  finally{clearTimeout(timer);reader.releaseLock()}
}
const CAB={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const resp=(status,body,extra={})=>new Response(body===null?null:JSON.stringify(body),{status,headers:{...CAB,...extra}});
const nega=(status,extra={})=>resp(status,{error:'Requisição recusada'},extra);

export function criarHandler({leitor,lerSegredoHash,habilitado=()=>true,now=Date.now,log=()=>{}}){
  if(typeof lerSegredoHash!=='function')throw Error('CONFIG');
  const mcp=criarMcp({leitor,log});
  let janela=0,total=0,emCurso=0;
  return async req=>{
    let admitido=false;
    try{
      if(!habilitado())return nega(503);
      const url=new URL(req.url);
      if(url.search||req.headers.has('origin'))return nega(403);
      const t=now();
      if(t-janela>=60000||t<janela){janela=t;total=0}
      if(++total>120)return nega(429,{'Retry-After':'60'});
      if(!await autenticar(req,lerHashes(lerSegredoHash())))return nega(401,{'WWW-Authenticate':'Bearer'});
      if(req.method!=='POST')return nega(405,{Allow:'POST'});
      const v=req.headers.get('mcp-protocol-version');if(v&&!VERSOES.includes(v))return nega(400);
      if((req.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!=='application/json')return nega(415);
      if(req.headers.has('content-encoding')&&req.headers.get('content-encoding')!=='identity')return nega(415);
      const accept=(req.headers.get('accept')||'*/*').split(',').map(x=>x.split(';')[0].trim().toLowerCase());
      if(!accept.some(x=>['application/json','application/*','*/*'].includes(x)))return nega(406);
      if(emCurso>=4)return nega(429,{'Retry-After':'10'});
      emCurso++;admitido=true;
      const raw=await lerCorpo(req,16384);if(raw===null)return nega(413);
      let msg;try{msg=JSON.parse(raw)}catch(_){return resp(400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'JSON inválido'}})}
      if(Array.isArray(msg))return resp(400,{jsonrpc:'2.0',id:null,error:{code:-32600,message:'Lotes não suportados'}});
      const r=await mcp.dispatch(msg);
      return resp(r===null?202:200,r);
    }catch(_){return nega(500)}
    finally{if(admitido)emCurso--}
  };
}
