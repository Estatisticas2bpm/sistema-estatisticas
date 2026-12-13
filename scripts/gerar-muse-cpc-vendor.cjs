#!/usr/bin/env node
/* Gera supabase/functions/muse-cpc-estatisticas/vendor.mjs a partir do código
 * real dos dashboards. A função de produção do Muse não reimplementa regras:
 * executa os mesmos módulos e auxiliares que o navegador executa.
 *
 * Uso: node scripts/gerar-muse-cpc-vendor.cjs          (grava)
 *      node scripts/gerar-muse-cpc-vendor.cjs --check  (falha se desatualizado)
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');

const raiz=path.resolve(__dirname,'..');
// Normaliza fim de linha: o resultado é o mesmo no Windows (CRLF) e no CI (LF).
const lerTexto=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const destino=path.join(raiz,'supabase','functions','muse-cpc-estatisticas','vendor.mjs');

// Módulos carregados pelas páginas dashboard.html e dashboard-cpc.html.
const MODULOS=[
  'naturezas-estatisticas.js',
  'estatistica-indicadores.js',
  'cipa-home.js',
  'cipg-home.js',
  'cpc-indicadores-dashboard.js'
];
// Auxiliares definidos dentro de dashboard.html, extraídos sem alteração.
const FUNCOES_DASHBOARD=['ehNaoInformado','dadosPessoaInformados','chaveOcorrencia','normalizarBairro','rank','listaPessoas','faixa'];
const EXPRESSOES_DASHBOARD={
  num:'num=v=>Number(v)||0',
  norm:"norm=v=>(v||'NÃO INFORMADO').toString().trim()",
  faixas:'const faixas=["0–11 anos","12–14 anos","15–17 anos","18–24 anos","25–39 anos","40+ anos","Idade não informada"];'
};

function extrairFuncao(fonte,nome){
  const marca='function '+nome+'(';
  const i=fonte.indexOf(marca);
  if(i<0||fonte.indexOf(marca,i+1)>=0)throw Error('Função '+nome+' ausente ou duplicada em dashboard.html');
  let profundidade=0;
  for(let k=fonte.indexOf('{',i);k<fonte.length;k++){
    if(fonte[k]==='{')profundidade++;
    else if(fonte[k]==='}'&&--profundidade===0)return fonte.slice(i,k+1);
  }
  throw Error('Função '+nome+' sem fechamento');
}

function gerar(){
  const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
  const dashboard=lerTexto(path.join(raiz,'dashboard.html'));
  for(const [nome,expr] of Object.entries(EXPRESSOES_DASHBOARD))
    if(!dashboard.includes(expr))throw Error('Expressão '+nome+' mudou em dashboard.html; revise o conector Muse.');
  const partes=[
    '// ARQUIVO GERADO por scripts/gerar-muse-cpc-vendor.cjs — não editar à mão.',
    '// Código literal dos dashboards do SIE-CPC, executado em sandbox sem DOM.',
    '// Origem: dashboard.html sha256='+sha(dashboard)
  ];
  const fontes=MODULOS.map(nome=>{
    const texto=lerTexto(path.join(raiz,nome));
    partes.push('// Origem: '+nome+' sha256='+sha(texto));
    return [nome,texto];
  });
  partes.push('','export const ORIGENS='+JSON.stringify(Object.fromEntries([['dashboard.html',sha(dashboard)],...fontes.map(([n,t])=>[n,sha(t)])]))+';','');
  partes.push('export function carregarModulosDashboard(){');
  partes.push(' const sandbox={};');
  partes.push(' const window=sandbox,globalThis=sandbox,module=undefined,document=undefined;');
  partes.push(' void window;void globalThis;void module;void document;');
  for(const [nome,texto] of fontes){
    partes.push(' // ---- '+nome);
    partes.push(' (function(window,globalThis,module){');
    partes.push(texto);
    partes.push(' }).call(undefined,sandbox,sandbox,undefined);');
  }
  partes.push(' // ---- dashboard.html (auxiliares)');
  partes.push(' const helpers=(function(){');
  partes.push('  const '+EXPRESSOES_DASHBOARD.num+','+EXPRESSOES_DASHBOARD.norm+';');
  partes.push('  const SieNaturezasEstatisticas=sandbox.SieNaturezasEstatisticas;void SieNaturezasEstatisticas;');
  partes.push('  '+EXPRESSOES_DASHBOARD.faixas);
  for(const nome of FUNCOES_DASHBOARD)partes.push('  '+extrairFuncao(dashboard,nome));
  partes.push('  return {num,norm,faixas,'+FUNCOES_DASHBOARD.join(',')+'};');
  partes.push(' })();');
  partes.push(' return Object.freeze({');
  partes.push('  naturezas:sandbox.SieNaturezasEstatisticas,');
  partes.push('  indicadores:sandbox.EstatisticaIndicadores,');
  partes.push('  cipa:sandbox.CipaHome,');
  partes.push('  cipg:sandbox.CipgHome,');
  partes.push('  cpc:sandbox.CpcIndicadoresDashboard,');
  partes.push('  dashboard:Object.freeze(helpers)');
  partes.push(' });');
  partes.push('}');
  return partes.join('\n')+'\n';
}

if(require.main===module){
  const conteudo=gerar();
  if(process.argv.includes('--check')){
    const atual=fs.existsSync(destino)?lerTexto(destino):'';
    if(atual!==conteudo){console.error('vendor.mjs desatualizado: rode node scripts/gerar-muse-cpc-vendor.cjs');process.exit(1)}
    console.log('vendor.mjs atualizado');
  }else{
    fs.mkdirSync(path.dirname(destino),{recursive:true});
    fs.writeFileSync(destino,conteudo);
    console.log('Gerado',path.relative(raiz,destino));
  }
}
module.exports={gerar,destino,lerTexto};
