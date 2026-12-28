// Lista, busca, linhas, treino completo, erro, resposta surpresa, revisão, migração, cópia e larguras.
import {chromium} from 'playwright-core';import assert from 'assert';import {AULAS,linhas,idsLinhas} from '../aulas.js';
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1366,height:768}});const erros=[];p.on('pageerror',e=>erros.push(e.message));
const U=new URL('../Lance%20Certo.html',import.meta.url).href,ir=h=>p.evaluate(h=>location.hash=h,h),LN=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lc-linhas')||'{}'));
await p.goto(U);await p.evaluate(()=>localStorage.setItem('lc-aulas','{"italiana":1}'));await p.reload();
await ir('#aberturas');await p.waitForSelector('.card.ab');assert.equal(await p.locator('.card.ab').count(),AULAS.filter(a=>a.cor==='w').length);assert.match(await p.innerText('.rev'),/1 linha/);
await p.screenshot({path:'a1.png'});await p.fill('#qa','italiana');assert.equal(await p.locator('.card.ab').count(),1);await p.fill('#qa','');await p.click('[data-c=b]');assert.equal(await p.locator('.card.ab').count(),AULAS.filter(a=>a.cor==='b').length);
const joga=async m=>{const o=await p.evaluate(()=>document.querySelector('.coord b').textContent==='h'),r=await(await p.$('#tb')).boundingBox();for(const s of [m.from,m.to]){let x='abcdefgh'.indexOf(s[0]),y=8-s[1];if(o){x=7-x;y=7-y}await p.mouse.click(r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8)}if(m.promotion)await p.click(`.promo [data-p=${m.promotion}]`)};
const espera=()=>p.waitForTimeout(720);
const treinar=async L=>{for(const x of L.pos.slice(1)){if(x.meu)await joga(x.m);else await espera()}await p.waitForFunction(()=>/Sequência completa/.test(document.querySelector('#painel').innerText))};
const linha=async(id,k)=>{await ir('#aula/'+id+'/'+k);await p.waitForSelector('#tr');await p.click('#tr');const L=linhas(AULAS.find(a=>a.id===id))[k];await treinar(L);return L};
// uma linha de brancas, uma de pretas e a que promove a cavalo
for(const [id,k] of [['italiana',1],['siciliana',1],['albin',1]]){const L=await linha(id,k);const g=(await LN())[L.id];assert.equal(g.n,1);console.log('ok',L.id)}
await p.screenshot({path:'a2.png'});
// erro não avança e volta em uma hora
await ir('#aula/francesa/1');await p.click('#tr');await espera();await joga({from:'a7',to:'a6'});assert.match(await p.innerText('.ver'),/não é o lance/);await treinar({pos:linhas(AULAS.find(a=>a.id==='francesa'))[1].pos.slice(1)});assert.equal((await LN())['francesa#Variante das Trocas'].n,0);
// linha com a estatística do adversário
await ir('#aula/contra-philidor');await p.waitForSelector('#linhas');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');assert.match(await p.innerText('.ver'),/% jogam assim/);console.log((await p.innerText('.ver')).replace(/\n+/g,' | '));await p.screenshot({path:'a3.png'});
await p.click('#sorte');assert.match(await p.innerText('#seq'),/escolhe a variação/);assert.equal(await p.locator('#linhas [aria-current]').count(),0);await p.click('#pr');
// revisão: a italiana migrada está vencida
await ir('#revisar');await p.waitForSelector('#dc');assert.equal(await p.locator('#linhas').count(),0);await treinar(linhas(AULAS.find(a=>a.id==='italiana'))[0]);assert.match(await p.innerText('#painel'),/Revisão concluída/);assert.equal((await LN()).italiana.n,2);
// todas as linhas abrem até o fim sem erro
let n=0;for(const a of AULAS)for(let k=0;k<idsLinhas(a).length;k++){await ir(`#aula/${a.id}/${k}`);n+=await p.evaluate(()=>{let i=0,q;while(q=document.querySelector('#pv')){q.click();i++}if(/undefined|null|NaN/.test(document.querySelector('#vista').innerText))throw new Error(location.hash);return i>0})}console.log(n,'linhas percorridas');
// cópia e restauração
await ir('#ajustes');const [d]=await Promise.all([p.waitForEvent('download'),p.click('#exp')]);const arq=await d.path();const antes=await LN();await p.click('#apg');await p.click('#apg');await p.waitForSelector('#ex');assert.deepEqual(await LN(),{});await ir('#ajustes');await p.setInputFiles('#rest',{name:'c.json',mimeType:'application/json',buffer:(await import('fs')).readFileSync(arq)});await p.waitForTimeout(500);assert.deepEqual(await LN(),antes);
await p.setViewportSize({width:390,height:844});for(const h of ['aberturas','aula/italiana','revisar']){await ir('#'+h);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,h);await p.screenshot({path:`a-cel-${h.split('/')[0]}.png`})}
assert.deepEqual(erros,[]);console.log('tudo certo');await b.close();
