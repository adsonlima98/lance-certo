// Partida revisada no Chess.com mostra a nota oficial, mesmo se a revisão vier depois de baixada; sem revisão, mostra a estimada.
import {chromium} from 'playwright-core';import assert from 'assert';
const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const H={'access-control-allow-origin':'*'},now=Math.floor(Date.now()/1000);
const g=(n,m,a)=>({url:'https://www.chess.com/game/live/'+n,rules:'chess',end_time:now-9000+n,time_control:'600',white:{username:'Eu',rating:830},black:{username:'Adv'+n,rating:845},pgn:`[White "Eu"]\n[Black "Adv${n}"]\n[Result "1-0"]\n\n${m} 1-0`,...(a&&{accuracies:a})});
const M1='1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#',M2='1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#',M3='1. e4 e5 2. Qf3 Nc6 3. Bc4 a6 4. Qxf7#';
let lista=[g(1,M1),g(2,M2,{white:90.25,black:70})];
await c.route('**/api.chess.com/**',r=>r.fulfill({headers:H,json:r.request().url().endsWith('archives')?{archives:[]}:{games:lista}}));
await p.goto(new URL('../Lance%20Certo.html',import.meta.url).href);await p.fill('[name=cc]','eu');await p.click('#fn button');await p.waitForSelector('#att');
const topo=async id=>{await p.evaluate(h=>location.hash=h,'#analise/'+id);await p.waitForFunction(()=>/de precisão/.test(document.querySelector('#jb')?.innerText)&&/Precisão/.test(document.querySelector('#painel')?.innerText),null,{timeout:60000});return (await p.innerText('#jb'))+' | '+(await p.innerText('#jc'))+' | '+(await p.innerText('#painel tbody tr'))};
let t=await topo('clive-2');console.log(t);assert(/90,2%/.test(t)&&/70,0%/.test(t)&&/do Chess\.com/.test(t)&&!/estimada/.test(t));
t=await topo('clive-1');console.log(t);assert(/estimada/.test(t));
// revisou depois: atualiza com a partida aberta na tela, sem recarregar
lista[0]=g(1,M1,{white:88.88,black:41.5});await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
await p.waitForFunction(()=>/88,8%/.test(document.querySelector('#jb').innerText)&&/do Chess\.com/.test(document.querySelector('#painel').innerText),null,{timeout:40000});console.log('atualizou na tela');
// colada por PGN e revisada depois; e tudo continua salvo ao recarregar
await p.evaluate(()=>location.hash='#partidas');await p.click('#pgn');await p.fill('[name=t]',g(3,M3).pgn);await p.click('#imp .prim');await p.waitForFunction(()=>location.hash.startsWith('#analise/p'));const id=(await p.evaluate(()=>location.hash)).split('/')[1];
lista=[...lista,g(3,M3,{white:77.7,black:33.3})];await p.reload();await p.waitForFunction(()=>/77,7%/.test(document.querySelector('#jb')?.innerText),null,{timeout:60000});console.log('PGN colado recebeu a oficial',id);
lista=[];await p.reload();t=await topo('clive-1');assert(/88,8%/.test(t));
// quem já usava o site: partida de outro mês, guardada sem nota, recebe a oficial só de abrir a página
const velha=(a)=>({...g(4,'1. e4 e5 2. Qh5 Nc6 3. Bc4 d6 4. Qxf7#',a),end_time:now-70*86400}),M=new Date((now-70*86400)*1000).toISOString().slice(0,7).replace('-','/');let nota,pedidos=[];
await c.unroute('**/api.chess.com/**');await c.route('**/api.chess.com/**',r=>{const u=r.request().url();pedidos.push(u);r.fulfill({headers:H,json:u.endsWith('archives')?{archives:['https://api.chess.com/pub/player/eu/games/'+M]}:{games:u.endsWith(M)?[velha(nota)]:[g(1,M1)]}})});
await p.evaluate(()=>location.hash='#ajustes');await p.waitForSelector('#fn button');await p.click('#fn button');await p.waitForFunction(()=>location.hash==='#inicio');t=await topo('clive-4');assert(/estimada/.test(t));
nota={white:91.19,black:22.2};pedidos=[];await p.reload();await p.waitForFunction(()=>/91,1%/.test(document.querySelector('#jb')?.innerText),null,{timeout:40000});console.log('mês antigo atualizou só de abrir',pedidos.length,'pedidos');
assert.deepEqual(er,[]);console.log('ok');await b.close();
