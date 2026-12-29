import {Chess} from 'chess.js';
export const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
export const NOME={p:['peão','seu','o'],n:['cavalo','seu','o'],b:['bispo','seu','o'],r:['torre','sua','a'],q:['dama','sua','a'],k:['rei','seu','o']};
export const chanceBrancas=a=>a.mate!=null?(a.mate>0?100:0):a.cp==null?50:50+50*(2/(1+Math.exp(-0.00368208*a.cp))-1);
// Nota do lance na precisão: a curva do Lichess. A nota da partida é a média delas, com a distância até 100 aumentada 2,15 vezes,
// fator calibrado com 28 notas do Chess.com (testes/precisao.mjs).
// O melhor lance vale 100: a avaliação oscila de uma posição para a outra e isso não é erro. Acima de 10 peões a vantagem conta igual.
const comTeto=(a,c)=>lado({cp:a.mate!=null?(a.mate>0?1000:-1000):Math.max(-1000,Math.min(1000,a.cp??0))},c);
const notaLance=(a,d,c)=>Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*Math.max(0,comTeto(a,c)-comTeto(d,c)))-3.1669));
const lado=(a,c)=>c==='w'?chanceBrancas(a):100-chanceBrancas(a);
export function reproduzir(p){ // lista de posições e lances
  if(p._r)return p._r;const c=p.fen0?new Chess(p.fen0):new Chess();const fens=[c.fen()],lances=[];
  for(const s of p.sans){let m;try{m=c.move(s)}catch{break}lances.push({after:m.after,san:m.san,from:m.from,to:m.to,color:m.color,piece:m.piece,captured:m.captured,promotion:m.promotion,uci:m.from+m.to+(m.promotion||'')});fens.push(c.fen())}
  Object.defineProperty(p,'_r',{value:{fens,lances},configurable:true,enumerable:false});return p._r}
export function terminal(fen){const c=new Chess(fen);if(c.isCheckmate())return {mate:c.turn()==='w'?-1:1,fim:'mate'};if(c.isStalemate()||c.isInsufficientMaterial())return {cp:0,fim:'empate'};return null}
const contaPecas=f=>(f.split(' ')[0].match(/[nbrqNBRQ]/g)||[]).length;
export const fase=(fen,i)=>contaPecas(fen)<=6?'final':i<20?'abertura':'meio';
// nomes iguais aos do Chess.com em português: Excelente é o "!" e Ótimo é o joinha (as chaves internas ficaram com o nome antigo)
export const CLS={livro:['Teoria','livro'],melhor:['Melhor lance','bom'],excelente:['Ótimo','exc'],bom:['Bom lance','ok'],brilhante:['Brilhante','bri'],otimo:['Excelente','oti'],chance:['Chance perdida','cha'],imprecisao:['Imprecisão','impr'],erro:['Erro','erro'],capivarada:['Capivarada','capi']};
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
export const SELO={brilhante:'!!',otimo:'!',melhor:ic('M12 17.3l6.2 3.7-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.5 14l-1.7 7z'),excelente:ic('M2 21h4V9H2zM22 10a2 2 0 0 0-2-2h-6l1-4.6V3l-1.200-1.400L7.600 7.600A2 2 0 0 0 7 9v10a2 2 0 0 0 2 2h8.500a2 2 0 0 0 1.800-1.200l2.600-6.500z'),bom:ic('M9 16.200L4.800 12l-1.900 1.900L9 20 21.500 7.500l-1.900-1.900z'),livro:ic('M3 4h8v15H3zM13 4h8v15h-8z'),imprecisao:'?!',erro:'?',chance:'×',capivarada:'??'};
export const ORDEM=['brilhante','otimo','melhor','excelente','bom','livro','imprecisao','erro','chance','capivarada'];
export const RUINS=new Set(['imprecisao','erro','chance','capivarada']);
// ganho de material de quem joga capturando na casa s, com as trocas até o fim
// olha só quem ataca a casa, do menos valioso ao mais: gerar todos os lances aqui travava a tela por meio segundo a cada partida
function troca(c,s,n=0){if(n>8)return 0;const at=c.attackers(s,c.turn()).map(q=>[q,VAL[c.get(q).type]||99]).sort((a,b)=>a[1]-b[1]);
  for(const [q] of at){let m;try{m=c.move({from:q,to:s,promotion:'n'})}catch{continue}const g=VAL[m.captured]-troca(c,s,n+1);c.undo();return Math.max(0,g)} // o catch pula peça cravada
  return 0}
