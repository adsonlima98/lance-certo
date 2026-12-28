// Gera aberturas/respostas.json: o que jogadores de 800 a 1600 respondem em cada posição das aulas.
// Uso: node estatisticas.mjs 2026-11 540   (mês do banco do Lichess e segundos de leitura)
//      node estatisticas.mjs arvore.json   (reaproveita uma leitura salva, depois de mudar as aulas)
// Só é preciso rodar de novo quando as aulas mudarem. O banco é CC0: https://database.lichess.org
import zlib from 'zlib';import fs from 'fs';import {Chess} from 'chess.js';import {AULAS,linhas,chaveFen} from './aulas.js';
const [,,FONTE='2026-11',SEG='540']=process.argv,MAX=18;
async function ler(){const raiz={n:0,f:null};let h={},resto='',buf=Buffer.alloc(0);const t0=Date.now(),td=new TextDecoder();
  const linha=l=>{if(l[0]==='['){const m=l.match(/^\[(\w+) "(.*)"\]/);if(m)h[m[1]]=m[2];return}if(!l)return;const ok=x=>x>=800&&x<=1600,{WhiteElo:w,BlackElo:b,Event:e=''}=h;h={};if(!/Rapid|Blitz/.test(e)||!ok(+w)||!ok(+b))return;
    const s=l.slice(0,1600).replace(/\{[^}]*\}?/g,'').split(/\s+/).filter(x=>x&&!/^\d+\.|^(1-0|0-1|1\/2-1\/2|\*)$|^\$/.test(x)).slice(0,MAX).map(x=>x.replace(/[?!]+$/,''));if(s.length<6)return;
    let n=raiz;n.n++;for(const m of s){if(n.n<4)break;n.f??=new Map();let k=n.f.get(m);if(!k)n.f.set(m,k={n:0,f:null});k.n++;n=k}};
  const r=await fetch(`https://database.lichess.org/standard/lichess_db_standard_rated_${FONTE}.pgn.zst`);if(!r.ok)throw new Error('banco do Lichess: '+r.status);
  // o arquivo é uma fila de blocos zstd, cada um precedido de 12 bytes com o seu tamanho
  fora:for await(const c of r.body){buf=Buffer.concat([buf,c]);while(buf.length>12){const t=buf.readUInt32LE(8);if(buf.length<12+t)break;
    const L=(resto+td.decode(zlib.zstdDecompressSync(buf.subarray(12,12+t)),{stream:true})).split('\n');buf=buf.subarray(12+t);resto=L.pop();L.forEach(linha);if(Date.now()-t0>SEG*1000)break fora}}
  const ser=n=>[n.n,n.f?Object.fromEntries([...n.f].filter(x=>x[1].n>=15).map(([k,v])=>[k,ser(v)])):0];return ser(raiz)}
const arv=FONTE.endsWith('.json')?JSON.parse(fs.readFileSync(FONTE,'utf8')):await ler();
// junta ordens de lances que chegam à mesma posição
const soma=new Map();(function anda(n,c){const k=chaveFen(c.fen()),o=soma.get(k)||{n:0,r:{}};o.n+=n[0];soma.set(k,o);for(const [s,f] of Object.entries(n[1]||{})){o.r[s]=(o.r[s]||0)+f[0];c.move(s);anda(f,c);c.undo()}})(arv,new Chess());
const pos={};for(const a of AULAS)for(const l of linhas(a))l.pos.forEach((p,i)=>{if(!i||p.meu)return;const k=chaveFen(l.pos[i-1].fen),o=soma.get(k);if(pos[k]||!o||o.n<100)return;const r=Object.entries(o.r).map(([s,n])=>[s,Math.round(n/o.n*100)]).filter(x=>x[1]>=2).sort((x,y)=>y[1]-x[1]);if(r.length)pos[k]=Object.fromEntries(r)});
fs.writeFileSync('aberturas/respostas.json',JSON.stringify({partidas:arv[0],pos}));console.log(arv[0],'partidas,',Object.keys(pos).length,'posições');
// respostas comuns que nenhuma linha ensina
for(const a of AULAS){const t=new Map();for(const l of linhas(a))l.pos.forEach((p,i)=>{if(i&&!p.meu){const k=chaveFen(l.pos[i-1].fen);if(!t.has(k))t.set(k,{q:l.lances.split(' ').slice(0,i-1),s:new Set()});t.get(k).s.add(p.m.san)}});
  const base=a.chave.split(' ').length;for(const [k,{q,s}] of t)if(q.length>=base&&q.length<=base+2)for(const [m,p] of Object.entries(pos[k]||{}))if(p>=15&&!s.has(m))console.log('falta',a.id,q.join(' '),'→',m,p+'%')}
