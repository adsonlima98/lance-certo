// Importar PGN: partida que o Chess.com já entregou abre a que está salva, e o texto colado não some quando a tela se atualiza sozinha.
import {chromium} from 'playwright-core';import assert from 'assert';
const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();const er=[],falhas=[];p.on('pageerror',e=>er.push(e.message));
const ok=(v,m)=>{console.log(v?'ok   ':'FALHA',m);if(!v)falhas.push(m)};
const H={'access-control-allow-origin':'*'},now=Math.floor(Date.now()/1000);
const g=(n,m)=>({url:'https://www.chess.com/game/live/'+n,rules:'chess',end_time:now-9000+n,time_control:'600',white:{username:'Eu',rating:830},black:{username:'Adv'+n,rating:845},pgn:`[Event "Live Chess"]\n[White "Eu"]\n[Black "Adv${n}"]\n[Result "1-0"]\n\n${m} 1-0`});
const A=g(1,'1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#'),B=g(2,'1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#'),N=g(3,'1. e4 e5 2. Qf3 Nc6 3. Bc4 a6 4. Qxf7#');
let lista=[A];
await c.route('**/api.chess.com/**',r=>r.fulfill({headers:H,json:r.request().url().endsWith('archives')?{archives:[]}:{games:lista}}));
await p.goto(new URL('../Lance%20Certo.html',import.meta.url).href);await p.fill('[name=cc]','eu');await p.click('#fn button');await p.waitForSelector('#att');
const hash=()=>p.evaluate(()=>location.hash);
// 1. partida já baixada
await p.evaluate(()=>location.hash='#partidas');await p.click('#pgn');await p.fill('[name=t]',A.pgn);await p.click('#imp .prim');await p.waitForFunction(()=>location.hash.startsWith('#analise/'));
ok(await hash()==='#analise/clive-1'&&await p.locator('#lances').count()===1,'PGN de partida já baixada abre a partida salva');
ok(/já tinha/.test(await p.textContent('#aviso')),'avisa que já tinha a partida');
// 2. o link "cole aqui" deixa o cursor na caixa
await p.evaluate(()=>location.hash='#partidas/colar');await p.waitForSelector('#imp:not([hidden])');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.activeElement.name==='t'),'"cole aqui" põe o cursor na caixa');
// 3. chega partida nova com o PGN colado e o cursor fora da caixa
await p.fill('[name=t]',N.pgn);await p.evaluate(()=>document.activeElement.blur());lista=[A,B];await p.waitForTimeout(8500);await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
await p.waitForFunction(()=>/partida nova/.test(document.querySelector('#aviso').textContent));await p.waitForTimeout(1500);
ok(await p.inputValue('[name=t]')===N.pgn,'o PGN colado continua lá depois da atualização');
// 4. partida nova importa e, importada de novo, abre a mesma
await p.fill('[name=t]',N.pgn);await p.click('#imp .prim');await p.waitForFunction(()=>location.hash.startsWith('#analise/p'));const id=await hash();ok(await p.locator('#lances').count()===1,'PGN novo importa e abre');
await p.evaluate(()=>location.hash='#partidas');await p.click('#pgn');await p.fill('[name=t]',N.pgn);await p.click('#imp .prim');await p.waitForFunction(()=>location.hash.startsWith('#analise/p'));ok(await hash()===id,'importar de novo abre a mesma');
await b.close();assert.deepEqual(er,[]);assert.deepEqual(falhas,[]);console.log('tudo certo');
