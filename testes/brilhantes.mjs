import {chromium} from 'playwright-core';
const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:1366,height:820}});const p=await c.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto(new URL('../Lance%20Certo.html',import.meta.url).href);
const P=[
['Morphy','1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0'],
['Legal','1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0'],
['Imortal','1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0'],
['Seculo','1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 0-1']];
await p.evaluate(()=>location.hash='#partidas/colar');await p.waitForSelector('#imp:not([hidden])');await p.fill('[name=t]',P.map(([n,m])=>`[Event "x"]\n[White "${n}"]\n[Black "Outro"]\n[Date "1900.01.01"]\n[Result "1-0"]\n\n${m}`).join('\n\n'));await p.click('#imp .prim');const t=Date.now();await p.waitForTimeout(500);await p.waitForFunction(()=>document.querySelector('#status').hidden,null,{timeout:400000});console.log('ms',Date.now()-t);
await p.evaluate(()=>location.hash='#partidas');await p.waitForTimeout(500);
for(const h of await p.$$eval('.card',l=>l.map(a=>a.getAttribute('href')))){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(400);console.log('==',await p.innerText('h1'));console.log((await p.$$eval('#lances button',l=>l.map(x=>x.getAttribute('aria-label')))).filter(x=>/Bril|Excelente|Chance|Capi/.test(x)).join(' | '));
 const i=await p.$$eval('#lances button',l=>l.findIndex(x=>/Bril/.test(x.getAttribute('aria-label')))+1);if(h&&i){if((await p.innerText('h1')).includes('Outro')){await p.screenshot({path:'b0.png'});await p.click(`#lances [data-i="${i}"]`);await p.waitForTimeout(350);console.log(await p.innerText('.ver'));await p.screenshot({path:'b1.png'})}}}
await p.evaluate(()=>location.hash='#inicio');await p.waitForTimeout(400);await p.screenshot({path:'b2.png',fullPage:true});await b.close();
