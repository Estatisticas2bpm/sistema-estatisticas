'use strict';
const assert=require('node:assert/strict');
const api=require('../analytics-v3-runtime/expanded-draft.cjs');
const domains=api.dictionary();assert.equal(domains.length,18);
let count=0;for(const d of domains)for(const indicador of d.indicadores){const i={dominio:d.dominio,mes:'2026-01',indicador};const p=api.plan(i);assert.match(p.text,/^SELECT /);assert.deepEqual(p.values,['2026-01-01']);assert.match(p.text,/HAVING /);assert.match(p.text,/LIMIT 101/);assert.equal(api.review(i,[{categoria:'TESTE',valor:'5'}]).grupos[0].valor,'5');count++}
for(const i of [{dominio:'__proto__',mes:'2026-01',indicador:'registros'},{dominio:'ocorrencias',mes:'2026-01',indicador:'id;DELETE'},{dominio:'ocorrencias',mes:'2026-01',indicador:'registros',sql:'DELETE'},{dominio:'ocorrencias',mes:'2026-13',indicador:'registros'},{dominio:'ocorrencias',mes:'2026-01',indicador:'historico_resumido'},{dominio:'ambiental_pessoas',mes:'2026-01',indicador:'nome'}])assert.throws(()=>api.plan(i));
assert.throws(()=>api.review({dominio:'ocorrencias',mes:'2026-01',indicador:'registros'},[{categoria:'x',valor:'5',nome:'PII'}]));
console.log('PASS Expanded draft: '+count+' fixed plans, denied raw fields and injection');
