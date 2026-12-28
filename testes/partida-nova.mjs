import {chromium} from 'playwright-core';
const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));
const now=Math.floor(Date.now()/1000);const M=new Date().toISOString().slice(0,7).replace('-','/');const L="1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Ncb4 9. O-O c6 10. d4 Qf6 11. dxe5 Qxf3 12. gxf3 Nxc2 1-0";
const g=(n,bl,m=L)=>({url:'https://www.chess.com/game/live/'+n,rules:'chess',end_time:now-10000+n*60,time_control:'600',white:{username:bl,rating:830},black:{username:'Adv'+n,rating:845},pgn:`[White "${bl}"]\n[Black "Adv${n}"]\n[Result "1-0"]\n\n${m}`});
let lista=[g(1,'Eu'),g(2,'Eu'),g(3,'Eu')],req=[];const H={'access-control-allow-origin':'*','access-control-expose-headers':'last-modified'};
await c.route('**/api.chess.com/**',r=>{const u=r.request().url();req.push(u.split('/player/')[1]);if(u.endsWith('archives'))return r.fulfill({headers:H,json:{archives:['https://api.chess.com/pub/player/eu/games/2026/01']}});if(u.endsWith('2026/01')&&M!=='2026/01')return r.fulfill({headers:H,json:{games:[]}});r.fulfill({headers:{...H,'last-modified':'Monday, 28-Dec-2026 20:39:40 GMT+0000'},json:{games:lista}})});
const U=new URL('../Lance%20Certo.html',import.meta.url).href;await p.goto(U);await p.fill('[name=cc]','eu');await p.click('#fn button');await p.waitForSelector('#att');console.log('cards',await p.innerText('.numeros'),req);req=[];
// partida nova chega enquanto a fila roda; F5 deve buscar sozinho
lista=[...lista,g(9,'Eu')];await p.reload();const t=Date.now();await p.waitForFunction(()=>document.querySelector('.ultima h1')?.innerText.includes('Adv9'));console.log('F5 achou em',Date.now()-t,'ms',req);
await p.waitForFunction(()=>/Precisão/.test(document.querySelector('.res')?.innerText));console.log('analisada em',Date.now()-t,'ms',await p.innerText('.ultima'));await p.screenshot({path:'u.png'});
// colar PGN e depois a API entregar a mesma
await p.click('.ultima .nota a');await p.waitForSelector('#imp:not([hidden])');await p.fill('[name=t]',g(12,'Eu').pgn);await p.click('#imp .prim');await p.waitForFunction(()=>location.hash.startsWith('#analise'));lista=[...lista,g(12,'Eu')];await p.click('a[href="#inicio"]');await p.waitForSelector('#att:not([disabled])');await p.click('#att');await p.waitForTimeout(800);console.log('sem duplicar',(await p.innerText('.numeros')).slice(0,3),'|',await p.innerText('#aviso'));
await b.close();
