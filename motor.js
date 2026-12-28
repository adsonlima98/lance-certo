// Stockfish em um worker, com fila por prioridade. O .wasm vai embutido, então não depende de internet nem de servidor.
export class Motor{
  constructor(fonte,wasm64){this.fonte=fonte;this.wasm=wasm64;this.fila=[];this.atual=null;this.falha=null;this.pronto=this.iniciar();this.pronto.catch(()=>{})}
  iniciar(){return new Promise((ok,erro)=>{
    const pre=`self.fetch=function(){var s=atob(${JSON.stringify(this.wasm)}),n=s.length,b=new Uint8Array(n);while(n--)b[n]=s.charCodeAt(n);return Promise.resolve(new Response(b,{headers:{'content-type':'application/wasm'}}))};\n`;
    let w;try{w=new Worker(URL.createObjectURL(new Blob([pre,this.fonte],{type:'text/javascript'})))}catch(e){this.falha=e;return erro(e)}
    this.w=w;const t=setTimeout(()=>{this.falha=new Error('tempo esgotado');erro(this.falha)},40000);
    w.onerror=e=>{clearTimeout(t);this.falha=e;erro(e)};
    w.onmessage=e=>{const l=typeof e.data==='string'?e.data:'';
      if(l==='uciok'){w.postMessage('setoption name Hash value 16');w.postMessage('setoption name MultiPV value 2');w.postMessage('isready')}
      else if(l==='readyok'){clearTimeout(t);ok();this.proximo()}
      else this.linha(l)};
    w.postMessage('uci')})}
  // devolve {cp|mate} do ponto de vista das BRANCAS, melhor lance e linha
  analisar(fen,nos,prio=()=>0){return this.pronto.then(()=>new Promise(ok=>{this.fila.push({fen,nos,prio,ok});this.proximo()}))}
  proximo(){if(this.atual||!this.fila.length)return;let k=0;this.fila.forEach((t,i)=>{if(t.prio()>this.fila[k].prio())k=i});
    this.atual=this.fila.splice(k,1)[0];this.r={};this.r2=null;this.w.postMessage('position fen '+this.atual.fen);this.w.postMessage('go nodes '+this.atual.nos)}
  linha(l){if(!this.atual)return;
    if(l.startsWith('info')&&l.includes(' pv ')&&!/(upper|lower)bound/.test(l)){const m=l.match(/score (cp|mate) (-?\d+)/);if(!m)return;const s=this.atual.fen.split(' ')[1]==='w'?1:-1;
      if(/ multipv 2 /.test(l))this.r2={[m[1]]:s*+m[2]};else this.r={[m[1]]:s*+m[2],pv:l.split(' pv ')[1].split(' ').slice(0,8)}}
    else if(l.startsWith('bestmove')){const t=this.atual,r=this.r;r.best=l.split(' ')[1];if(this.r2)r.seg=this.r2;this.atual=null;t.ok(r);this.proximo()}}
}
