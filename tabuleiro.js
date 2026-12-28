import {Chess} from 'chess.js';
const L='abcdefgh';
export const xy=(s,o)=>{const x=L.indexOf(s[0]),y=8-s[1];return o==='b'?[7-x,7-y]:[x,y]};
const ler=fen=>{const m={};fen.split(' ')[0].split('/').forEach((l,y)=>{let x=0;for(const c of l)if(+c)x+=+c;else{m[L[x]+(8-y)]=(c<'a'?'w':'b')+c.toUpperCase();x++}});return m};
export const mini=(fen,o='w')=>`<div class="tab mini" aria-hidden="true">${Object.entries(ler(fen)).map(([s,p])=>{const[x,y]=xy(s,o);return `<i class="pc ${p}" style="transform:translate(${x*100}%,${y*100}%)"></i>`}).join('')}</div>`;
export class Tabuleiro{
  constructor(el,{aoJogar}={}){this.el=el;this.o='w';this.p=[];this.aoJogar=aoJogar;this.livre=false;el.className='tab';el.innerHTML='<div class="cam marcas"></div><div class="cam coord"></div><div class="cam pecas"></div><svg class="cam setas" viewBox="0 0 8 8"></svg><div class="cam alvos"></div>';
    [this.mar,this.coo,this.pec,this.set,this.alv]=el.children;el.setAttribute('role','img');
    el.addEventListener('pointerdown',e=>this.desce(e));el.addEventListener('pointermove',e=>this.move(e));el.addEventListener('pointerup',e=>this.sobe(e));el.addEventListener('pointercancel',()=>this.solta());this.coords()}
  coords(){let h='';for(let i=0;i<8;i++){const f=this.o==='w'?L[i]:L[7-i],r=this.o==='w'?8-i:i+1;h+=`<b class="${i%2?'':'e'}" style="left:${i*12.5}%;bottom:0" >${f}</b><b class="r ${i%2?'':'e'}" style="top:${i*12.5}%;right:0">${r}</b>`}this.coo.innerHTML=h}
  virar(o){if(o===this.o)return;this.o=o;this.coords();this.mostrar(this.fen,this.op,true)}
  mostrar(fen,op={},seco){this.fen=fen;this.op=op;this.sel=null;this.alv.innerHTML='';const alvo=ler(fen),velhas=this.p.slice(),novas=[],falta=[];
    for(const[s,t]of Object.entries(alvo)){const k=velhas.findIndex(v=>v.s===s&&v.t===t);if(k>=0)novas.push(velhas.splice(k,1)[0]);else falta.push([s,t])}
    for(const[s,t]of falta){let k=-1,md=99;velhas.forEach((v,i)=>{if(v.t===t){const d=Math.abs(L.indexOf(v.s[0])-L.indexOf(s[0]))+Math.abs(v.s[1]-s[1]);if(d<md){md=d;k=i}}});let v;if(k>=0)v=velhas.splice(k,1)[0];else{v={t,el:document.createElement('i')};v.el.className='pc '+t;this.pec.append(v.el);v.novo=1}v.s=s;novas.push(v)}
    velhas.forEach(v=>v.el.remove());this.p=novas;
    for(const v of novas){const[x,y]=xy(v.s,this.o);if(v.novo||seco){v.el.style.transition='none';requestAnimationFrame(()=>v.el.style.transition='')}v.novo=0;v.el.style.transform=`translate(${x*100}%,${y*100}%)`}
    this.mar.innerHTML=(op.marcas||[]).map(([s,c])=>{const[x,y]=xy(s,this.o);return `<i class="${c}" style="left:${x*12.5}%;top:${y*12.5}%"></i>`}).join('');
    this.set.innerHTML=(op.setas||[]).map(([a,b,c])=>{const[x1,y1]=xy(a,this.o),[x2,y2]=xy(b,this.o),dx=x2-x1,dy=y2-y1,n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,X=x2+.5,Y=y2+.5,bx=X-ux*.42,by=Y-uy*.42;return `<g class="${c||''}"><line x1="${x1+.5+ux*.25}" y1="${y1+.5+uy*.25}" x2="${bx}" y2="${by}"/><polygon points="${X},${Y} ${bx-uy*.24},${by+ux*.24} ${bx+uy*.24},${by-ux*.24}"/></g>`}).join('');
    if(op.selo){const[s,t,c]=op.selo,[x,y]=xy(s,this.o);this.alv.innerHTML=`<span class="selo ${c}" style="left:${Math.min(96,x*12.5+11.5)}%;top:${Math.max(3.5,y*12.5+1)}%">${t}</span>`}
    this.el.setAttribute('aria-label','Tabuleiro. '+(fen.split(' ')[1]==='w'?'Brancas':'Pretas')+' jogam.')}
  casa(e){const r=this.el.getBoundingClientRect();let x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return null;if(this.o==='b'){x=7-x;y=7-y}return L[x]+(8-y)}
  desce(e){if(!this.livre||e.button||e.target.closest('.promo'))return;const s=this.casa(e);if(!s)return;e.preventDefault();
    if(this.sel&&this.destinos.some(m=>m.to===s))return this.tentar(this.sel,s);
    const v=this.p.find(q=>q.s===s);const c=new Chess(this.fen);if(!v||v.t[0]!==c.turn())return this.solta(true);
    this.marcar(s,c);this.arr=v;this.el.setPointerCapture(e.pointerId);this.ini=[e.clientX,e.clientY];this.mov=false}
  marcar(s,c=new Chess(this.fen)){this.sel=s;this.destinos=c.moves({square:s,verbose:true});const[x,y]=xy(s,this.o);this.alv.innerHTML=`<i class="sel" style="left:${x*12.5}%;top:${y*12.5}%"></i>`+[...new Set(this.destinos.map(m=>m.to))].map(t=>{const[x,y]=xy(t,this.o);return `<i class="${this.p.some(q=>q.s===t)?'cap':'pto'}" style="left:${x*12.5}%;top:${y*12.5}%"></i>`}).join('')}
  move(e){if(!this.arr)return;if(!this.mov&&Math.hypot(e.clientX-this.ini[0],e.clientY-this.ini[1])<5)return;this.mov=true;const r=this.el.getBoundingClientRect(),q=r.width/8;this.arr.el.classList.add('mao');this.arr.el.style.transform=`translate(${e.clientX-r.left-q/2}px,${e.clientY-r.top-q/2}px)`}
  sobe(e){const v=this.arr;if(!v)return;this.arr=null;v.el.classList.remove('mao');if(!this.mov)return;const s=this.casa(e);if(s&&s!==v.s&&this.destinos.some(m=>m.to===s))return this.tentar(v.s,s);this.volta(v)}
  volta(v){const[x,y]=xy(v.s,this.o);v.el.style.transform=`translate(${x*100}%,${y*100}%)`}
  solta(limpa){if(this.arr){this.arr.el.classList.remove('mao');this.volta(this.arr);this.arr=null}if(limpa){this.sel=null;this.alv.innerHTML=''}}
  tentar(a,b){const ms=this.destinos.filter(m=>m.to===b);this.sel=null;this.alv.innerHTML='';
    if(ms.length>1){const c=ms[0].color,v=this.p.find(q=>q.s===a);this.alv.innerHTML=`<div class="promo" role="group" aria-label="Promover para">${[['q','Dama'],['r','Torre'],['b','Bispo'],['n','Cavalo']].map(([t,n])=>`<button data-p="${t}" aria-label="${n}"><i class="pc ${c}${t.toUpperCase()}"></i></button>`).join('')}</div>`;
      this.alv.firstChild.onclick=e=>{const k=e.target.closest('button');if(!k)return;this.alv.innerHTML='';this.aoJogar&&this.aoJogar(ms.find(m=>m.promotion===k.dataset.p))};if(v)this.volta(v);return}
    this.aoJogar&&this.aoJogar(ms[0])}
}