function emRisco(fen,cor){const c=new Chess(fen);if(c.turn()===cor)return {};const o={};for(const l of c.board())for(const q of l)if(q&&q.color===cor&&'nbrq'.includes(q.type)){const g=troca(c,q.square);if(g>=2)o[q.square]={g,t:q.type,s:q.square}}return o}
// sacrifício: a peça jogada (ou outra que o lance deixou exposta) pode ser tomada com lucro real para o adversário
function sacrificio(fen,m,depois){if(m.promotion)return null;const d=emRisco(m.after,m.color),ganho=m.captured?VAL[m.captured]:0;const passa=fen.split(' ');passa[1]=m.color==='w'?'b':'w';passa[3]='-';let antes={};try{antes=emRisco(passa.join(' '),m.color)}catch{}
  const l=Object.values(d).filter(x=>x.g-ganho>=2&&(x.s===m.to||!antes[x.s]||(depois>=55&&material(new Chess(m.after),m.color)-x.g<=-2))).sort((a,b)=>b.g-a.g);return l[0]||null}
export function classificar(p,LIVRO){ // usa p.ana
  if(p._c)return p._c;const {fens,lances}=reproduzir(p);let livro=!p.fen0;const out=[];
  lances.forEach((m,i)=>{const a=p.ana[i],d=p.ana[i+1];const antes=lado(a,m.color),depois=lado(d,m.color);
    const ehMelhor=a.best===m.uci;const perda=ehMelhor?0:Math.max(0,antes-depois);
    if(livro)livro=!!LIVRO[fens[i+1].split(' ').slice(0,2).join(' ')];
    let k=livro&&perda<10?'livro':ehMelhor?'melhor':perda<2?'excelente':perda<5?'bom':perda<10?'imprecisao':perda<20?'erro':'capivarada';
    const seg=a.seg?lado(a.seg,m.color):null,ant=lances[i-1],pa=out[i-1];let sac=null;
    if(k!=='livro'&&perda<2&&seg!=null&&!d.fim){const xeque=new Chess(fens[i]).inCheck();
      if(depois>=50&&seg<93&&!xeque&&(sac=sacrificio(fens[i],m,depois)))k='brilhante';
      else if(ehMelhor&&antes>=40&&seg<85&&antes-seg>=15&&!(m.captured&&ant&&ant.captured&&ant.to===m.to)&&!(m.captured&&!new Chess(fens[i]).attackers(m.to,m.color==='w'?'b':'w').length))k='otimo'}
    else if((k==='erro'||k==='capivarada')&&pa&&pa.perda>=10&&antes>=65&&depois>=30)k='chance';
    out.push({k,sac,seg,perda,antes,depois,fase:fase(fens[i],i),prec:ehMelhor?100:notaLance(a,d,m.color)})});
  Object.defineProperty(p,'_c',{value:out,configurable:true,enumerable:false});return out}
export function resumo(p,LIVRO){if(p._s)return p._s;const c=classificar(p,LIVRO),{lances}=reproduzir(p);const f=x=>{const l=c.filter((_,i)=>lances[i].color===x);const n=k=>l.filter(e=>e.k===k).length;
    return {prec:p.of?p.of[x]:l.length?Math.max(0,100-2.15*(100-l.reduce((s,e)=>s+e.prec,0)/l.length)):null,oficial:!!p.of,...Object.fromEntries(ORDEM.map(k=>[k,n(k)]))}};
  const s={w:f('w'),b:f('b')};Object.defineProperty(p,'_s',{value:s,configurable:true,enumerable:false});return s}
export function abertura(p,LIVRO){if(p._a!==undefined)return p._a;let r='';if(!p.fen0){const {fens}=reproduzir(p);for(let i=Math.min(fens.length-1,40);i>0;i--){const x=LIVRO[fens[i].split(' ').slice(0,2).join(' ')];if(x){r=x.split('|')[1];break}}}
  Object.defineProperty(p,'_a',{value:r,configurable:true,enumerable:false});return r}
export const uciParaSan=(fen,u)=>{try{return new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san}catch{return ''}};

