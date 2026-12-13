'use strict';
// Gera supabase/functions/muse-cpc-estatisticas/logos.mjs com as logos das
// unidades reduzidas (máx. 320 px) e embutidas em base64, para o conector Muse
// entregar a identidade visual de cada relatório sem depender de outro servidor.
// Uso: node scripts/gerar-muse-logos.cjs [--check]
// Requer Playwright com Chromium (usado só para rasterizar SVG/PNG/JPG).
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');

const raiz=path.resolve(__dirname,'..');
const saida=path.join(raiz,'supabase','functions','muse-cpc-estatisticas','logos.mjs');
const MAX=320;

// Mesmos arquivos usados pelas telas e relatórios do sistema
// (estatistica-indicadores.js brasaoUnidade, relatorio-*.js e home do CPC).
const ARQUIVOS={
  PMRR:'brasao-pmrr.png',
  CPC:'logo-cpc.jpeg',
  '1BPM':'assets/logos/1bpm-brasao.jpg',
  '2BPM':'logo-2bpm-novo.png',
  BOPE:'assets/logos/bope-brasao.png',
  CANIL:'assets/logos/bope-subunidades/canil.png',
  CHOQUE:'assets/logos/bope-subunidades/choque.jpeg',
  FORCA_TATICA:'assets/logos/bope-subunidades/forca-tatica.jpeg',
  GATE:'assets/logos/bope-subunidades/gate.jpeg',
  CAVALARIA:'assets/logos/cavalaria-brasao.jpg',
  CIPA:'assets/logos/cipa-brasao-relatorio.jpg',
  CIPG:'assets/logos/cipg-brasao.png',
  CIPTUR:'assets/logos/ciptur-brasao.svg',
  GIRO:'assets/logos/giro-brasao.svg'
};
const MIME={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'};

(async()=>{
  const {chromium}=require('playwright');
  const browser=await chromium.launch();
  const page=await browser.newPage();
  const out={};
  for(const [sigla,arq] of Object.entries(ARQUIVOS)){
    const bytes=fs.readFileSync(path.join(raiz,arq));
    const ext=path.extname(arq).toLowerCase();
    const jpeg=ext==='.jpg'||ext==='.jpeg';
    const dataUrl=await page.evaluate(async({src,max,jpeg})=>{
      const img=new Image();img.src=src;await img.decode();
      const w=img.naturalWidth||max,h=img.naturalHeight||max,k=Math.min(1,max/Math.max(w,h));
      const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
      const g=c.getContext('2d');if(jpeg){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}
      g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);
      return c.toDataURL(jpeg?'image/jpeg':'image/png',0.9);
    },{src:'data:'+MIME[ext]+';base64,'+bytes.toString('base64'),max:MAX,jpeg});
    const [cab,b64]=dataUrl.split(',');
    out[sigla]={arquivo:arq,mime:cab.slice(5,cab.indexOf(';')),origem_sha256:createHash('sha256').update(bytes).digest('hex'),base64:b64};
  }
  await browser.close();
  const texto='// GERADO por scripts/gerar-muse-logos.cjs. Não edite à mão.\n'+
    '// Logos das unidades (máx. '+MAX+' px) para a capa dos relatórios do Muse.\n'+
    'export const LOGOS='+JSON.stringify(out,null,1)+';\n';
  if(process.argv.includes('--check')){
    const atual=fs.existsSync(saida)?fs.readFileSync(saida,'utf8'):'';
    const origem=t=>JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))).map(([k,v])=>[k,v.origem_sha256])));
    if(!atual||origem(atual)!==origem(texto)){console.error('logos.mjs desatualizado: rode node scripts/gerar-muse-logos.cjs');process.exit(1)}
    console.log('logos.mjs atual');return;
  }
  fs.writeFileSync(saida,texto);
  console.log('Gerado',path.relative(raiz,saida),Math.round(texto.length/1024)+' KB');
})().catch(e=>{console.error(e);process.exit(1)});
