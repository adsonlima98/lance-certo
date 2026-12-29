import {Chess} from 'chess.js';
// armazenamento no próprio navegador
const mem=new Map();
const db=new Promise(ok=>{try{const r=indexedDB.open('lance-certo',1);r.onupgradeneeded=()=>r.result.createObjectStore('jogos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch{ok(null)}});
const tx=async(modo,f)=>{const d=await db;if(!d)return null;return new Promise((ok,no)=>{const t=d.transaction('jogos',modo),q=f(t.objectStore('jogos'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})};
export const guardar=async js=>{js.forEach(j=>mem.set(j.id,j));try{await tx('readwrite',s=>{js.forEach(j=>s.put({...j}))})}catch(e){console.warn(e)}};
export const todos=async()=>{try{return await tx('readonly',s=>s.getAll())||[...mem.values()]}catch{return [...mem.values()]}};
export const limpar=()=>{mem.clear();return tx('readwrite',s=>s.clear())};
export class Falha extends Error{}
const pegar=async(u,op,site)=>{let r;try{r=await fetch(u,op)}catch{throw new Falha(`Não consegui falar com o ${site}. Se a internet está funcionando, desligue o bloqueador de anúncios para este arquivo ou tente em outro navegador. Redes de escola também costumam bloquear o site.`)}
  if(r.status===404)throw Object.assign(new Falha(`Não encontrei esse usuário no ${site}. Confira se digitou o apelido certo.`),{status:404});if(r.status===429)throw new Falha(`O ${site} pediu para esperar. Tente de novo em um minuto.`);if(!r.ok)throw new Falha(`O ${site} respondeu com erro ${r.status}. Tente mais tarde.`);return r};
export function lerPgn(t){const c=new Chess();c.loadPgn(t);const h=c.getHeaders();return {h,sans:c.history(),fen0:h.FEN||undefined}}
const pausa=()=>new Promise(r=>setTimeout(r));
export const INFO={of:{}}; // of: precisão oficial das partidas que já passaram pela Revisão do Chess.com
const idCc=g=>'c'+g.url.split('/').slice(-2).join('-');
// // hora da "foto" das partidas que o Chess.com entregou
const converter=async(games,nome,n,out,vistos)=>{for(const g of games){if(out.length>=n)break;const id=idCc(g);if(g.rules!=='chess'||!g.pgn||vistos.has(id))continue;try{const {h,sans,fen0}=lerPgn(g.pgn);if(sans.length<4)continue;
  const cor=g.white.username.toLowerCase()===nome?'w':'b';out.push({id,site:'Chess.com',url:g.url,b:g.white.username,p:g.black.username,rb:g.white.rating,rp:g.black.rating,cor,res:h.Result,data:g.end_time*1000,ritmo:ritmo(g.time_control),sans,fen0,of:INFO.of[id]});if(out.length%8===0)await pausa()}catch(e){console.warn('partida ignorada',e)}}};
const mes=t=>new Date(t).toISOString().slice(0,7).replace('-','/');
const lerMes=async(url,ok404)=>{let r;try{r=await pegar(url,{cache:'no-store'},'Chess.com')}catch(e){if(ok404&&e.status===404)return [];throw e}const lm=Date.parse((r.headers.get('last-modified')||'').replace('GMT+0000','GMT').replace(/^\w+, (\d+)-(\w+)-(\d+)/,'$1 $2 $3'));if(lm)INFO.foto=Math.max(INFO.foto||0,lm);const gs=(await r.json()).games||[];for(const g of gs){const a=g.accuracies;if(Number.isFinite(a?.white)&&Number.isFinite(a?.black))INFO.of[idCc(g)]={w:a.white,b:a.black}}return gs.sort((a,b)=>b.end_time-a.end_time)};
// atualização rápida: baixa só o mês atual (e o da última partida, se for outro) e lê só o que é novo
// semNota: datas das partidas guardadas sem precisão oficial; uma vez por visita, relê os meses delas para pegar as que foram revisadas
let releu=false;
export async function chesscomNovas(u,ids,ultima,semNota=[]){const nome=u.trim().toLowerCase(),out=[];INFO.foto=0;const ms=[...new Set([mes(Date.now()),mes(Math.max(ultima,Date.now()-35*864e5))])];
  for(const m of ms)await converter((await lerMes(`https://api.chess.com/pub/player/${encodeURIComponent(nome)}/games/${m}`,true)).filter(g=>g.end_time*1000>=ultima-2*864e5),nome,200,out,ids);
  if(!releu){releu=true;const velhos=[...new Set(semNota.map(mes))].filter(m=>!ms.includes(m)).sort().reverse().slice(0,12);for(const m of velhos)try{await lerMes(`https://api.chess.com/pub/player/${encodeURIComponent(nome)}/games/${m}`,true)}catch{releu=false;break}}
  return out}
export async function chesscom(u,n){const site='Chess.com',nome=u.trim().toLowerCase();INFO.foto=0;const {archives=[]}=await(await pegar(`https://api.chess.com/pub/player/${encodeURIComponent(nome)}/games/archives`,{},site)).json();
  const atual=`https://api.chess.com/pub/player/${encodeURIComponent(nome)}/games/${mes(Date.now())}`;if(!archives.some(x=>x.endsWith(mes(Date.now()))))archives.push(atual); // a lista de meses demora a incluir o mês novo
  const out=[],vistos=new Set();for(let i=archives.length-1;i>=0&&out.length<n&&i>=archives.length-12;i--)await converter(await lerMes(archives[i],archives[i]===atual),nome,n,out,vistos);
  return out}
const ritmo=t=>{if(!t)return'';if(t.includes('/'))return Math.round(t.split('/')[1]/86400)+' dia(s) por lance';const[a,b]=t.split('+');return (a/60%1?(a/60).toFixed(1).replace('.',','):a/60)+' min'+(b?' + '+b+' s':'')};
export async function lichess(u,n,desde=0){const site='Lichess',nome=u.trim().toLowerCase();const t=await(await pegar(`https://lichess.org/api/games/user/${encodeURIComponent(nome)}?max=${n}${desde?'&since='+desde:''}`,{cache:'no-store',headers:{Accept:'application/x-ndjson'}},site)).text();
  return t.trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)).filter(g=>g.variant==='standard'&&g.moves&&g.moves.split(' ').length>3&&g.status!=='started').map(g=>{const w=g.players.white,b=g.players.black,nm=x=>x.user?x.user.name:x.aiLevel?'Stockfish nível '+x.aiLevel:'Anônimo';
    return {id:'l'+g.id,site,url:'https://lichess.org/'+g.id,b:nm(w),p:nm(b),rb:w.rating,rp:b.rating,cor:w.user&&w.user.id===nome?'w':'b',res:g.winner==='white'?'1-0':g.winner==='black'?'0-1':'1/2-1/2',data:g.lastMoveAt||g.createdAt,ritmo:g.clock?g.clock.initial/60+' min'+(g.clock.increment?' + '+g.clock.increment+' s':''):'Correspondência',sans:g.moves.split(' ')}})}
export function importarPgn(txt,nicks,corPadrao){const out=[];let ruins=0;for(const t of txt.replace(/\r/g,'').split(/\n(?=\[Event )/)){if(!t.trim())continue;try{const {h,sans,fen0}=lerPgn(t.trim());if(!sans.length)throw 0;const b=h.White&&h.White!=='?'?h.White:'Brancas',p=h.Black&&h.Black!=='?'?h.Black:'Pretas';
      const cor=nicks.includes(b.toLowerCase())?'w':nicks.includes(p.toLowerCase())?'b':corPadrao;const dt=(h.UTCDate||h.Date||'').replace(/\./g,'-'),hz=(h.UTCTime||h.EndTime||'').match(/^\d\d:\d\d:\d\d/);const ds=Date.parse(hz?dt+'T'+hz[0]+'Z':dt+'T12:00:00');let k=0;for(const ch of b+p+sans.join())k=(k*31+ch.charCodeAt(0))|0;
      out.push({id:'p'+(k>>>0).toString(36),site:'PGN',b,p,rb:+h.WhiteElo||undefined,rp:+h.BlackElo||undefined,cor,res:h.Result||'*',data:ds||Date.now(),ritmo:'',sans,fen0})}catch{ruins++}}
  return {jogos:out,ruins}}
export const EXEMPLO='[Event "Ópera de Paris"]\n[White "Paul Morphy"]\n[Black "Duque e Conde"]\n[Date "1858.11.02"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