// ---- explicações: cada frase afirma algo conferido no tabuleiro ----
const material=(c,cor)=>{let s=0;for(const l of c.board())for(const q of l)if(q)s+=(q.color===cor?1:-1)*VAL[q.type];return s};
function seguir(fen,ucis,cor){ // saldo de material de "cor" ao fim da linha, só até um ponto calmo
  const c=new Chess(fen),ini=material(c,cor);let calmo=0,ms=[];
  for(const u of ucis){let m;try{m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{break}ms.push(m);if(!m.captured&&!m.promotion&&!c.inCheck())calmo=material(c,cor)-ini}
  return {saldo:calmo,ms}}
function garfo(fen,m){ // alvos atacados pela peça que acabou de jogar
  const c=new Chess(fen);const dono=m.color,al=[];
  for(const l of c.board())for(const q of l)if(q&&q.color!==dono&&q.type!=='p'&&c.attackers(q.square,dono).includes(m.to)){
    if(q.type==='k'||VAL[q.type]>VAL[m.piece]||!c.attackers(q.square,q.color).length)al.push(q)}
  if(c.attackers(m.to,m.color==='w'?'b':'w').length&&!c.attackers(m.to,m.color).length)return [];
  return al}
export function explicar(p,i,k,N){
  const {fens,lances}=reproduzir(p),m=lances[i],a=p.ana[i],d=p.ana[i+1],meu=m.color===p.cor;
  const s=m.color==='w'?1:-1,mateDele=d.mate!=null&&!d.fim&&d.mate*s<0,mateMeu=a.mate!=null&&a.mate*s>0;
  const poss=t=>meu?NOME[t][1]+' '+NOME[t][0]:NOME[t][2]+' '+NOME[t][0]+' do adversário';
  const quem=meu?'o adversário':'você',frases=[];
  const resp=d.pv&&d.pv[0],respSan=resp&&uciParaSan(fens[i+1],resp),melhorSan=a.best&&uciParaSan(fens[i],a.best);
  const ruim=RUINS.has(k.k);
  if(d.fim==='mate')return ['Xeque-mate.'];
  if(!ruim){
    if(k.k==='brilhante')return [`${meu?'Você entrega':'O adversário entrega'} ${NOME[k.sac.t][2]} ${NOME[k.sac.t][0]} em ${k.sac.s} e continua bem. Se ${NOME[k.sac.t][2]==='a'?'ela for capturada':'ele for capturado'}, ${meu?'você tem':'ele tem'} compensação.`];
    if(k.k==='otimo')return [`Era o único lance que mantinha a posição. O segundo melhor deixaria ${meu?'sua chance':'a chance dele'} em ${Math.round(k.seg)}%, em vez de ${Math.round(k.antes)}%.`];
    if(k.k==='livro')return ['Lance conhecido da teoria de aberturas.'];
    if(k.k==='melhor'){const g=seguir(fens[i],a.pv||[],m.color);if(mateMeu)return [`Está no caminho do mate em ${Math.abs(a.mate)}.`];if(m.captured&&g.saldo>=2)return [`Captura ${NOME[m.captured][2]} ${NOME[m.captured][0]} e ganha material.`];return ['É a primeira escolha do motor.']}
    return melhorSan?[`Mantém a posição. O motor preferia ${N(melhorSan)} por pouco.`]:[]}
  if(k.k==='chance')frases.push(`${meu?'O adversário tinha errado':'Você tinha errado'} com ${N(lances[i-1].san)} e ${meu?'você':'ele'} não aproveitou.`);const n0=frases.length;
  if(mateDele)frases.push(`Permite xeque-mate em ${Math.abs(d.mate)}, começando com ${N(respSan)}.`);
  else if(mateMeu&&!(d.mate!=null&&d.mate*s>0))frases.push(`Havia mate em ${Math.abs(a.mate)}, começando com ${N(melhorSan)}.`);
  else if(respSan){
    const g=seguir(fens[i],[m.uci,...d.pv],m.color),r=g.ms[1];
    if(r&&g.saldo<=-1){
      if(r.captured&&r.captured!=='p'&&r.to!==m.to)frases.push(`Deixa ${poss(r.captured)} em ${r.to} à mercê de ${N(r.san)}.`);
      else if(r.captured&&r.captured!=='p')frases.push(`${meu?'Você colocou':'O adversário colocou'} ${NOME[m.promotion||m.piece][2]} ${NOME[m.promotion||m.piece][0]} em ${r.to}, onde ${quem} pode capturar com ${N(r.san)}.`);
      else{const al=garfo(r.after,r);if(al.length>1)frases.push(`${N(r.san)} ataca ao mesmo tempo ${al.slice(0,2).map(q=>poss(q.type)).join(' e ')}.`);else frases.push(`A resposta ${N(r.san)} ganha material à força.`)}
      frases.push(`No fim da sequência, ${meu?'você perde':'ele perde'} ${g.saldo===-1?'um peão':`o equivalente a ${-g.saldo} peões`}.`)}
  }
  if(frases.length===n0&&a.pv){const g=seguir(fens[i],a.pv,m.color),r=g.ms[0];
    if(r&&g.saldo>=2)frases.push(r.captured&&r.captured!=='p'?`Dava para capturar ${poss2(r.captured,meu)} em ${r.to} com ${N(r.san)}.`:`${N(r.san)} ganhava material: cerca de ${g.saldo} peões.`);
    else if(r&&/^O-O/.test(r.san))frases.push('Era hora de rocar e tirar o rei do centro.')}
  if(frases.length===n0&&!n0)frases.push('A posição piora sem perda imediata de material.');
  if(melhorSan&&!frases.some(f=>f.includes(N(melhorSan))))frases.push(`${N(melhorSan)} era mais forte.`);
  return frases}
const poss2=(t,meu)=>meu?`${NOME[t][2]} ${NOME[t][0]} do adversário`:`${NOME[t][1]} ${NOME[t][0]}`;
